/**
 * @fileoverview WebSocket Gateway for Real-time Notifications
 * 
 * Provides real-time notification delivery via WebSocket connections
 * with user subscription management, room-based broadcasting, and
 * connection lifecycle handling.
 */

import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger, UseGuards } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';

import {
  INotificationGateway,
  NotificationClient,
  TaskNotification,
  NotificationEvent,
} from '../interfaces/notification.interface';

/**
 * WebSocket authentication guard for validating JWT tokens
 */
class WsJwtGuard {
  constructor(private jwtService: JwtService) {}

  canActivate(socket: Socket): boolean {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        socket.emit('error', { message: 'Authentication token required' });
        socket.disconnect();
        return false;
      }

      const payload = this.jwtService.verify(token);
      socket.data.userId = payload.sub || payload.userId;
      socket.data.user = payload;
      
      return true;
    } catch (error) {
      socket.emit('error', { message: 'Invalid authentication token' });
      socket.disconnect();
      return false;
    }
  }
}

@WebSocketGateway({
  port: 8097, // WebSocket port for notification service
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3010',
    credentials: true,
  },
  namespace: '/notifications',
  transports: ['websocket'],
})
export class NotificationGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect, INotificationGateway
{
  private readonly logger = new Logger(NotificationGateway.name);
  private readonly connectedClients = new Map<string, NotificationClient>();
  private readonly userConnections = new Map<string, Set<string>>(); // userId -> Set<socketId>

  @WebSocketServer()
  server!: Server;

  constructor(private readonly jwtService: JwtService) {}

  afterInit(server: Server): void {
    this.logger.log('WebSocket Gateway initialized');
    
    // Set up authentication middleware
    server.use((socket, next) => {
      const guard = new WsJwtGuard(this.jwtService);
      if (guard.canActivate(socket)) {
        next();
      }
    });
  }

  async handleConnection(client: Socket): Promise<void> {
    try {
      const userId = client.data.userId;
      if (!userId) {
        this.logger.warn(`Connection rejected: No user ID found`);
        client.disconnect();
        return;
      }

      // Create client record
      const notificationClient: NotificationClient = {
        id: client.id,
        userId,
        socketId: client.id,
        subscriptions: [],
        connectedAt: new Date(),
        lastSeen: new Date(),
        metadata: {
          userAgent: client.handshake.headers['user-agent'],
          ip: client.handshake.address,
        },
      };

      // Store client connection
      this.connectedClients.set(client.id, notificationClient);
      
      // Track user connections
      if (!this.userConnections.has(userId)) {
        this.userConnections.set(userId, new Set());
      }
      this.userConnections.get(userId)!.add(client.id);

      // Join user-specific room
      await client.join(`user:${userId}`);

      // Auto-subscribe to user notifications
      await this.subscribeToUser(client.id, userId);

      this.logger.log(`Client connected: ${client.id} (User: ${userId})`);
      
      // Send connection confirmation
      client.emit('connected', {
        clientId: client.id,
        userId,
        timestamp: new Date(),
        subscriptions: notificationClient.subscriptions,
      });

      // Send any pending notifications
      await this.sendPendingNotifications(userId, client);

    } catch (error) {
      this.logger.error(`Connection error for client ${client.id}`, error);
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket): Promise<void> {
    const clientRecord = this.connectedClients.get(client.id);
    
    if (clientRecord) {
      const { userId } = clientRecord;
      
      // Remove from user connections
      const userConnections = this.userConnections.get(userId);
      if (userConnections) {
        userConnections.delete(client.id);
        if (userConnections.size === 0) {
          this.userConnections.delete(userId);
        }
      }

      // Remove client record
      this.connectedClients.delete(client.id);

      this.logger.log(`Client disconnected: ${client.id} (User: ${userId})`);
    }
  }

  /**
   * Subscribe client to user notifications
   */
  async subscribeToUser(clientId: string, userId: string): Promise<void> {
    const client = this.connectedClients.get(clientId);
    if (!client) {
      throw new Error(`Client ${clientId} not found`);
    }

    const subscription = `user:${userId}`;
    if (!client.subscriptions.includes(subscription)) {
      client.subscriptions.push(subscription);
      this.logger.debug(`Client ${clientId} subscribed to ${subscription}`);
    }
  }

  /**
   * Unsubscribe client from user notifications
   */
  async unsubscribeFromUser(clientId: string, userId: string): Promise<void> {
    const client = this.connectedClients.get(clientId);
    if (!client) {
      throw new Error(`Client ${clientId} not found`);
    }

    const subscription = `user:${userId}`;
    const index = client.subscriptions.indexOf(subscription);
    if (index > -1) {
      client.subscriptions.splice(index, 1);
      this.logger.debug(`Client ${clientId} unsubscribed from ${subscription}`);
    }
  }

  /**
   * Send real-time notification to specific user
   */
  async sendToUser(userId: string, event: string, data: any): Promise<void> {
    const room = `user:${userId}`;
    const clientCount = this.server.to(room).emit(event, {
      ...data,
      timestamp: new Date(),
      userId,
    });

    this.logger.debug(`Sent ${event} to user ${userId} (${clientCount} clients)`);
  }

  /**
   * Send real-time notification to multiple users
   */
  async sendToUsers(userIds: string[], event: string, data: any): Promise<void> {
    const promises = userIds.map((userId) => this.sendToUser(userId, event, data));
    await Promise.all(promises);
    
    this.logger.debug(`Sent ${event} to ${userIds.length} users`);
  }

  /**
   * Broadcast system-wide notification
   */
  async broadcast(event: string, data: any): Promise<void> {
    this.server.emit(event, {
      ...data,
      timestamp: new Date(),
      type: 'system',
    });

    this.logger.log(`Broadcast ${event} to all connected clients`);
  }

  /**
   * Get connected clients for specific user
   */
  async getConnectedClients(userId: string): Promise<NotificationClient[]> {
    const socketIds = this.userConnections.get(userId) || new Set();
    const clients: NotificationClient[] = [];

    for (const socketId of socketIds) {
      const client = this.connectedClients.get(socketId);
      if (client) {
        clients.push(client);
      }
    }

    return clients;
  }

  /**
   * Get total connected clients count
   */
  async getConnectedClientsCount(): Promise<number> {
    return this.connectedClients.size;
  }

  /**
   * Handle task status updates from generation service
   */
  @SubscribeMessage('task.status')
  async handleTaskStatus(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: TaskNotification,
  ): Promise<void> {
    try {
      // Validate that client can update this task
      const userId = client.data.userId;
      if (payload.userId !== userId) {
        client.emit('error', { message: 'Unauthorized task update' });
        return;
      }

      // Determine notification event based on status
      let event: NotificationEvent;
      switch (payload.status) {
        case 'started':
          event = NotificationEvent.TASK_STARTED;
          break;
        case 'progress':
          event = NotificationEvent.TASK_PROGRESS;
          break;
        case 'completed':
          event = NotificationEvent.TASK_COMPLETED;
          break;
        case 'failed':
          event = NotificationEvent.TASK_FAILED;
          break;
        default:
          this.logger.warn(`Unknown task status: ${payload.status}`);
          return;
      }

      // Send to user's connected clients
      await this.sendToUser(payload.userId, event, payload);

      // Acknowledge receipt
      client.emit('task.status.ack', {
        taskId: payload.taskId,
        status: payload.status,
        timestamp: new Date(),
      });

    } catch (error) {
      this.logger.error('Error handling task status update', error);
      client.emit('error', { 
        message: 'Failed to process task status update',
        taskId: payload.taskId,
      });
    }
  }

  /**
   * Handle client ping for connection health check
   */
  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: Socket): void {
    const clientRecord = this.connectedClients.get(client.id);
    if (clientRecord) {
      clientRecord.lastSeen = new Date();
    }
    
    client.emit('pong', { timestamp: new Date() });
  }

  /**
   * Handle subscription management
   */
  @SubscribeMessage('subscribe')
  async handleSubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { type: string; target: string },
  ): Promise<void> {
    try {
      const userId = client.data.userId;
      
      switch (payload.type) {
        case 'user':
          if (payload.target === userId) {
            await this.subscribeToUser(client.id, userId);
            client.emit('subscribe.ack', { type: payload.type, target: payload.target });
          } else {
            client.emit('error', { message: 'Cannot subscribe to other users' });
          }
          break;
        
        case 'system':
          // Allow system subscriptions for announcements
          await client.join('system');
          client.emit('subscribe.ack', { type: payload.type, target: payload.target });
          break;
          
        default:
          client.emit('error', { message: `Unknown subscription type: ${payload.type}` });
      }
    } catch (error) {
      this.logger.error('Error handling subscription', error);
      client.emit('error', { message: 'Failed to process subscription' });
    }
  }

  /**
   * Handle unsubscription
   */
  @SubscribeMessage('unsubscribe')
  async handleUnsubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { type: string; target: string },
  ): Promise<void> {
    try {
      const userId = client.data.userId;
      
      switch (payload.type) {
        case 'user':
          if (payload.target === userId) {
            await this.unsubscribeFromUser(client.id, userId);
            client.emit('unsubscribe.ack', { type: payload.type, target: payload.target });
          }
          break;
          
        case 'system':
          await client.leave('system');
          client.emit('unsubscribe.ack', { type: payload.type, target: payload.target });
          break;
      }
    } catch (error) {
      this.logger.error('Error handling unsubscription', error);
      client.emit('error', { message: 'Failed to process unsubscription' });
    }
  }

  /**
   * Send any pending notifications when user connects
   */
  private async sendPendingNotifications(userId: string, client: Socket): Promise<void> {
    try {
      // In a production environment, this would fetch pending notifications from the database
      // For now, we'll just send a connection welcome message
      
      client.emit('notification', {
        id: 'welcome',
        type: 'system',
        title: 'Connected',
        message: 'You are now connected to real-time notifications',
        priority: 'low',
        timestamp: new Date(),
      });
      
    } catch (error) {
      this.logger.error(`Failed to send pending notifications to user ${userId}`, error);
    }
  }

  /**
   * Cleanup disconnected clients periodically
   */
  private cleanupDisconnectedClients(): void {
    const now = new Date();
    const timeout = 5 * 60 * 1000; // 5 minutes

    for (const [clientId, client] of this.connectedClients.entries()) {
      if (now.getTime() - client.lastSeen.getTime() > timeout) {
        this.logger.debug(`Cleaning up stale client: ${clientId}`);
        this.connectedClients.delete(clientId);
        
        // Clean up user connections
        const userConnections = this.userConnections.get(client.userId);
        if (userConnections) {
          userConnections.delete(clientId);
          if (userConnections.size === 0) {
            this.userConnections.delete(client.userId);
          }
        }
      }
    }
  }

  /**
   * Start periodic cleanup task
   */
  onModuleInit(): void {
    // Clean up stale connections every 5 minutes
    setInterval(() => {
      this.cleanupDisconnectedClients();
    }, 5 * 60 * 1000);
  }
}