import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  MetricsData,
  MetricType,
  AggregationPeriod,
  MetricsFilter,
  MetricsQueryOptions,
  UsageMetric,
  PerformanceMetric,
  UserActivityMetric,
  SystemMetric
} from '@imagine-creator/shared';
import { UserMetric } from './entities/user-metric.entity';

@Injectable()
export class MetricsService {
  private readonly logger = new Logger(MetricsService.name);

  constructor(
    @InjectRepository(UserMetric)
    private readonly userMetricRepository: Repository<UserMetric>,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  /**
   * Record a usage metric for a user
   */
  async recordUsageMetric(userId: string, metric: UsageMetric): Promise<void> {
    try {
      const userMetric = this.userMetricRepository.create({
        userId,
        type: MetricType.USAGE,
        category: metric.category,
        action: metric.action,
        value: metric.value,
        metadata: metric.metadata,
        timestamp: new Date(),
      });

      await this.userMetricRepository.save(userMetric);

      // Emit event for real-time updates
      this.eventEmitter.emit('metric.recorded', {
        userId,
        type: MetricType.USAGE,
        metric: userMetric,
      });

      this.logger.debug(`Recorded usage metric for user ${userId}: ${metric.action}`);
    } catch (error) {
      this.logger.error(`Failed to record usage metric for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Record a performance metric
   */
  async recordPerformanceMetric(userId: string, metric: PerformanceMetric): Promise<void> {
    try {
      const userMetric = this.userMetricRepository.create({
        userId,
        type: MetricType.PERFORMANCE,
        category: metric.category,
        action: metric.operation,
        value: metric.duration,
        metadata: {
          ...metric.metadata,
          status: metric.status,
          endpoint: metric.endpoint,
        },
        timestamp: new Date(),
      });

      await this.userMetricRepository.save(userMetric);

      this.eventEmitter.emit('metric.recorded', {
        userId,
        type: MetricType.PERFORMANCE,
        metric: userMetric,
      });

      this.logger.debug(`Recorded performance metric for user ${userId}: ${metric.operation}`);
    } catch (error) {
      this.logger.error(`Failed to record performance metric for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Record a user activity metric
   */
  async recordActivityMetric(userId: string, metric: UserActivityMetric): Promise<void> {
    try {
      const userMetric = this.userMetricRepository.create({
        userId,
        type: MetricType.USER_ACTIVITY,
        category: metric.category,
        action: metric.activity,
        value: metric.duration || 1,
        metadata: {
          ...metric.metadata,
          sessionId: metric.sessionId,
          userAgent: metric.userAgent,
          ipAddress: metric.ipAddress,
        },
        timestamp: new Date(),
      });

      await this.userMetricRepository.save(userMetric);

      this.eventEmitter.emit('metric.recorded', {
        userId,
        type: MetricType.USER_ACTIVITY,
        metric: userMetric,
      });

      this.logger.debug(`Recorded activity metric for user ${userId}: ${metric.activity}`);
    } catch (error) {
      this.logger.error(`Failed to record activity metric for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Record a system metric
   */
  async recordSystemMetric(metric: SystemMetric): Promise<void> {
    try {
      const systemMetric = this.userMetricRepository.create({
        userId: null, // System metrics don't belong to a specific user
        type: MetricType.SYSTEM,
        category: metric.category,
        action: metric.component,
        value: metric.value,
        metadata: {
          ...metric.metadata,
          unit: metric.unit,
          threshold: metric.threshold,
        },
        timestamp: new Date(),
      });

      await this.userMetricRepository.save(systemMetric);

      this.eventEmitter.emit('metric.recorded', {
        userId: null,
        type: MetricType.SYSTEM,
        metric: systemMetric,
      });

      this.logger.debug(`Recorded system metric: ${metric.component}`);
    } catch (error) {
      this.logger.error(`Failed to record system metric:`, error);
      throw error;
    }
  }

  /**
   * Query metrics with filtering and aggregation
   */
  async queryMetrics(options: MetricsQueryOptions): Promise<MetricsData[]> {
    try {
      const queryBuilder = this.userMetricRepository
        .createQueryBuilder('metric')
        .where('metric.timestamp >= :startDate', { startDate: options.startDate })
        .andWhere('metric.timestamp <= :endDate', { endDate: options.endDate });

      // Apply filters
      if (options.filters) {
        const { userId, types, categories, actions } = options.filters;

        if (userId) {
          queryBuilder.andWhere('metric.userId = :userId', { userId });
        }

        if (types && types.length > 0) {
          queryBuilder.andWhere('metric.type IN (:...types)', { types });
        }

        if (categories && categories.length > 0) {
          queryBuilder.andWhere('metric.category IN (:...categories)', { categories });
        }

        if (actions && actions.length > 0) {
          queryBuilder.andWhere('metric.action IN (:...actions)', { actions });
        }
      }

      // Apply ordering
      queryBuilder.orderBy('metric.timestamp', options.orderBy || 'DESC');

      // Apply pagination
      if (options.limit) {
        queryBuilder.limit(options.limit);
      }

      if (options.offset) {
        queryBuilder.offset(options.offset);
      }

      const metrics = await queryBuilder.getMany();

      return metrics.map(metric => this.transformToMetricsData(metric));
    } catch (error) {
      this.logger.error('Failed to query metrics:', error);
      throw error;
    }
  }

  /**
   * Get aggregated metrics for a specific period
   */
  async getAggregatedMetrics(
    period: AggregationPeriod,
    startDate: Date,
    endDate: Date,
    filters?: MetricsFilter,
  ): Promise<any> {
    try {
      const queryBuilder = this.userMetricRepository
        .createQueryBuilder('metric')
        .select([
          this.getDateTruncFunction(period) + ' as period',
          'metric.type as type',
          'metric.category as category',
          'COUNT(*) as count',
          'AVG(metric.value) as average',
          'SUM(metric.value) as total',
          'MIN(metric.value) as minimum',
          'MAX(metric.value) as maximum',
        ])
        .where('metric.timestamp >= :startDate', { startDate })
        .andWhere('metric.timestamp <= :endDate', { endDate })
        .groupBy(this.getDateTruncFunction(period))
        .addGroupBy('metric.type')
        .addGroupBy('metric.category')
        .orderBy('period', 'ASC');

      // Apply filters
      if (filters) {
        const { userId, types, categories, actions } = filters;

        if (userId) {
          queryBuilder.andWhere('metric.userId = :userId', { userId });
        }

        if (types && types.length > 0) {
          queryBuilder.andWhere('metric.type IN (:...types)', { types });
        }

        if (categories && categories.length > 0) {
          queryBuilder.andWhere('metric.category IN (:...categories)', { categories });
        }

        if (actions && actions.length > 0) {
          queryBuilder.andWhere('metric.action IN (:...actions)', { actions });
        }
      }

      const result = await queryBuilder.getRawMany();

      return result.map(row => ({
        period: row.period,
        type: row.type,
        category: row.category,
        statistics: {
          count: parseInt(row.count),
          average: parseFloat(row.average),
          total: parseFloat(row.total),
          minimum: parseFloat(row.minimum),
          maximum: parseFloat(row.maximum),
        },
      }));
    } catch (error) {
      this.logger.error('Failed to get aggregated metrics:', error);
      throw error;
    }
  }

  /**
   * Get user-specific metrics summary
   */
  async getUserMetricsSummary(userId: string, startDate: Date, endDate: Date): Promise<any> {
    try {
      const usageMetrics = await this.userMetricRepository
        .createQueryBuilder('metric')
        .select([
          'metric.category as category',
          'COUNT(*) as count',
          'SUM(metric.value) as total',
        ])
        .where('metric.userId = :userId', { userId })
        .andWhere('metric.type = :type', { type: MetricType.USAGE })
        .andWhere('metric.timestamp >= :startDate', { startDate })
        .andWhere('metric.timestamp <= :endDate', { endDate })
        .groupBy('metric.category')
        .getRawMany();

      const activityMetrics = await this.userMetricRepository
        .createQueryBuilder('metric')
        .select([
          'COUNT(DISTINCT DATE(metric.timestamp)) as activeDays',
          'COUNT(*) as totalActivities',
          'AVG(metric.value) as averageSessionDuration',
        ])
        .where('metric.userId = :userId', { userId })
        .andWhere('metric.type = :type', { type: MetricType.USER_ACTIVITY })
        .andWhere('metric.timestamp >= :startDate', { startDate })
        .andWhere('metric.timestamp <= :endDate', { endDate })
        .getRawOne();

      return {
        userId,
        period: { startDate, endDate },
        usage: usageMetrics.map(row => ({
          category: row.category,
          count: parseInt(row.count),
          total: parseFloat(row.total),
        })),
        activity: {
          activeDays: parseInt(activityMetrics.activeDays) || 0,
          totalActivities: parseInt(activityMetrics.totalActivities) || 0,
          averageSessionDuration: parseFloat(activityMetrics.averageSessionDuration) || 0,
        },
      };
    } catch (error) {
      this.logger.error(`Failed to get metrics summary for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Clean up old metrics data
   */
  async cleanupOldMetrics(retentionDays: number): Promise<number> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

      const result = await this.userMetricRepository
        .createQueryBuilder()
        .delete()
        .where('timestamp < :cutoffDate', { cutoffDate })
        .execute();

      this.logger.log(`Cleaned up ${result.affected} old metrics records`);
      return result.affected || 0;
    } catch (error) {
      this.logger.error('Failed to cleanup old metrics:', error);
      throw error;
    }
  }

  /**
   * Transform database entity to metrics data format
   */
  private transformToMetricsData(metric: UserMetric): MetricsData {
    return {
      id: metric.id,
      userId: metric.userId,
      type: metric.type,
      category: metric.category,
      action: metric.action,
      value: metric.value,
      metadata: metric.metadata,
      timestamp: metric.timestamp,
    };
  }

  /**
   * Get the appropriate date truncation function for the database
   */
  private getDateTruncFunction(period: AggregationPeriod): string {
    switch (period) {
      case AggregationPeriod.HOUR:
        return "DATE_TRUNC('hour', metric.timestamp)";
      case AggregationPeriod.DAY:
        return "DATE_TRUNC('day', metric.timestamp)";
      case AggregationPeriod.WEEK:
        return "DATE_TRUNC('week', metric.timestamp)";
      case AggregationPeriod.MONTH:
        return "DATE_TRUNC('month', metric.timestamp)";
      case AggregationPeriod.YEAR:
        return "DATE_TRUNC('year', metric.timestamp)";
      default:
        return "DATE_TRUNC('day', metric.timestamp)";
    }
  }
}