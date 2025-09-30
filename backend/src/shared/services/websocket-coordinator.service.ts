import { Injectable } from '@nestjs/common';
import { MetricType } from '../../common/enums/analytics/analytics.enums';
import { MetricsWebSocketGateway } from '../../modules/analytics/gateways/metrics-websocket.gateway';
import { NotificationGateway } from '../../modules/notifications/gateways/notification.gateway';

/**
 * WebSocket Coordinator Service
 * 
 * Manages real-time WebSocket communications across modules without events.
 * Provides direct method calls for WebSocket broadcasting in the monolithic architecture.
 */
@Injectable()
export class WebSocketCoordinatorService {
  constructor(
    private readonly metricsGateway: MetricsWebSocketGateway,
    private readonly notificationGateway: NotificationGateway,
  ) {}

  /**
   * Broadcast metric update to connected clients
   */
  broadcastMetricUpdate(data: {
    userId: string | null;
    type: MetricType;
    metric: any;
  }) {
    this.metricsGateway.broadcastMetricUpdate(data);
  }

  /**
   * Send real-time notification to user
   */
  sendNotificationToUser(userId: string, notification: any) {
    // Note: sendNotificationToUser method would need to be implemented in NotificationGateway
    // For now, using generic send method
    this.notificationGateway.sendToUser?.(userId, 'notification', notification);
  }

  /**
   * Broadcast system status updates
   */
  broadcastSystemUpdate(data: any) {
    this.metricsGateway.emitToAll('system_update', data);
  }
}
