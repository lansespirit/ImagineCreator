import { Injectable, Logger } from '@nestjs/common';
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { OnEvent } from '@nestjs/event-emitter';
import { JwtService } from '@nestjs/jwt';
import { MetricType } from '@imagine-creator/shared';
import { UserMetric } from '../entities/user-metric.entity';

interface MetricUpdate {
  userId: string | null;
  type: MetricType;
  metric: UserMetric;
}

interface ClientSubscription {
  userId: string;
  subscribedTypes: MetricType[];
  subscribedCategories: string[];
}

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3010',
    credentials: true,
  },
  namespace: '/metrics',
})
@Injectable()
export class MetricsWebSocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(MetricsWebSocketGateway.name);
  private connectedClients = new Map<string, ClientSubscription>();

  constructor(private readonly jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    try {
      // Authenticate the connection
      const token =
        client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];

      if (!token) {
        this.logger.warn(`Client ${client.id} attempted to connect without token`);
        client.disconnect();
        return;
      }

      const payload = await this.jwtService.verifyAsync(token);
      const userId = payload.sub;

      if (!userId) {
        this.logger.warn(`Client ${client.id} has invalid token payload`);
        client.disconnect();
        return;
      }

      // Store client subscription info
      this.connectedClients.set(client.id, {
        userId,
        subscribedTypes: [],
        subscribedCategories: [],
      });

      client.join(`user:${userId}`);

      this.logger.log(`Client ${client.id} connected for user ${userId}`);

      // Send connection acknowledgment
      client.emit('connected', {
        message: 'Successfully connected to metrics updates',
        userId,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      this.logger.error(`Authentication failed for client ${client.id}:`, error);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const subscription = this.connectedClients.get(client.id);
    if (subscription) {
      this.logger.log(`Client ${client.id} disconnected (user: ${subscription.userId})`);
      this.connectedClients.delete(client.id);
    }
  }

  @SubscribeMessage('subscribe_metrics')
  handleSubscribeMetrics(
    client: Socket,
    payload: {
      types?: MetricType[];
      categories?: string[];
    }
  ) {
    const subscription = this.connectedClients.get(client.id);
    if (!subscription) {
      client.emit('error', { message: 'Client not authenticated' });
      return;
    }

    // Update subscription preferences
    subscription.subscribedTypes = payload.types || [];
    subscription.subscribedCategories = payload.categories || [];

    this.logger.debug(
      `Client ${client.id} subscribed to types: ${payload.types} categories: ${payload.categories}`
    );

    client.emit('subscription_updated', {
      types: subscription.subscribedTypes,
      categories: subscription.subscribedCategories,
      timestamp: new Date().toISOString(),
    });
  }

  @SubscribeMessage('unsubscribe_metrics')
  handleUnsubscribeMetrics(client: Socket) {
    const subscription = this.connectedClients.get(client.id);
    if (!subscription) {
      client.emit('error', { message: 'Client not authenticated' });
      return;
    }

    subscription.subscribedTypes = [];
    subscription.subscribedCategories = [];

    this.logger.debug(`Client ${client.id} unsubscribed from all metrics`);

    client.emit('subscription_updated', {
      types: [],
      categories: [],
      timestamp: new Date().toISOString(),
    });
  }

  @SubscribeMessage('get_live_stats')
  async handleGetLiveStats(client: Socket) {
    const subscription = this.connectedClients.get(client.id);
    if (!subscription) {
      client.emit('error', { message: 'Client not authenticated' });
      return;
    }

    try {
      // Get live statistics for the user
      const stats = await this.getLiveUserStats(subscription.userId);

      client.emit('live_stats', {
        userId: subscription.userId,
        stats,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      this.logger.error(`Failed to get live stats for user ${subscription.userId}:`, error);
      client.emit('error', { message: 'Failed to get live statistics' });
    }
  }

  // Event listener for metric recordings
  @OnEvent('metric.recorded')
  handleMetricRecorded(payload: MetricUpdate) {
    try {
      // Broadcast to user's room if it's a user metric
      if (payload.userId) {
        this.broadcastToUser(payload.userId, 'metric_update', {
          type: payload.type,
          category: payload.metric.category,
          action: payload.metric.action,
          value: payload.metric.value,
          timestamp: payload.metric.timestamp,
        });
      }

      // Broadcast system metrics to all connected clients
      if (!payload.userId && payload.type === MetricType.SYSTEM) {
        this.broadcastToAll('system_metric_update', {
          type: payload.type,
          category: payload.metric.category,
          action: payload.metric.action,
          value: payload.metric.value,
          timestamp: payload.metric.timestamp,
        });
      }

      // Send aggregated updates every minute
      this.scheduleAggregatedUpdates();
    } catch (error) {
      this.logger.error('Error broadcasting metric update:', error);
    }
  }

  // Broadcast message to specific user
  private broadcastToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }

  // Broadcast message to all connected clients
  private broadcastToAll(event: string, data: any) {
    this.server.emit(event, data);
  }

  // Get live user statistics
  private async getLiveUserStats(userId: string) {
    // This would typically query the database for recent user metrics
    // For now, return a mock response
    return {
      totalMetrics: 0,
      recentActivity: 0,
      topCategories: [],
      lastActivity: null,
    };
  }

  // Schedule aggregated updates (called periodically)
  private scheduleAggregatedUpdates() {
    // Implement throttling to avoid too frequent updates
    // This could be enhanced with Redis for distributed systems
  }

  // Send periodic health checks
  @SubscribeMessage('ping')
  handlePing(client: Socket) {
    client.emit('pong', {
      timestamp: new Date().toISOString(),
      clientId: client.id,
    });
  }

  // Get connected clients count (admin feature)
  getConnectedClientsCount(): number {
    return this.connectedClients.size;
  }

  // Get connected users (admin feature)
  getConnectedUsers(): string[] {
    return Array.from(this.connectedClients.values()).map(sub => sub.userId);
  }

  // Disconnect user (admin feature)
  disconnectUser(userId: string) {
    const clientsToDisconnect = Array.from(this.connectedClients.entries())
      .filter(([_, subscription]) => subscription.userId === userId)
      .map(([clientId]) => clientId);

    clientsToDisconnect.forEach(clientId => {
      const socket = this.server.sockets.sockets.get(clientId);
      if (socket) {
        socket.disconnect(true);
      }
    });

    this.logger.log(`Disconnected ${clientsToDisconnect.length} clients for user ${userId}`);
  }
}
