import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { MetricType } from '@imagine-creator/shared';
import { UserMetric } from '../entities/user-metric.entity';

interface MetricRecordedEvent {
  userId: string | null;
  type: MetricType;
  metric: UserMetric;
}

@Injectable()
export class MetricsEventListener {
  private readonly logger = new Logger(MetricsEventListener.name);

  @OnEvent('metric.recorded')
  handleMetricRecorded(payload: MetricRecordedEvent): void {
    try {
      this.logger.debug(`Metric recorded: ${payload.type} for user ${payload.userId || 'system'}`);

      // Here you can add additional logic like:
      // - Real-time dashboard updates via WebSocket
      // - Sending data to analytics services
      // - Triggering alerts for certain thresholds
      // - Updating cached aggregations

      this.processRealTimeUpdates(payload);
      this.checkThresholds(payload);
    } catch (error) {
      this.logger.error('Error handling metric recorded event:', error);
    }
  }

  private processRealTimeUpdates(payload: MetricRecordedEvent): void {
    // TODO: Implement real-time dashboard updates
    // This could involve:
    // - Broadcasting to WebSocket clients
    // - Updating Redis cache with latest metrics
    // - Sending to message queue for further processing

    this.logger.debug(`Processing real-time updates for metric: ${payload.metric.id}`);
  }

  private checkThresholds(payload: MetricRecordedEvent): void {
    // TODO: Implement threshold checking and alerting
    // This could involve:
    // - Checking if usage limits are exceeded
    // - Monitoring performance degradation
    // - Detecting unusual activity patterns
    // - Sending notifications or alerts

    const { metric } = payload;

    // Example threshold checks
    if (metric.type === MetricType.PERFORMANCE && metric.value > 5000) {
      this.logger.warn(`High response time detected: ${metric.value}ms for ${metric.action}`);
    }

    if (
      metric.type === MetricType.USAGE &&
      metric.category === 'image_generation' &&
      metric.value > 100
    ) {
      this.logger.info(
        `High usage detected for user ${payload.userId}: ${metric.value} generations`
      );
    }
  }
}
