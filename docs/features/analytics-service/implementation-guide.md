# Analytics Service - Implementation Guide

## Overview

This implementation guide provides step-by-step instructions for building the
Analytics Service, following the enterprise-grade architecture and requirements
specifications. The guide covers infrastructure setup, core component
implementation, testing strategies, and deployment procedures.

## Prerequisites

### Required Technologies

- **Node.js**: v20+ with TypeScript 5.8.3
- **NestJS**: v11.1.3 framework
- **Apache Kafka**: v7.8 for event streaming
- **Apache Flink**: v1.18+ for stream processing
- **ClickHouse**: v24+ for analytical queries
- **Redis**: v8+ for caching and real-time data
- **PostgreSQL**: v17+ for metadata storage
- **Docker**: v24+ for containerization

### Development Environment

```bash
# Install dependencies
npm install -g @nestjs/cli nx
npm install

# Install Apache Flink CLI (for local development)
wget https://archive.apache.org/dist/flink/flink-1.18.1/flink-1.18.1-bin-scala_2.12.tgz
tar -xzf flink-1.18.1-bin-scala_2.12.tgz

# Install ClickHouse CLI
curl https://clickhouse.com/ | sh
```

## Phase 1: Infrastructure Setup (Week 1)

### 1.1 Project Structure Setup

```bash
# Create Analytics Service structure
mkdir -p services/analytics-service/{src,test,config,scripts}
cd services/analytics-service

# Initialize NestJS application
nest new . --skip-git --package-manager npm
```

```typescript
// services/analytics-service/src/main.ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap(): Promise<void> {
  const logger = new Logger('Analytics Service');

  try {
    const app = await NestFactory.create(AppModule, {
      logger: ['error', 'warn', 'log', 'debug', 'verbose'],
    });

    const configService = app.get(ConfigService);
    const port = configService.get<number>('PORT', 8095);

    // Global pipes and filters
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        validateCustomDecorators: true,
      })
    );

    app.useGlobalFilters(new GlobalExceptionFilter());
    app.useGlobalInterceptors(new LoggingInterceptor());

    // CORS configuration
    app.enableCors({
      origin: configService.get<string>('CORS_ORIGIN', '*'),
      credentials: true,
    });

    // Swagger documentation
    const config = new DocumentBuilder()
      .setTitle('Analytics Service API')
      .setDescription('Enterprise analytics and business intelligence service')
      .setVersion('1.0.0')
      .addBearerAuth()
      .addApiKey({ type: 'apiKey', name: 'X-API-Key', in: 'header' }, 'apikey')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    await app.listen(port);
    logger.log(`Analytics Service running on port ${port}`);
    logger.log(
      `API Documentation available at http://localhost:${port}/api/docs`
    );
  } catch (error) {
    logger.error('Failed to start Analytics Service', error);
    process.exit(1);
  }
}

bootstrap();
```

### 1.2 Configuration Management

```typescript
// services/analytics-service/src/config/configuration.ts
import { registerAs } from '@nestjs/config';
import { IsString, IsNumber, IsOptional, validateSync } from 'class-validator';
import { plainToClass, Transform } from 'class-transformer';

class AnalyticsConfig {
  @IsNumber()
  @Transform(({ value }) => parseInt(value, 10))
  PORT: number = 8095;

  @IsString()
  NODE_ENV: string = 'development';

  // Kafka Configuration
  @IsString()
  KAFKA_BROKERS: string;

  @IsString()
  KAFKA_CLIENT_ID: string = 'analytics-service';

  @IsString()
  KAFKA_GROUP_ID: string = 'analytics-group';

  // ClickHouse Configuration
  @IsString()
  CLICKHOUSE_HOST: string;

  @IsNumber()
  @Transform(({ value }) => parseInt(value, 10))
  CLICKHOUSE_PORT: number = 8123;

  @IsString()
  CLICKHOUSE_USERNAME: string;

  @IsString()
  CLICKHOUSE_PASSWORD: string;

  @IsString()
  CLICKHOUSE_DATABASE: string = 'analytics';

  // Redis Configuration
  @IsString()
  REDIS_HOST: string;

  @IsNumber()
  @Transform(({ value }) => parseInt(value, 10))
  REDIS_PORT: number = 6379;

  @IsOptional()
  @IsString()
  REDIS_PASSWORD?: string;

  // Flink Configuration
  @IsString()
  FLINK_JOBMANAGER_HOST: string;

  @IsNumber()
  @Transform(({ value }) => parseInt(value, 10))
  FLINK_JOBMANAGER_PORT: number = 8081;

  // Authentication
  @IsString()
  JWT_SECRET: string;

  @IsString()
  API_KEY_HEADER: string = 'X-API-Key';

  // Processing Configuration
  @IsNumber()
  @Transform(({ value }) => parseInt(value, 10))
  BATCH_SIZE: number = 1000;

  @IsNumber()
  @Transform(({ value }) => parseInt(value, 10))
  BATCH_TIMEOUT: number = 10000;

  @IsNumber()
  @Transform(({ value }) => parseInt(value, 10))
  RETENTION_DAYS: number = 90;
}

export default registerAs('analytics', (): AnalyticsConfig => {
  const config = plainToClass(AnalyticsConfig, process.env);
  const errors = validateSync(config);

  if (errors.length > 0) {
    throw new Error(`Configuration validation failed: ${errors.toString()}`);
  }

  return config;
});
```

### 1.3 Database Schema Setup

```sql
-- ClickHouse schema for analytics data
-- File: services/analytics-service/scripts/clickhouse-schema.sql

CREATE DATABASE IF NOT EXISTS analytics;
USE analytics;

-- Raw events table (partitioned by date and service)
CREATE TABLE IF NOT EXISTS analytics_events (
    event_id String,
    event_type Enum('user_action', 'system_metric', 'error', 'performance', 'business_event'),
    timestamp DateTime64(3),
    service_id String,
    user_id Nullable(String),
    session_id Nullable(String),
    trace_id Nullable(String),
    data String, -- JSON data
    metadata String, -- JSON metadata
    cost Nullable(Float64),
    ingestion_time DateTime64(3) DEFAULT now64(),
    date Date MATERIALIZED toDate(timestamp),
    hour UInt8 MATERIALIZED toHour(timestamp)
) ENGINE = MergeTree()
PARTITION BY (date, service_id)
ORDER BY (event_type, timestamp, event_id)
TTL date + INTERVAL 90 DAY DELETE
SETTINGS index_granularity = 8192;

-- Pre-aggregated metrics table (1-minute intervals)
CREATE TABLE IF NOT EXISTS aggregated_metrics (
    timestamp DateTime,
    service_id String,
    event_type String,
    metric_name String,
    metric_value Float64,
    dimensions String, -- JSON for additional grouping
    date Date MATERIALIZED toDate(timestamp),
    hour UInt8 MATERIALIZED toHour(timestamp)
) ENGINE = MergeTree()
PARTITION BY (date, service_id)
ORDER BY (timestamp, service_id, event_type, metric_name)
TTL date + INTERVAL 365 DAY DELETE
SETTINGS index_granularity = 8192;

-- User sessions table
CREATE TABLE IF NOT EXISTS user_sessions (
    session_id String,
    user_id String,
    start_time DateTime64(3),
    end_time Nullable(DateTime64(3)),
    duration Nullable(UInt32),
    event_count UInt32,
    page_views UInt32,
    actions UInt32,
    service_interactions String, -- JSON array
    user_agent String,
    ip_address String,
    country Nullable(String),
    city Nullable(String),
    date Date MATERIALIZED toDate(start_time)
) ENGINE = ReplacingMergeTree(end_time)
PARTITION BY date
ORDER BY (user_id, session_id)
TTL date + INTERVAL 365 DAY DELETE
SETTINGS index_granularity = 8192;

-- Cost tracking table
CREATE TABLE IF NOT EXISTS cost_metrics (
    timestamp DateTime,
    service_id String,
    resource_type Enum('ai_model', 'storage', 'compute', 'network'),
    resource_name String,
    cost Float64,
    currency String DEFAULT 'USD',
    usage_amount Float64,
    usage_unit String,
    user_id Nullable(String),
    metadata String, -- JSON metadata
    date Date MATERIALIZED toDate(timestamp)
) ENGINE = MergeTree()
PARTITION BY date
ORDER BY (timestamp, service_id, resource_type)
TTL date + INTERVAL 730 DAY DELETE -- 2 years retention for financial data
SETTINGS index_granularity = 8192;

-- Create materialized views for real-time aggregations
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_realtime_metrics
TO aggregated_metrics
AS SELECT
    toStartOfMinute(timestamp) as timestamp,
    service_id,
    event_type,
    'event_count' as metric_name,
    count() as metric_value,
    '{}' as dimensions
FROM analytics_events
GROUP BY timestamp, service_id, event_type;

-- Error rate materialized view
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_error_metrics
TO aggregated_metrics
AS SELECT
    toStartOfMinute(timestamp) as timestamp,
    service_id,
    'error' as event_type,
    'error_rate' as metric_name,
    countIf(event_type = 'error') / count() as metric_value,
    '{}' as dimensions
FROM analytics_events
WHERE event_type IN ('error', 'user_action', 'system_metric')
GROUP BY timestamp, service_id;
```

## Phase 2: Core Components Implementation (Week 2-3)

### 2.1 Data Ingestion Layer

```typescript
// services/analytics-service/src/ingestion/ingestion.controller.ts
import {
  Controller,
  Post,
  Body,
  Headers,
  UseGuards,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiKeyAuth,
} from '@nestjs/swagger';
import { IngestionService } from './ingestion.service';
import { ApiKeyGuard, JwtAuthGuard } from '../auth/guards';
import {
  AnalyticsEventDto,
  EventBatchDto,
  IngestionResponseDto,
  PrometheusMetricDto,
} from './dto';
import { RateLimiterGuard } from '../common/guards/rate-limiter.guard';

@ApiTags('Data Ingestion')
@Controller('api/v1/analytics/ingest')
@UseGuards(RateLimiterGuard)
export class IngestionController {
  constructor(private readonly ingestionService: IngestionService) {}

  @Post('events')
  @HttpCode(200)
  @UseGuards(ApiKeyGuard)
  @ApiKeyAuth('apikey')
  @ApiOperation({ summary: 'Ingest analytics events' })
  @ApiResponse({ status: 200, type: IngestionResponseDto })
  async ingestEvents(
    @Body() eventBatch: EventBatchDto,
    @Headers('x-service-id') serviceId: string
  ): Promise<IngestionResponseDto> {
    return this.ingestionService.ingestEvents(eventBatch.events, serviceId);
  }

  @Post('metrics')
  @HttpCode(200)
  @UseGuards(ApiKeyGuard)
  @ApiKeyAuth('apikey')
  @ApiOperation({ summary: 'Ingest Prometheus metrics' })
  async ingestMetrics(
    @Body() metrics: PrometheusMetricDto[],
    @Headers('x-service-id') serviceId: string
  ): Promise<void> {
    await this.ingestionService.ingestPrometheusMetrics(metrics, serviceId);
  }

  @Post('logs')
  @HttpCode(200)
  @UseGuards(ApiKeyGuard)
  @ApiKeyAuth('apikey')
  @ApiOperation({ summary: 'Ingest application logs' })
  async ingestLogs(
    @Body() logs: any[],
    @Headers('x-service-id') serviceId: string
  ): Promise<void> {
    await this.ingestionService.ingestLogs(logs, serviceId);
  }
}
```

```typescript
// services/analytics-service/src/ingestion/ingestion.service.ts
import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { KafkaService } from '../kafka/kafka.service';
import { SchemaRegistryService } from '../schema/schema-registry.service';
import { MetricsService } from '../metrics/metrics.service';
import { AnalyticsEventDto, IngestionResponseDto } from './dto';

@Injectable()
export class IngestionService {
  private readonly logger = new Logger(IngestionService.name);
  private readonly batchSize: number;
  private readonly batchTimeout: number;

  constructor(
    private readonly configService: ConfigService,
    private readonly kafkaService: KafkaService,
    private readonly schemaRegistry: SchemaRegistryService,
    private readonly metricsService: MetricsService,
    private readonly eventEmitter: EventEmitter2
  ) {
    this.batchSize = this.configService.get<number>(
      'analytics.BATCH_SIZE',
      1000
    );
    this.batchTimeout = this.configService.get<number>(
      'analytics.BATCH_TIMEOUT',
      10000
    );
  }

  async ingestEvents(
    events: AnalyticsEventDto[],
    serviceId: string
  ): Promise<IngestionResponseDto> {
    const startTime = Date.now();
    let accepted = 0;
    let rejected = 0;
    const errors: Array<{ eventIndex: number; error: string }> = [];

    try {
      // Rate limiting check
      await this.checkRateLimit(serviceId, events.length);

      // Validate and enrich events
      const validatedEvents: Array<{
        event: AnalyticsEventDto;
        enriched: any;
        valid: boolean;
        error?: string;
      }> = await Promise.all(
        events.map(async (event, index) => {
          try {
            // Schema validation
            const validationResult =
              await this.schemaRegistry.validateEvent(event);
            if (!validationResult.valid) {
              return {
                event,
                enriched: null,
                valid: false,
                error: validationResult.error,
              };
            }

            // Event enrichment
            const enrichedEvent = await this.enrichEvent(event, serviceId);

            return {
              event,
              enriched: enrichedEvent,
              valid: true,
            };
          } catch (error) {
            return {
              event,
              enriched: null,
              valid: false,
              error: error.message,
            };
          }
        })
      );

      // Process valid events
      const validEvents = validatedEvents
        .filter(result => result.valid)
        .map(result => result.enriched);

      const invalidEvents = validatedEvents.filter(result => !result.valid);

      // Publish to Kafka for stream processing
      if (validEvents.length > 0) {
        await this.publishToKafka(validEvents, 'analytics-events');
        accepted = validEvents.length;
      }

      // Record invalid events
      if (invalidEvents.length > 0) {
        rejected = invalidEvents.length;
        invalidEvents.forEach((result, index) => {
          errors.push({
            eventIndex: index,
            error: result.error || 'Unknown validation error',
          });
        });
      }

      // Record metrics
      this.metricsService.recordIngestionMetrics({
        serviceId,
        accepted,
        rejected,
        processingTime: Date.now() - startTime,
      });

      // Emit ingestion event for real-time processing
      this.eventEmitter.emit('events.ingested', {
        serviceId,
        eventCount: accepted,
        timestamp: new Date(),
      });

      return {
        accepted,
        rejected,
        processingTime: Date.now() - startTime,
        batchId: this.generateBatchId(),
        errors: errors.length > 0 ? errors : undefined,
      };
    } catch (error) {
      this.logger.error(
        `Event ingestion failed for service ${serviceId}`,
        error
      );
      this.metricsService.recordIngestionError(error, serviceId);
      throw new BadRequestException(`Event ingestion failed: ${error.message}`);
    }
  }

  async ingestPrometheusMetrics(
    metrics: any[],
    serviceId: string
  ): Promise<void> {
    try {
      // Parse Prometheus exposition format
      const parsedMetrics = await this.parsePrometheusMetrics(
        metrics,
        serviceId
      );

      // Convert to analytics events
      const events = parsedMetrics.map(metric =>
        this.prometheusToAnalyticsEvent(metric)
      );

      // Publish to Kafka
      await this.publishToKafka(events, 'metrics');

      this.metricsService.recordMetricIngestion(serviceId, events.length);
    } catch (error) {
      this.logger.error(
        `Prometheus metrics ingestion failed for ${serviceId}`,
        error
      );
      throw new BadRequestException(
        `Metrics ingestion failed: ${error.message}`
      );
    }
  }

  async ingestLogs(logs: any[], serviceId: string): Promise<void> {
    try {
      // Process and structure logs
      const processedLogs = logs.map(log =>
        this.processLogEntry(log, serviceId)
      );

      // Publish to Kafka
      await this.publishToKafka(processedLogs, 'logs');

      this.metricsService.recordLogIngestion(serviceId, logs.length);
    } catch (error) {
      this.logger.error(`Log ingestion failed for ${serviceId}`, error);
      throw new BadRequestException(`Log ingestion failed: ${error.message}`);
    }
  }

  private async enrichEvent(
    event: AnalyticsEventDto,
    serviceId: string
  ): Promise<any> {
    const enrichedEvent = {
      ...event,
      metadata: {
        ...event.metadata,
        serviceId,
        eventId: this.generateEventId(),
        ingestionTime: new Date().toISOString(),
        schemaVersion: await this.schemaRegistry.getLatestVersion(event.type),
      },
    };

    // Geographic enrichment for user events
    if (event.type === 'user_action' && event.data?.ip) {
      enrichedEvent.location = await this.getLocationByIP(event.data.ip);
    }

    // User segment enrichment
    if (event.data?.userId) {
      enrichedEvent.userSegment = await this.getUserSegment(event.data.userId);
    }

    // Cost attribution for generation events
    if (
      event.type === 'business_event' &&
      event.data?.eventName === 'generation_completed'
    ) {
      enrichedEvent.cost = await this.calculateEventCost(event);
    }

    return enrichedEvent;
  }

  private async publishToKafka(events: any[], topic: string): Promise<void> {
    // Partition events by type and service for optimal processing
    const partitions = this.partitionEvents(events);

    const publishPromises = partitions.map(async partition => {
      const messages = partition.events.map(event => ({
        key: event.metadata?.eventId || this.generateEventId(),
        value: JSON.stringify(event),
        partition: this.calculatePartition(partition.key),
        timestamp: new Date(event.timestamp).getTime(),
        headers: {
          'schema-version': event.metadata?.schemaVersion || '1.0',
          'event-type': event.type,
          'service-id': event.metadata?.serviceId,
        },
      }));

      return this.kafkaService.publish(topic, messages);
    });

    await Promise.all(publishPromises);
  }

  private partitionEvents(
    events: any[]
  ): Array<{ key: string; events: any[] }> {
    const partitions = new Map<string, any[]>();

    events.forEach(event => {
      const partitionKey = `${event.type}-${event.metadata?.serviceId || 'unknown'}`;
      if (!partitions.has(partitionKey)) {
        partitions.set(partitionKey, []);
      }
      partitions.get(partitionKey)!.push(event);
    });

    return Array.from(partitions.entries()).map(([key, events]) => ({
      key,
      events,
    }));
  }

  private calculatePartition(partitionKey: string): number {
    // Simple hash-based partitioning
    let hash = 0;
    for (let i = 0; i < partitionKey.length; i++) {
      const char = partitionKey.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash) % 10; // Assuming 10 partitions
  }

  private async checkRateLimit(
    serviceId: string,
    eventCount: number
  ): Promise<void> {
    // Implementation depends on your rate limiting strategy
    // This is a placeholder for rate limiting logic
    const rateLimit = await this.getRateLimit(serviceId);
    if (eventCount > rateLimit.remaining) {
      throw new BadRequestException('Rate limit exceeded');
    }
  }

  private async getRateLimit(
    serviceId: string
  ): Promise<{ limit: number; remaining: number }> {
    // Mock implementation - replace with actual rate limiting logic
    return { limit: 1000, remaining: 800 };
  }

  private async getLocationByIP(ip: string): Promise<any> {
    // Mock implementation - integrate with IP geolocation service
    return { country: 'US', city: 'San Francisco', region: 'CA' };
  }

  private async getUserSegment(userId: string): Promise<string> {
    // Mock implementation - integrate with user service
    return 'professional';
  }

  private async calculateEventCost(event: AnalyticsEventDto): Promise<number> {
    // Mock implementation - calculate actual event cost
    return 0.04;
  }

  private parsePrometheusMetrics(
    metrics: any[],
    serviceId: string
  ): Promise<any[]> {
    // Implementation for parsing Prometheus exposition format
    return Promise.resolve([]);
  }

  private prometheusToAnalyticsEvent(metric: any): any {
    // Convert Prometheus metric to analytics event format
    return {};
  }

  private processLogEntry(log: any, serviceId: string): any {
    // Process and structure log entry
    return {
      ...log,
      serviceId,
      processedAt: new Date().toISOString(),
    };
  }

  private generateEventId(): string {
    return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateBatchId(): string {
    return `batch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
```

### 2.2 Stream Processing Engine

```typescript
// services/analytics-service/src/stream-processing/flink.service.ts
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import axios from 'axios';

@Injectable()
export class FlinkService implements OnModuleInit {
  private readonly logger = new Logger(FlinkService.name);
  private readonly flinkJobManagerUrl: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2
  ) {
    const host = this.configService.get<string>(
      'analytics.FLINK_JOBMANAGER_HOST'
    );
    const port = this.configService.get<number>(
      'analytics.FLINK_JOBMANAGER_PORT'
    );
    this.flinkJobManagerUrl = `http://${host}:${port}`;
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.initializeStreamProcessing();
      this.logger.log('Flink stream processing initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize Flink stream processing', error);
    }
  }

  async initializeStreamProcessing(): Promise<void> {
    // Submit analytics stream processing job
    await this.submitJob('analytics-stream-processor', {
      sources: {
        kafka: {
          bootstrapServers: this.configService.get<string>(
            'analytics.KAFKA_BROKERS'
          ),
          topics: ['analytics-events', 'metrics', 'logs'],
          groupId: 'analytics-stream-processor',
        },
      },
      sinks: {
        clickhouse: {
          host: this.configService.get<string>('analytics.CLICKHOUSE_HOST'),
          port: this.configService.get<number>('analytics.CLICKHOUSE_PORT'),
          database: this.configService.get<string>(
            'analytics.CLICKHOUSE_DATABASE'
          ),
        },
        redis: {
          host: this.configService.get<string>('analytics.REDIS_HOST'),
          port: this.configService.get<number>('analytics.REDIS_PORT'),
        },
      },
      processing: {
        parallelism: 8,
        checkpointInterval: 60000,
        watermarkInterval: 5000,
      },
    });
  }

  async submitJob(jobName: string, config: any): Promise<string> {
    try {
      // This would typically submit a JAR file with your Flink job
      // For now, we'll create a placeholder implementation
      const response = await axios.post(
        `${this.flinkJobManagerUrl}/jars/upload`,
        {
          // Job configuration
          jobName,
          config,
        }
      );

      return response.data.jobId;
    } catch (error) {
      this.logger.error(`Failed to submit Flink job ${jobName}`, error);
      throw error;
    }
  }

  async getJobStatus(jobId: string): Promise<any> {
    try {
      const response = await axios.get(
        `${this.flinkJobManagerUrl}/jobs/${jobId}`
      );
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to get job status for ${jobId}`, error);
      throw error;
    }
  }

  async cancelJob(jobId: string): Promise<void> {
    try {
      await axios.patch(`${this.flinkJobManagerUrl}/jobs/${jobId}`, {
        mode: 'cancel',
      });
      this.logger.log(`Cancelled Flink job ${jobId}`);
    } catch (error) {
      this.logger.error(`Failed to cancel job ${jobId}`, error);
      throw error;
    }
  }
}
```

### 2.3 Query Engine Implementation

```typescript
// services/analytics-service/src/query/query.service.ts
import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ClickHouseService } from '../database/clickhouse.service';
import { CacheService } from '../cache/cache.service';
import { QueryBuilder } from './query-builder';
import { QueryOptimizer } from './query-optimizer';
import {
  MetricsQueryDto,
  CustomQueryDto,
  MetricsResponseDto,
  QueryResponseDto,
} from './dto';

@Injectable()
export class QueryService {
  private readonly logger = new Logger(QueryService.name);

  constructor(
    private readonly clickHouseService: ClickHouseService,
    private readonly cacheService: CacheService,
    private readonly queryBuilder: QueryBuilder,
    private readonly queryOptimizer: QueryOptimizer
  ) {}

  async executeMetricsQuery(
    query: MetricsQueryDto
  ): Promise<MetricsResponseDto> {
    const startTime = Date.now();

    try {
      // Build optimized SQL query
      const sqlQuery = this.queryBuilder.buildMetricsQuery(query);
      const optimizedQuery = this.queryOptimizer.optimize(sqlQuery);

      // Check cache first
      const cacheKey = this.buildCacheKey(optimizedQuery, query);
      const cached = await this.cacheService.get<MetricsResponseDto>(cacheKey);

      if (cached) {
        this.logger.debug(`Cache hit for query: ${cacheKey}`);
        return cached;
      }

      // Execute query
      const results = await this.clickHouseService.query(optimizedQuery);

      // Transform results
      const response: MetricsResponseDto = {
        timeRange: {
          start: query.timeRange.start,
          end: query.timeRange.end,
        },
        interval: query.interval,
        metrics: this.transformMetricsResults(results, query.metrics),
        totalDataPoints: results.length,
        executionTime: Date.now() - startTime,
      };

      // Cache results with appropriate TTL
      const ttl = this.calculateCacheTTL(query.timeRange);
      await this.cacheService.set(cacheKey, response, ttl);

      return response;
    } catch (error) {
      this.logger.error('Metrics query execution failed', error);
      throw new BadRequestException(`Query execution failed: ${error.message}`);
    }
  }

  async executeCustomQuery(query: CustomQueryDto): Promise<QueryResponseDto> {
    const startTime = Date.now();

    try {
      // Validate and sanitize custom SQL
      const sanitizedQuery = this.sanitizeCustomQuery(query.query);

      // Execute with timeout
      const results = await this.clickHouseService.query(
        sanitizedQuery,
        query.parameters,
        query.timeout || 30000
      );

      const response: QueryResponseDto = {
        columns: this.extractColumnMetadata(results),
        rows: this.transformQueryResults(results, query.format),
        totalRows: results.length,
        executionTime: Date.now() - startTime,
        queryId: this.generateQueryId(),
      };

      // Cache results for complex queries
      if (query.maxRows > 1000) {
        const cacheKey = `custom_query_${this.generateQueryHash(sanitizedQuery)}`;
        await this.cacheService.set(cacheKey, response, 300); // 5 minutes
      }

      return response;
    } catch (error) {
      this.logger.error('Custom query execution failed', error);
      throw new BadRequestException(
        `Custom query execution failed: ${error.message}`
      );
    }
  }

  async getSingleMetric(
    metric: string,
    aggregation: string,
    filters?: any,
    compareWith?: string
  ): Promise<any> {
    try {
      const query = this.queryBuilder.buildSingleMetricQuery({
        metric,
        aggregation,
        filters,
        timeRange: {
          start: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
          end: new Date(),
        },
      });

      const results = await this.clickHouseService.query(query);
      const currentValue = results[0]?.value || 0;

      // Calculate comparison if requested
      let comparison;
      if (compareWith) {
        const comparisonTimeRange =
          this.calculateComparisonTimeRange(compareWith);
        const comparisonQuery = this.queryBuilder.buildSingleMetricQuery({
          metric,
          aggregation,
          filters,
          timeRange: comparisonTimeRange,
        });

        const comparisonResults =
          await this.clickHouseService.query(comparisonQuery);
        const comparisonValue = comparisonResults[0]?.value || 0;

        comparison = {
          value: comparisonValue,
          change: currentValue - comparisonValue,
          percentChange:
            comparisonValue > 0
              ? ((currentValue - comparisonValue) / comparisonValue) * 100
              : 0,
          period: compareWith,
        };
      }

      return {
        metric,
        value: currentValue,
        unit: this.getMetricUnit(metric),
        comparison,
        lastUpdated: new Date(),
        trend: await this.calculateTrend(metric, filters),
      };
    } catch (error) {
      this.logger.error(`Single metric query failed for ${metric}`, error);
      throw new BadRequestException(
        `Single metric query failed: ${error.message}`
      );
    }
  }

  private transformMetricsResults(results: any[], metrics: string[]): any[] {
    // Transform ClickHouse results to API format
    const groupedData = new Map<string, any[]>();

    results.forEach(row => {
      metrics.forEach(metric => {
        const key = `${metric}${row.groups ? `_${JSON.stringify(row.groups)}` : ''}`;
        if (!groupedData.has(key)) {
          groupedData.set(key, []);
        }

        if (row[metric] !== undefined) {
          groupedData.get(key)!.push({
            timestamp: new Date(row.timestamp),
            value: row[metric],
            groups: row.groups || {},
          });
        }
      });
    });

    return Array.from(groupedData.entries()).map(([name, data]) => ({
      name,
      data: data.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime()),
    }));
  }

  private transformQueryResults(results: any[], format: string): any[] {
    switch (format) {
      case 'csv':
        return this.transformToCSV(results);
      case 'json':
      default:
        return results;
    }
  }

  private transformToCSV(results: any[]): string[] {
    if (results.length === 0) return [];

    const headers = Object.keys(results[0]);
    const csvRows = [headers.join(',')];

    results.forEach(row => {
      const values = headers.map(header => {
        const value = row[header];
        return typeof value === 'string' ? `"${value}"` : value;
      });
      csvRows.push(values.join(','));
    });

    return csvRows;
  }

  private sanitizeCustomQuery(query: string): string {
    // Basic SQL injection protection
    const prohibited = [
      /\b(drop|delete|truncate|alter)\s+/i,
      /\b(create|insert|update)\s+/i,
      /\b(grant|revoke)\s+/i,
      /\b(exec|execute)\s+/i,
    ];

    prohibited.forEach(pattern => {
      if (pattern.test(query)) {
        throw new BadRequestException(
          'Query contains prohibited SQL statements'
        );
      }
    });

    return query;
  }

  private buildCacheKey(query: any, context: any): string {
    const keyData = {
      query: query.sql || JSON.stringify(query),
      context: JSON.stringify(context),
    };

    // Simple hash function for cache key
    return `analytics_query_${this.generateHash(JSON.stringify(keyData))}`;
  }

  private calculateCacheTTL(timeRange: { start: Date; end: Date }): number {
    const duration = timeRange.end.getTime() - timeRange.start.getTime();
    const hours = duration / (1000 * 60 * 60);

    // Dynamic TTL based on query time range
    if (hours <= 1) return 60; // 1 minute for real-time queries
    if (hours <= 24) return 300; // 5 minutes for hourly queries
    if (hours <= 168) return 1800; // 30 minutes for daily queries
    return 3600; // 1 hour for historical queries
  }

  private calculateComparisonTimeRange(compareWith: string): {
    start: Date;
    end: Date;
  } {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch (compareWith) {
      case 'previous_day':
        return {
          start: new Date(today.getTime() - 24 * 60 * 60 * 1000),
          end: today,
        };
      case 'previous_week':
        return {
          start: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000),
          end: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000),
        };
      case 'previous_month':
        const lastMonth = new Date(
          today.getFullYear(),
          today.getMonth() - 1,
          1
        );
        const endOfLastMonth = new Date(
          today.getFullYear(),
          today.getMonth(),
          0
        );
        return { start: lastMonth, end: endOfLastMonth };
      default:
        return {
          start: new Date(today.getTime() - 24 * 60 * 60 * 1000),
          end: today,
        };
    }
  }

  private async calculateTrend(metric: string, filters?: any): Promise<string> {
    // Calculate trend direction based on recent data
    // This is a simplified implementation
    return 'up';
  }

  private getMetricUnit(metric: string): string {
    const unitMap: Record<string, string> = {
      generation_count: 'count',
      response_time: 'ms',
      error_rate: 'percentage',
      cost: 'USD',
      active_users: 'count',
    };

    return unitMap[metric] || 'count';
  }

  private extractColumnMetadata(results: any[]): any[] {
    if (results.length === 0) return [];

    const sample = results[0];
    return Object.keys(sample).map(key => ({
      name: key,
      type: typeof sample[key],
    }));
  }

  private generateQueryId(): string {
    return `query_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateQueryHash(query: string): string {
    return this.generateHash(query);
  }

  private generateHash(input: string): string {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(36);
  }
}
```

## Phase 3: Dashboard and Visualization (Week 4)

### 3.1 Dashboard Controller

```typescript
// services/analytics-service/src/dashboard/dashboard.controller.ts
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User } from '../auth/decorators/user.decorator';
import { UserContext } from '../auth/interfaces/user-context.interface';
import {
  CreateDashboardDto,
  UpdateDashboardDto,
  DashboardResponseDto,
  DashboardListResponseDto,
  DashboardFiltersDto,
} from './dto';

@ApiTags('Dashboards')
@Controller('api/v1/analytics/dashboards')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @ApiOperation({ summary: 'Get user dashboards' })
  @ApiResponse({ status: 200, type: DashboardListResponseDto })
  async getDashboards(
    @User() user: UserContext,
    @Query() filters: DashboardFiltersDto
  ): Promise<DashboardListResponseDto> {
    return this.dashboardService.getDashboardsForUser(user, filters);
  }

  @Get(':dashboardId')
  @ApiOperation({ summary: 'Get dashboard with data' })
  @ApiResponse({ status: 200, type: DashboardResponseDto })
  async getDashboard(
    @Param('dashboardId', ParseUUIDPipe) dashboardId: string,
    @User() user: UserContext,
    @Query('timeRange') timeRange?: string
  ): Promise<DashboardResponseDto> {
    return this.dashboardService.getDashboardWithData(
      dashboardId,
      user,
      timeRange
    );
  }

  @Post()
  @ApiOperation({ summary: 'Create new dashboard' })
  @ApiResponse({ status: 201, type: DashboardResponseDto })
  async createDashboard(
    @Body() createRequest: CreateDashboardDto,
    @User() user: UserContext
  ): Promise<DashboardResponseDto> {
    return this.dashboardService.createDashboard(createRequest, user);
  }

  @Put(':dashboardId')
  @ApiOperation({ summary: 'Update dashboard' })
  @ApiResponse({ status: 200, type: DashboardResponseDto })
  async updateDashboard(
    @Param('dashboardId', ParseUUIDPipe) dashboardId: string,
    @Body() updateRequest: UpdateDashboardDto,
    @User() user: UserContext
  ): Promise<DashboardResponseDto> {
    return this.dashboardService.updateDashboard(
      dashboardId,
      updateRequest,
      user
    );
  }

  @Delete(':dashboardId')
  @ApiOperation({ summary: 'Delete dashboard' })
  @ApiResponse({ status: 200 })
  async deleteDashboard(
    @Param('dashboardId', ParseUUIDPipe) dashboardId: string,
    @User() user: UserContext
  ): Promise<void> {
    await this.dashboardService.deleteDashboard(dashboardId, user);
  }

  @Post(':dashboardId/widgets')
  @ApiOperation({ summary: 'Add widget to dashboard' })
  async addWidget(
    @Param('dashboardId', ParseUUIDPipe) dashboardId: string,
    @Body() widgetConfig: any,
    @User() user: UserContext
  ): Promise<any> {
    return this.dashboardService.addWidget(dashboardId, widgetConfig, user);
  }

  @Put(':dashboardId/widgets/:widgetId')
  @ApiOperation({ summary: 'Update widget configuration' })
  async updateWidget(
    @Param('dashboardId', ParseUUIDPipe) dashboardId: string,
    @Param('widgetId', ParseUUIDPipe) widgetId: string,
    @Body() widgetConfig: any,
    @User() user: UserContext
  ): Promise<any> {
    return this.dashboardService.updateWidget(
      dashboardId,
      widgetId,
      widgetConfig,
      user
    );
  }

  @Delete(':dashboardId/widgets/:widgetId')
  @ApiOperation({ summary: 'Delete widget' })
  async deleteWidget(
    @Param('dashboardId', ParseUUIDPipe) dashboardId: string,
    @Param('widgetId', ParseUUIDPipe) widgetId: string,
    @User() user: UserContext
  ): Promise<void> {
    await this.dashboardService.deleteWidget(dashboardId, widgetId, user);
  }
}
```

### 3.2 Real-time WebSocket Gateway

```typescript
// services/analytics-service/src/dashboard/websocket.gateway.ts
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger, UseGuards } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { AuthService } from '../auth/auth.service';
import { DashboardService } from './dashboard.service';
import { SubscriptionService } from './subscription.service';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/analytics',
})
export class AnalyticsWebSocketGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(AnalyticsWebSocketGateway.name);

  constructor(
    private readonly authService: AuthService,
    private readonly dashboardService: DashboardService,
    private readonly subscriptionService: SubscriptionService
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    try {
      const user = await this.authService.authenticateSocket(client);
      client.data.user = user;
      this.logger.log(`Client connected: ${client.id} (User: ${user.id})`);
    } catch (error) {
      this.logger.error(
        'Authentication failed for WebSocket connection',
        error
      );
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`Client disconnected: ${client.id}`);
    // Clean up subscriptions
    this.subscriptionService.cleanupSubscriptions(client.id);
  }

  @SubscribeMessage('subscribe_metrics')
  async handleMetricsSubscription(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: {
      metrics: string[];
      filters?: any;
      interval?: number;
    }
  ): Promise<void> {
    try {
      const user = client.data.user;

      // Create subscription
      const subscription =
        await this.subscriptionService.createMetricsSubscription({
          clientId: client.id,
          userId: user.id,
          metrics: data.metrics,
          filters: data.filters,
          interval: data.interval || 5000,
        });

      // Join subscription room
      await client.join(`metrics:${subscription.id}`);

      // Send initial data
      const initialData =
        await this.subscriptionService.getInitialMetricsData(subscription);
      client.emit('metrics_data', initialData);

      this.logger.log(`Created metrics subscription for client ${client.id}`);
    } catch (error) {
      this.logger.error('Failed to create metrics subscription', error);
      client.emit('subscription_error', { error: error.message });
    }
  }

  @SubscribeMessage('subscribe_dashboard')
  async handleDashboardSubscription(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: {
      dashboardId: string;
      timeRange?: string;
    }
  ): Promise<void> {
    try {
      const user = client.data.user;

      // Check dashboard access
      await this.dashboardService.checkDashboardAccess(user, data.dashboardId);

      // Join dashboard room
      await client.join(`dashboard:${data.dashboardId}`);

      // Get dashboard data
      const dashboardData = await this.dashboardService.getDashboardWithData(
        data.dashboardId,
        user,
        data.timeRange
      );

      // Send initial dashboard data
      client.emit('dashboard_data', dashboardData);

      this.logger.log(
        `Client ${client.id} subscribed to dashboard ${data.dashboardId}`
      );
    } catch (error) {
      this.logger.error('Failed to subscribe to dashboard', error);
      client.emit('subscription_error', { error: error.message });
    }
  }

  @SubscribeMessage('unsubscribe_metrics')
  async handleMetricsUnsubscription(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { subscriptionId: string }
  ): Promise<void> {
    await this.subscriptionService.removeSubscription(
      client.id,
      data.subscriptionId
    );
    await client.leave(`metrics:${data.subscriptionId}`);
  }

  @SubscribeMessage('unsubscribe_dashboard')
  async handleDashboardUnsubscription(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { dashboardId: string }
  ): Promise<void> {
    await client.leave(`dashboard:${data.dashboardId}`);
  }

  // Broadcast real-time updates to subscribed clients
  async broadcastMetricsUpdate(
    subscriptionId: string,
    data: any
  ): Promise<void> {
    this.server.to(`metrics:${subscriptionId}`).emit('metrics_update', data);
  }

  async broadcastDashboardUpdate(
    dashboardId: string,
    data: any
  ): Promise<void> {
    this.server.to(`dashboard:${dashboardId}`).emit('dashboard_update', data);
  }

  async broadcastAlert(alert: any): Promise<void> {
    // Broadcast alerts to relevant users
    this.server.emit('alert', alert);
  }
}
```

## Phase 4: Testing Strategy (Week 5)

### 4.1 Unit Testing Setup

```typescript
// services/analytics-service/test/setup.ts
import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import configuration from '../src/config/configuration';

export const createTestingModule = async (
  providers: any[] = []
): Promise<TestingModule> => {
  return Test.createTestingModule({
    imports: [
      ConfigModule.forRoot({
        isGlobal: true,
        load: [configuration],
        envFilePath: ['.env.test', '.env'],
      }),
      TypeOrmModule.forRoot({
        type: 'postgres',
        host: 'localhost',
        port: 5432,
        username: 'test',
        password: 'test',
        database: 'analytics_test',
        entities: [],
        synchronize: true,
        dropSchema: true,
      }),
    ],
    providers,
  }).compile();
};

// Mock implementations for testing
export const mockKafkaService = {
  publish: jest.fn().mockResolvedValue(undefined),
  subscribe: jest.fn().mockResolvedValue(undefined),
};

export const mockClickHouseService = {
  query: jest.fn().mockResolvedValue([]),
  insert: jest.fn().mockResolvedValue(undefined),
};

export const mockCacheService = {
  get: jest.fn().mockResolvedValue(null),
  set: jest.fn().mockResolvedValue(undefined),
  del: jest.fn().mockResolvedValue(undefined),
};
```

### 4.2 Integration Testing

```typescript
// services/analytics-service/test/ingestion.integration.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { KafkaService } from '../src/kafka/kafka.service';
import { AnalyticsEventDto } from '../src/ingestion/dto';

describe('Analytics Ingestion Integration Tests', () => {
  let app: INestApplication;
  let kafkaService: KafkaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    kafkaService = moduleFixture.get<KafkaService>(KafkaService);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Event Ingestion', () => {
    it('should accept valid analytics events', async () => {
      const events: AnalyticsEventDto[] = [
        {
          type: 'user_action',
          timestamp: new Date().toISOString(),
          data: {
            userId: 'user-123',
            action: 'image_generated',
            generationId: 'gen-456',
          },
          metadata: {
            source: 'web-app',
            version: '1.0.0',
          },
        },
      ];

      const response = await request(app.getHttpServer())
        .post('/api/v1/analytics/ingest/events')
        .set('X-API-Key', 'test-api-key')
        .set('x-service-id', 'image-generation')
        .send({ events })
        .expect(200);

      expect(response.body).toHaveProperty('accepted', 1);
      expect(response.body).toHaveProperty('rejected', 0);
      expect(response.body).toHaveProperty('batchId');
    });

    it('should reject invalid events', async () => {
      const events = [
        {
          type: 'invalid_type',
          data: {},
          // Missing required timestamp field
        },
      ];

      const response = await request(app.getHttpServer())
        .post('/api/v1/analytics/ingest/events')
        .set('X-API-Key', 'test-api-key')
        .set('x-service-id', 'test-service')
        .send({ events })
        .expect(200);

      expect(response.body).toHaveProperty('accepted', 0);
      expect(response.body).toHaveProperty('rejected', 1);
      expect(response.body.errors).toHaveLength(1);
    });

    it('should handle rate limiting', async () => {
      // Create many events to trigger rate limiting
      const events = Array(1000).fill({
        type: 'user_action',
        timestamp: new Date().toISOString(),
        data: { test: true },
      });

      await request(app.getHttpServer())
        .post('/api/v1/analytics/ingest/events')
        .set('X-API-Key', 'test-api-key')
        .set('x-service-id', 'test-service')
        .send({ events })
        .expect(429);
    });
  });

  describe('Metrics Querying', () => {
    beforeEach(async () => {
      // Insert test data
      await kafkaService.publish('analytics-events', [
        {
          key: 'test-event-1',
          value: JSON.stringify({
            type: 'user_action',
            timestamp: new Date().toISOString(),
            data: { action: 'test' },
          }),
        },
      ]);

      // Wait for stream processing
      await new Promise(resolve => setTimeout(resolve, 2000));
    });

    it('should query metrics successfully', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/analytics/metrics')
        .set('Authorization', 'Bearer test-jwt-token')
        .query({
          metrics: ['event_count'],
          start: new Date(Date.now() - 3600000).toISOString(),
          end: new Date().toISOString(),
          interval: '1m',
        })
        .expect(200);

      expect(response.body).toHaveProperty('metrics');
      expect(response.body.metrics).toBeInstanceOf(Array);
    });
  });
});
```

## Phase 5: Deployment and Monitoring (Week 6)

### 5.1 Docker Configuration

```dockerfile
# services/analytics-service/Dockerfile
FROM node:20-alpine AS base
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Build stage
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage
FROM base AS production
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S analytics -u 1001
USER analytics

EXPOSE 8095

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8095/health || exit 1

CMD ["node", "dist/main"]
```

### 5.2 Docker Compose for Development

```yaml
# docker-compose.analytics.yml
version: '3.8'

services:
  analytics-service:
    build:
      context: ./services/analytics-service
      dockerfile: Dockerfile
    ports:
      - '8095:8095'
    environment:
      - NODE_ENV=development
      - PORT=8095
      - KAFKA_BROKERS=kafka:9092
      - CLICKHOUSE_HOST=clickhouse
      - CLICKHOUSE_PORT=8123
      - CLICKHOUSE_USERNAME=default
      - CLICKHOUSE_PASSWORD=
      - CLICKHOUSE_DATABASE=analytics
      - REDIS_HOST=redis
      - REDIS_PORT=6379
      - FLINK_JOBMANAGER_HOST=flink-jobmanager
      - FLINK_JOBMANAGER_PORT=8081
      - JWT_SECRET=development-secret
    depends_on:
      - kafka
      - clickhouse
      - redis
      - flink-jobmanager
    volumes:
      - ./services/analytics-service:/app
      - /app/node_modules
    command: npm run start:dev

  kafka:
    image: confluentinc/cp-kafka:7.8.0
    ports:
      - '9092:9092'
    environment:
      KAFKA_BROKER_ID: 1
      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: PLAINTEXT:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:29092,PLAINTEXT_HOST://localhost:9092
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 1
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1
    depends_on:
      - zookeeper

  zookeeper:
    image: confluentinc/cp-zookeeper:7.8.0
    ports:
      - '2181:2181'
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181
      ZOOKEEPER_TICK_TIME: 2000

  clickhouse:
    image: clickhouse/clickhouse-server:24-alpine
    ports:
      - '8123:8123'
      - '9000:9000'
    environment:
      CLICKHOUSE_DB: analytics
      CLICKHOUSE_USER: default
      CLICKHOUSE_PASSWORD: ''
    volumes:
      - clickhouse-data:/var/lib/clickhouse
      - ./services/analytics-service/scripts/clickhouse-schema.sql:/docker-entrypoint-initdb.d/schema.sql

  redis:
    image: redis:8-alpine
    ports:
      - '6379:6379'
    volumes:
      - redis-data:/data

  flink-jobmanager:
    image: flink:1.18-java11
    ports:
      - '8081:8081'
    command: jobmanager
    environment:
      - |
        FLINK_PROPERTIES=
        jobmanager.rpc.address: flink-jobmanager
        parallelism.default: 2

  flink-taskmanager:
    image: flink:1.18-java11
    depends_on:
      - flink-jobmanager
    command: taskmanager
    scale: 1
    environment:
      - |
        FLINK_PROPERTIES=
        jobmanager.rpc.address: flink-jobmanager
        taskmanager.numberOfTaskSlots: 2
        parallelism.default: 2

volumes:
  clickhouse-data:
  redis-data:
```

### 5.3 Kubernetes Deployment

```yaml
# k8s/analytics-service-deployment.yml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: analytics-service
  namespace: imagine-creator
spec:
  replicas: 3
  selector:
    matchLabels:
      app: analytics-service
  template:
    metadata:
      labels:
        app: analytics-service
    spec:
      containers:
        - name: analytics-service
          image: imaginecreator/analytics-service:latest
          ports:
            - containerPort: 8095
          env:
            - name: NODE_ENV
              value: 'production'
            - name: PORT
              value: '8095'
            - name: KAFKA_BROKERS
              value: 'kafka:9092'
            - name: CLICKHOUSE_HOST
              value: 'clickhouse'
            - name: CLICKHOUSE_PORT
              value: '8123'
            - name: REDIS_HOST
              value: 'redis'
            - name: REDIS_PORT
              value: '6379'
            - name: JWT_SECRET
              valueFrom:
                secretKeyRef:
                  name: analytics-secrets
                  key: jwt-secret
          resources:
            requests:
              memory: '512Mi'
              cpu: '250m'
            limits:
              memory: '1Gi'
              cpu: '500m'
          livenessProbe:
            httpGet:
              path: /health
              port: 8095
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /health/ready
              port: 8095
            initialDelaySeconds: 5
            periodSeconds: 5

---
apiVersion: v1
kind: Service
metadata:
  name: analytics-service
  namespace: imagine-creator
spec:
  selector:
    app: analytics-service
  ports:
    - protocol: TCP
      port: 8095
      targetPort: 8095
  type: ClusterIP

---
apiVersion: v1
kind: Secret
metadata:
  name: analytics-secrets
  namespace: imagine-creator
type: Opaque
data:
  jwt-secret: <base64-encoded-jwt-secret>
  clickhouse-password: <base64-encoded-password>
  redis-password: <base64-encoded-password>
```

## Testing and Validation

### Performance Testing

```bash
# Load test event ingestion
artillery run --config test/load-test-config.yml test/ingestion-load-test.yml

# Stress test query performance
artillery run --config test/load-test-config.yml test/query-load-test.yml

# Test WebSocket connections
artillery run --config test/load-test-config.yml test/websocket-load-test.yml
```

### Integration Testing

```bash
# Run all tests
npm run test

# Run integration tests
npm run test:e2e

# Run performance tests
npm run test:performance

# Generate coverage report
npm run test:coverage
```

This comprehensive implementation guide provides the foundation for building a
production-ready Analytics Service that can handle enterprise-scale data
processing, real-time analytics, and business intelligence requirements.

<function_calls> <invoke name="TodoWrite"> <parameter name="todos">[{"content":
"Design API Gateway Service comprehensive documentation", "id": "16",
"priority": "high", "status": "completed"}, {"content": "Create API Gateway
requirements.md", "id": "16a", "priority": "high", "status": "completed"},
{"content": "Create API Gateway architecture.md", "id": "16b", "priority":
"high", "status": "completed"}, {"content": "Create API Gateway
api-specification.md", "id": "16c", "priority": "high", "status": "completed"},
{"content": "Create API Gateway implementation-guide.md", "id": "16d",
"priority": "high", "status": "completed"}, {"content": "Design Image Generation
Service documentation", "id": "17", "priority": "high", "status": "completed"},
{"content": "Create Generation Service requirements.md", "id": "17a",
"priority": "high", "status": "completed"}, {"content": "Create Generation
Service architecture.md", "id": "17b", "priority": "high", "status":
"completed"}, {"content": "Create Generation Service api-specification.md",
"id": "17c", "priority": "high", "status": "completed"}, {"content": "Create
Generation Service implementation-guide.md", "id": "17d", "priority": "high",
"status": "completed"}, {"content": "Design Analytics Service documentation",
"id": "18", "priority": "medium", "status": "completed"}, {"content": "Create
Analytics Service requirements.md", "id": "18a", "priority": "medium", "status":
"completed"}, {"content": "Create Analytics Service architecture.md", "id":
"18b", "priority": "medium", "status": "completed"}, {"content": "Create
Analytics Service api-specification.md", "id": "18c", "priority": "medium",
"status": "completed"}, {"content": "Create Analytics Service
implementation-guide.md", "id": "18d", "priority": "medium", "status":
"completed"}, {"content": "Design Storage Service documentation", "id": "19",
"priority": "medium", "status": "pending"}, {"content": "Create Storage Service
requirements.md", "id": "19a", "priority": "medium", "status": "pending"},
{"content": "Create Storage Service architecture.md", "id": "19b", "priority":
"medium", "status": "pending"}, {"content": "Create Storage Service
api-specification.md", "id": "19c", "priority": "medium", "status": "pending"},
{"content": "Design Notification Service documentation", "id": "20", "priority":
"low", "status": "pending"}, {"content": "Create Notification Service
requirements.md", "id": "20a", "priority": "low", "status": "pending"},
{"content": "Create Notification Service architecture.md", "id": "20b",
"priority": "low", "status": "pending"}]
