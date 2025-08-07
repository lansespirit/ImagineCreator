import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Req,
  Res,
  Param,
  Query,
  Body,
  Headers,
  UseGuards,
  Logger,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

import { ApiGatewayService } from '../services/api-gateway.service';
import { RouteResolverService } from '../services/route-resolver.service';
import { RequestMetricsService } from '../services/request-metrics.service';
import { JwtAuthGuard } from '../../modules/users/guards/jwt-auth.guard';
import { Public } from '../../modules/users/decorators/public.decorator';

@ApiTags('API Gateway')
@Controller()
export class ApiGatewayController {
  private readonly logger = new Logger(ApiGatewayController.name);

  constructor(
    private readonly gatewayService: ApiGatewayService,
    private readonly routeResolver: RouteResolverService,
    private readonly metricsService: RequestMetricsService,
  ) {}

  /**
   * Get API Gateway configuration and status
   */
  @Get('gateway/info')
  @Public()
  @ApiOperation({ summary: 'Get API Gateway information and configuration' })
  @ApiResponse({ status: 200, description: 'Gateway information retrieved successfully' })
  async getGatewayInfo(@Req() req: Request) {
    const context = this.gatewayService.createRequestContext(req, 'gateway', 'info');
    
    try {
      const config = this.gatewayService.getConfig();
      const routeStats = this.routeResolver.getRouteStats();
      
      const info = {
        version: '1.0.0',
        status: 'operational',
        architecture: 'monolithic',
        routes: routeStats,
        features: {
          authentication: true,
          rateLimit: true,
          caching: true,
          monitoring: true,
          cors: config.cors.enabled,
        },
        environment: process.env.NODE_ENV || 'development',
        uptime: process.uptime(),
      };

      return this.gatewayService.formatResponse(info, context);
    } catch (error) {
      this.logger.error('Failed to get gateway info', error);
      return this.gatewayService.formatResponse(null, context, error);
    }
  }

  /**
   * Get comprehensive health check
   */
  @Get('health')
  @Public()
  @ApiOperation({ summary: 'Get comprehensive system health check' })
  @ApiResponse({ status: 200, description: 'Health check completed successfully' })
  async getHealthCheck(@Req() req: Request, @Res() res: Response) {
    const context = this.gatewayService.createRequestContext(req, 'gateway', 'health');
    
    try {
      const health = await this.gatewayService.getHealthCheck();
      
      // Set appropriate HTTP status based on health
      let httpStatus = HttpStatus.OK;
      if (health.status === 'degraded') {
        httpStatus = HttpStatus.OK; // Still operational
      } else if (health.status === 'error') {
        httpStatus = HttpStatus.SERVICE_UNAVAILABLE;
      }

      const response = this.gatewayService.formatResponse(health, context);
      return res.status(httpStatus).json(response);
    } catch (error) {
      this.logger.error('Health check failed', error);
      const response = this.gatewayService.formatResponse(null, context, error);
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json(response);
    }
  }

  /**
   * Get performance metrics (admin only)
   */
  @Get('metrics')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get performance metrics and statistics' })
  @ApiResponse({ status: 200, description: 'Metrics retrieved successfully' })
  async getMetrics(@Req() req: Request) {
    const context = this.gatewayService.createRequestContext(req, 'gateway', 'metrics');
    
    try {
      // TODO: Add role-based access control for admin endpoints
      const metrics = await this.gatewayService.getMetrics();
      
      return this.gatewayService.formatResponse(metrics, context);
    } catch (error) {
      this.logger.error('Failed to get metrics', error);
      return this.gatewayService.formatResponse(null, context, error);
    }
  }

  /**
   * Get route configuration and statistics
   */
  @Get('gateway/routes')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get route configuration and statistics' })
  @ApiResponse({ status: 200, description: 'Route information retrieved successfully' })
  async getRoutes(@Req() req: Request, @Query('module') module?: string) {
    const context = this.gatewayService.createRequestContext(req, 'gateway', 'routes');
    
    try {
      let routes;
      if (module) {
        routes = this.routeResolver.getRoutesByModule(module);
      } else {
        routes = this.routeResolver.getAllRoutes();
      }

      const routeInfo = {
        routes,
        statistics: this.routeResolver.getRouteStats(),
        requestMetrics: this.metricsService.getMetricsSummary(),
      };

      return this.gatewayService.formatResponse(routeInfo, context);
    } catch (error) {
      this.logger.error('Failed to get route info', error);
      return this.gatewayService.formatResponse(null, context, error);
    }
  }

  /**
   * Get request metrics summary
   */
  @Get('gateway/metrics/summary')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get request metrics summary' })
  @ApiResponse({ status: 200, description: 'Metrics summary retrieved successfully' })
  async getMetricsSummary(@Req() req: Request) {
    const context = this.gatewayService.createRequestContext(req, 'gateway', 'metrics-summary');
    
    try {
      const summary = {
        text: this.metricsService.getMetricsSummary(),
        requestCount: {
          lastMinute: this.metricsService.getRequestCount(60000),
          last5Minutes: this.metricsService.getRequestCount(300000),
          lastHour: this.metricsService.getRequestCount(3600000),
        },
        errorRate: {
          lastMinute: this.metricsService.getErrorRate(60000),
          last5Minutes: this.metricsService.getErrorRate(300000),
          lastHour: this.metricsService.getErrorRate(3600000),
        },
        avgResponseTime: {
          lastMinute: this.metricsService.getAverageResponseTime(60000),
          last5Minutes: this.metricsService.getAverageResponseTime(300000),
          lastHour: this.metricsService.getAverageResponseTime(3600000),
        },
        timestamp: new Date().toISOString(),
      };

      return this.gatewayService.formatResponse(summary, context);
    } catch (error) {
      this.logger.error('Failed to get metrics summary', error);
      return this.gatewayService.formatResponse(null, context, error);
    }
  }

  /**
   * Get specific module metrics
   */
  @Get('gateway/metrics/modules/:module')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get metrics for a specific module' })
  @ApiResponse({ status: 200, description: 'Module metrics retrieved successfully' })
  async getModuleMetrics(@Req() req: Request, @Param('module') module: string) {
    const context = this.gatewayService.createRequestContext(req, 'gateway', 'module-metrics');
    
    try {
      const moduleMetrics = this.metricsService.getModuleMetrics(module);
      const moduleRoutes = this.routeResolver.getRoutesByModule(module);
      
      const info = {
        module,
        metrics: moduleMetrics,
        routes: moduleRoutes,
        timestamp: new Date().toISOString(),
      };

      return this.gatewayService.formatResponse(info, context);
    } catch (error) {
      this.logger.error(`Failed to get metrics for module ${module}`, error);
      return this.gatewayService.formatResponse(null, context, error);
    }
  }

  /**
   * Reset metrics (admin only)
   */
  @Delete('gateway/metrics')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Reset all metrics data' })
  @ApiResponse({ status: 200, description: 'Metrics reset successfully' })
  async resetMetrics(@Req() req: Request) {
    const context = this.gatewayService.createRequestContext(req, 'gateway', 'reset-metrics');
    
    try {
      // TODO: Add admin role check
      this.metricsService.clearMetrics();
      
      const result = {
        message: 'Metrics reset successfully',
        timestamp: new Date().toISOString(),
      };

      return this.gatewayService.formatResponse(result, context);
    } catch (error) {
      this.logger.error('Failed to reset metrics', error);
      return this.gatewayService.formatResponse(null, context, error);
    }
  }

  /**
   * API Gateway status endpoint for load balancers
   */
  @Get('gateway/status')
  @Public()
  @ApiOperation({ summary: 'Simple status check for load balancers' })
  @ApiResponse({ status: 200, description: 'Gateway is operational' })
  async getStatus(@Res() res: Response) {
    return res.status(HttpStatus.OK).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'imagine-creator-backend',
      version: '1.0.0',
    });
  }
}