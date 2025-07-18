import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Param,
  UseGuards,
  UseInterceptors,
  Logger,
  BadRequestException,
  ValidationPipe,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { LoggingInterceptor } from '@imagine-creator/server-shared';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '@imagine-creator/shared';
import { MetricsService } from './metrics.service';
import { MetricsExportService } from './services/metrics-export.service';
import {
  RecordUsageMetricDto,
  RecordPerformanceMetricDto,
  RecordActivityMetricDto,
  QueryMetricsDto,
  GetAggregatedMetricsDto,
  MetricsData,
  AggregationPeriod,
} from './dto/metrics.dto';

@ApiTags('Metrics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@UseInterceptors(LoggingInterceptor)
@Controller('metrics')
export class MetricsController {
  private readonly logger = new Logger(MetricsController.name);

  constructor(
    private readonly metricsService: MetricsService,
    private readonly exportService: MetricsExportService,
  ) {}

  @Post('usage')
  @ApiOperation({ summary: 'Record a usage metric' })
  @ApiResponse({ status: 201, description: 'Usage metric recorded successfully' })
  async recordUsageMetric(
    @CurrentUser() user: User,
    @Body(ValidationPipe) recordUsageMetricDto: RecordUsageMetricDto,
  ): Promise<{ message: string }> {
    try {
      await this.metricsService.recordUsageMetric(user.id, {
        category: recordUsageMetricDto.category,
        action: recordUsageMetricDto.action,
        value: recordUsageMetricDto.value,
        metadata: recordUsageMetricDto.metadata,
      });

      return { message: 'Usage metric recorded successfully' };
    } catch (error) {
      this.logger.error('Failed to record usage metric:', error);
      throw new BadRequestException('Failed to record usage metric');
    }
  }

  @Post('performance')
  @ApiOperation({ summary: 'Record a performance metric' })
  @ApiResponse({ status: 201, description: 'Performance metric recorded successfully' })
  async recordPerformanceMetric(
    @CurrentUser() user: User,
    @Body(ValidationPipe) recordPerformanceMetricDto: RecordPerformanceMetricDto,
  ): Promise<{ message: string }> {
    try {
      await this.metricsService.recordPerformanceMetric(user.id, {
        category: recordPerformanceMetricDto.category,
        operation: recordPerformanceMetricDto.operation,
        duration: recordPerformanceMetricDto.duration,
        status: recordPerformanceMetricDto.status,
        endpoint: recordPerformanceMetricDto.endpoint,
        metadata: recordPerformanceMetricDto.metadata,
      });

      return { message: 'Performance metric recorded successfully' };
    } catch (error) {
      this.logger.error('Failed to record performance metric:', error);
      throw new BadRequestException('Failed to record performance metric');
    }
  }

  @Post('activity')
  @ApiOperation({ summary: 'Record a user activity metric' })
  @ApiResponse({ status: 201, description: 'Activity metric recorded successfully' })
  async recordActivityMetric(
    @CurrentUser() user: User,
    @Body(ValidationPipe) recordActivityMetricDto: RecordActivityMetricDto,
  ): Promise<{ message: string }> {
    try {
      await this.metricsService.recordActivityMetric(user.id, {
        category: recordActivityMetricDto.category,
        activity: recordActivityMetricDto.activity,
        duration: recordActivityMetricDto.duration,
        sessionId: recordActivityMetricDto.sessionId,
        userAgent: recordActivityMetricDto.userAgent,
        ipAddress: recordActivityMetricDto.ipAddress,
        metadata: recordActivityMetricDto.metadata,
      });

      return { message: 'Activity metric recorded successfully' };
    } catch (error) {
      this.logger.error('Failed to record activity metric:', error);
      throw new BadRequestException('Failed to record activity metric');
    }
  }

  @Get('query')
  @ApiOperation({ summary: 'Query metrics with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'Metrics retrieved successfully', type: [MetricsData] })
  async queryMetrics(
    @CurrentUser() user: User,
    @Query(ValidationPipe) queryMetricsDto: QueryMetricsDto,
  ): Promise<MetricsData[]> {
    try {
      return await this.metricsService.queryMetrics({
        startDate: queryMetricsDto.startDate,
        endDate: queryMetricsDto.endDate,
        filters: {
          userId: user.id, // Users can only query their own metrics
          types: queryMetricsDto.types,
          categories: queryMetricsDto.categories,
          actions: queryMetricsDto.actions,
        },
        limit: queryMetricsDto.limit,
        offset: queryMetricsDto.offset,
        orderBy: queryMetricsDto.orderBy,
      });
    } catch (error) {
      this.logger.error('Failed to query metrics:', error);
      throw new BadRequestException('Failed to query metrics');
    }
  }

  @Get('aggregated')
  @ApiOperation({ summary: 'Get aggregated metrics for a specific period' })
  @ApiResponse({ status: 200, description: 'Aggregated metrics retrieved successfully' })
  async getAggregatedMetrics(
    @CurrentUser() user: User,
    @Query(ValidationPipe) getAggregatedMetricsDto: GetAggregatedMetricsDto,
  ): Promise<any> {
    try {
      return await this.metricsService.getAggregatedMetrics(
        getAggregatedMetricsDto.period,
        getAggregatedMetricsDto.startDate,
        getAggregatedMetricsDto.endDate,
        {
          userId: user.id, // Users can only access their own metrics
          types: getAggregatedMetricsDto.types,
          categories: getAggregatedMetricsDto.categories,
          actions: getAggregatedMetricsDto.actions,
        },
      );
    } catch (error) {
      this.logger.error('Failed to get aggregated metrics:', error);
      throw new BadRequestException('Failed to get aggregated metrics');
    }
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get user metrics summary' })
  @ApiResponse({ status: 200, description: 'User metrics summary retrieved successfully' })
  async getUserMetricsSummary(
    @CurrentUser() user: User,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ): Promise<any> {
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        throw new BadRequestException('Invalid date format');
      }

      return await this.metricsService.getUserMetricsSummary(user.id, start, end);
    } catch (error) {
      this.logger.error('Failed to get user metrics summary:', error);
      throw new BadRequestException('Failed to get user metrics summary');
    }
  }

  @Get('export')
  @ApiOperation({ summary: 'Export metrics in various formats' })
  @ApiResponse({ status: 200, description: 'Metrics exported successfully' })
  async exportMetrics(
    @CurrentUser() user: User,
    @Res() res: Response,
    @Query('format') format: 'json' | 'csv' | 'xlsx' = 'json',
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('types') types?: string,
    @Query('categories') categories?: string,
    @Query('filename') filename?: string,
  ): Promise<void> {
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        throw new BadRequestException('Invalid date format');
      }

      // Validate export options
      this.exportService.validateExportOptions({ format, filename });

      // Get metrics data
      const metrics = await this.metricsService.queryMetrics({
        startDate: start,
        endDate: end,
        filters: {
          userId: user.id,
          types: types ? types.split(',') : undefined,
          categories: categories ? categories.split(',') : undefined,
        },
      });

      // Export the data
      const exportResult = await this.exportService.exportMetrics(metrics, {
        format,
        filename,
        includeHeaders: true,
      });

      // Set response headers
      res.setHeader('Content-Type', exportResult.contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${exportResult.filename}"`);
      res.setHeader('Content-Length', exportResult.size);

      // Send the exported data
      res.send(exportResult.data);
    } catch (error) {
      this.logger.error('Failed to export metrics:', error);
      throw new BadRequestException('Failed to export metrics');
    }
  }
}

// Admin controller for system-wide metrics (separate from user metrics)
@ApiTags('Admin Metrics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@UseInterceptors(LoggingInterceptor)
@Controller('admin/metrics')
export class AdminMetricsController {
  private readonly logger = new Logger(AdminMetricsController.name);

  constructor(private readonly metricsService: MetricsService) {}

  @Get('system')
  @ApiOperation({ summary: 'Get system-wide metrics (admin only)' })
  @ApiResponse({ status: 200, description: 'System metrics retrieved successfully' })
  async getSystemMetrics(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('period') period: AggregationPeriod = AggregationPeriod.DAY,
  ): Promise<any> {
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        throw new BadRequestException('Invalid date format');
      }

      return await this.metricsService.getAggregatedMetrics(period, start, end);
    } catch (error) {
      this.logger.error('Failed to get system metrics:', error);
      throw new BadRequestException('Failed to get system metrics');
    }
  }

  @Post('cleanup')
  @ApiOperation({ summary: 'Clean up old metrics data (admin only)' })
  @ApiResponse({ status: 200, description: 'Old metrics cleaned up successfully' })
  async cleanupOldMetrics(
    @Query('retentionDays') retentionDays: number = 365,
  ): Promise<{ message: string; deletedCount: number }> {
    try {
      const deletedCount = await this.metricsService.cleanupOldMetrics(retentionDays);
      return {
        message: 'Old metrics cleaned up successfully',
        deletedCount,
      };
    } catch (error) {
      this.logger.error('Failed to cleanup old metrics:', error);
      throw new BadRequestException('Failed to cleanup old metrics');
    }
  }
}