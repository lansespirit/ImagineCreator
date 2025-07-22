import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsOptional,
  IsObject,
  IsArray,
  IsEnum,
  IsDateString,
  IsPositive,
  Min,
  Max,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { MetricType, AggregationPeriod } from '@imagine-creator/shared';

export class RecordUsageMetricDto {
  @ApiProperty({ description: 'Category of the usage metric', example: 'image_generation' })
  @IsString()
  category!: string;

  @ApiProperty({ description: 'Action performed', example: 'generate_image' })
  @IsString()
  action!: string;

  @ApiProperty({ description: 'Numeric value of the metric', example: 1 })
  @IsNumber()
  @IsPositive()
  value!: number;

  @ApiPropertyOptional({
    description: 'Additional metadata',
    example: { template_id: '123', style: 'realistic' },
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class RecordPerformanceMetricDto {
  @ApiProperty({ description: 'Category of the performance metric', example: 'api_response' })
  @IsString()
  category!: string;

  @ApiProperty({ description: 'Operation being measured', example: 'image_generation' })
  @IsString()
  operation!: string;

  @ApiProperty({ description: 'Duration in milliseconds', example: 1500 })
  @IsNumber()
  @IsPositive()
  duration!: number;

  @ApiProperty({ description: 'Status of the operation', example: 'success' })
  @IsString()
  status!: string;

  @ApiPropertyOptional({ description: 'API endpoint', example: '/api/v1/generate' })
  @IsOptional()
  @IsString()
  endpoint?: string;

  @ApiPropertyOptional({
    description: 'Additional metadata',
    example: { user_agent: 'Mozilla/5.0' },
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class RecordActivityMetricDto {
  @ApiProperty({ description: 'Category of the activity metric', example: 'user_session' })
  @IsString()
  category!: string;

  @ApiProperty({ description: 'Activity performed', example: 'page_view' })
  @IsString()
  activity!: string;

  @ApiPropertyOptional({ description: 'Duration in seconds', example: 300 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  duration?: number;

  @ApiPropertyOptional({ description: 'Session identifier', example: 'sess_12345' })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiPropertyOptional({ description: 'User agent string' })
  @IsOptional()
  @IsString()
  userAgent?: string;

  @ApiPropertyOptional({ description: 'IP address', example: '192.168.1.1' })
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiPropertyOptional({
    description: 'Additional metadata',
    example: { page: '/dashboard', referrer: '/home' },
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class QueryMetricsDto {
  @ApiProperty({ description: 'Start date for the query', example: '2024-01-01T00:00:00Z' })
  @IsDateString()
  startDate!: Date;

  @ApiProperty({ description: 'End date for the query', example: '2024-01-31T23:59:59Z' })
  @IsDateString()
  endDate!: Date;

  @ApiPropertyOptional({
    description: 'Metric types to filter by',
    type: [String],
    enum: MetricType,
  })
  @IsOptional()
  @IsArray()
  @IsEnum(MetricType, { each: true })
  @Transform(({ value }) => (typeof value === 'string' ? value.split(',') : value))
  types?: MetricType[];

  @ApiPropertyOptional({
    description: 'Categories to filter by',
    type: [String],
    example: ['image_generation', 'user_session'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => (typeof value === 'string' ? value.split(',') : value))
  categories?: string[];

  @ApiPropertyOptional({
    description: 'Actions to filter by',
    type: [String],
    example: ['generate_image', 'page_view'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => (typeof value === 'string' ? value.split(',') : value))
  actions?: string[];

  @ApiPropertyOptional({ description: 'Maximum number of results', example: 100 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Max(1000)
  @Type(() => Number)
  limit?: number;

  @ApiPropertyOptional({ description: 'Number of results to skip', example: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  offset?: number;

  @ApiPropertyOptional({
    description: 'Order by timestamp',
    enum: ['ASC', 'DESC'],
    example: 'DESC',
  })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  orderBy?: 'ASC' | 'DESC';
}

export class GetAggregatedMetricsDto {
  @ApiProperty({
    description: 'Aggregation period',
    enum: AggregationPeriod,
    example: AggregationPeriod.DAY,
  })
  @IsEnum(AggregationPeriod)
  period!: AggregationPeriod;

  @ApiProperty({ description: 'Start date for the aggregation', example: '2024-01-01T00:00:00Z' })
  @IsDateString()
  startDate!: Date;

  @ApiProperty({ description: 'End date for the aggregation', example: '2024-01-31T23:59:59Z' })
  @IsDateString()
  endDate!: Date;

  @ApiPropertyOptional({
    description: 'Metric types to filter by',
    type: [String],
    enum: MetricType,
  })
  @IsOptional()
  @IsArray()
  @IsEnum(MetricType, { each: true })
  @Transform(({ value }) => (typeof value === 'string' ? value.split(',') : value))
  types?: MetricType[];

  @ApiPropertyOptional({ description: 'Categories to filter by', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => (typeof value === 'string' ? value.split(',') : value))
  categories?: string[];

  @ApiPropertyOptional({ description: 'Actions to filter by', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => (typeof value === 'string' ? value.split(',') : value))
  actions?: string[];
}

// Response DTOs
export class MetricsData {
  @ApiProperty({ description: 'Unique identifier for the metric' })
  id!: string;

  @ApiPropertyOptional({ description: 'User ID (null for system metrics)' })
  userId?: string;

  @ApiProperty({ description: 'Type of metric', enum: MetricType })
  type!: MetricType;

  @ApiProperty({ description: 'Category of the metric' })
  category!: string;

  @ApiProperty({ description: 'Action or operation' })
  action!: string;

  @ApiProperty({ description: 'Numeric value of the metric' })
  value!: number;

  @ApiPropertyOptional({ description: 'Additional metadata' })
  metadata?: Record<string, any>;

  @ApiProperty({ description: 'Timestamp when the metric was recorded' })
  timestamp!: Date;
}

export class MetricsStatistics {
  @ApiProperty({ description: 'Number of metrics' })
  count!: number;

  @ApiProperty({ description: 'Average value' })
  average!: number;

  @ApiProperty({ description: 'Total sum of values' })
  total!: number;

  @ApiProperty({ description: 'Minimum value' })
  minimum!: number;

  @ApiProperty({ description: 'Maximum value' })
  maximum!: number;
}

export class AggregatedMetricsData {
  @ApiProperty({ description: 'Time period for aggregation' })
  period!: string;

  @ApiProperty({ description: 'Metric type', enum: MetricType })
  type!: MetricType;

  @ApiProperty({ description: 'Metric category' })
  category!: string;

  @ApiProperty({ description: 'Statistical data for the period' })
  statistics!: MetricsStatistics;
}

export class UserMetricsSummary {
  @ApiProperty({ description: 'User ID' })
  userId!: string;

  @ApiProperty({ description: 'Time period for the summary' })
  period!: {
    startDate: Date;
    endDate: Date;
  };

  @ApiProperty({ description: 'Usage metrics by category' })
  usage!: Array<{
    category: string;
    count: number;
    total: number;
  }>;

  @ApiProperty({ description: 'Activity metrics summary' })
  activity!: {
    activeDays: number;
    totalActivities: number;
    averageSessionDuration: number;
  };
}

export class ExportMetricsDto {
  @ApiProperty({ description: 'Export format', enum: ['json', 'csv', 'xlsx'], example: 'json' })
  @IsEnum(['json', 'csv', 'xlsx'])
  format!: 'json' | 'csv' | 'xlsx';

  @ApiProperty({ description: 'Start date for export', example: '2024-01-01T00:00:00Z' })
  @IsDateString()
  startDate!: Date;

  @ApiProperty({ description: 'End date for export', example: '2024-01-31T23:59:59Z' })
  @IsDateString()
  endDate!: Date;

  @ApiPropertyOptional({ description: 'Metric types to include', type: [String], enum: MetricType })
  @IsOptional()
  @IsArray()
  @IsEnum(MetricType, { each: true })
  types?: MetricType[];

  @ApiPropertyOptional({ description: 'Categories to include', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categories?: string[];

  @ApiPropertyOptional({ description: 'Actions to include', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  actions?: string[];
}
