import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { Response } from 'express';
import { MetricsController } from '../../metrics.controller';
import { MetricsService } from '../../metrics.service';
import { MetricsExportService } from '../../services/metrics-export.service';
import { MetricType } from '@imagine-creator/shared';

describe('MetricsController', () => {
  let controller: MetricsController;
  let metricsService: jest.Mocked<MetricsService>;
  let exportService: jest.Mocked<MetricsExportService>;

  const mockUser = {
    id: 'user-123',
    email: 'test@example.com',
    username: 'testuser',
    firstName: 'Test',
    lastName: 'User',
    isActive: true,
    isEmailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockMetricsData = [
    {
      id: '123e4567-e89b-12d3-a456-426614174000',
      userId: 'user-123',
      type: MetricType.USAGE,
      category: 'image_generation',
      action: 'generate_image',
      value: 1,
      metadata: { template_id: 'template-123' },
      timestamp: new Date(),
    },
  ];

  beforeEach(async () => {
    const mockMetricsService = {
      recordUsageMetric: jest.fn(),
      recordPerformanceMetric: jest.fn(),
      recordActivityMetric: jest.fn(),
      queryMetrics: jest.fn(),
      getAggregatedMetrics: jest.fn(),
      getUserMetricsSummary: jest.fn(),
    };

    const mockExportService = {
      exportMetrics: jest.fn(),
      validateExportOptions: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [MetricsController],
      providers: [
        { provide: MetricsService, useValue: mockMetricsService },
        { provide: MetricsExportService, useValue: mockExportService },
      ],
    }).compile();

    controller = module.get<MetricsController>(MetricsController);
    metricsService = module.get(MetricsService);
    exportService = module.get(MetricsExportService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  describe('recordUsageMetric', () => {
    it('should record a usage metric successfully', async () => {
      const recordUsageMetricDto = {
        category: 'image_generation',
        action: 'generate_image',
        value: 1,
        metadata: { template_id: 'template-123' },
      };

      metricsService.recordUsageMetric.mockResolvedValue(undefined);

      const result = await controller.recordUsageMetric(mockUser, recordUsageMetricDto);

      expect(metricsService.recordUsageMetric).toHaveBeenCalledWith('user-123', {
        category: 'image_generation',
        action: 'generate_image',
        value: 1,
        metadata: { template_id: 'template-123' },
      });

      expect(result).toEqual({
        message: 'Usage metric recorded successfully',
      });
    });

    it('should handle errors when recording usage metric', async () => {
      const recordUsageMetricDto = {
        category: 'image_generation',
        action: 'generate_image',
        value: 1,
      };

      metricsService.recordUsageMetric.mockRejectedValue(new Error('Database error'));

      await expect(
        controller.recordUsageMetric(mockUser, recordUsageMetricDto)
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('recordPerformanceMetric', () => {
    it('should record a performance metric successfully', async () => {
      const recordPerformanceMetricDto = {
        category: 'api_response',
        operation: 'image_generation',
        duration: 1500,
        status: 'success',
        endpoint: '/api/v1/generate',
        metadata: { user_agent: 'Mozilla/5.0' },
      };

      metricsService.recordPerformanceMetric.mockResolvedValue(undefined);

      const result = await controller.recordPerformanceMetric(mockUser, recordPerformanceMetricDto);

      expect(metricsService.recordPerformanceMetric).toHaveBeenCalledWith('user-123', {
        category: 'api_response',
        operation: 'image_generation',
        duration: 1500,
        status: 'success',
        endpoint: '/api/v1/generate',
        metadata: { user_agent: 'Mozilla/5.0' },
      });

      expect(result).toEqual({
        message: 'Performance metric recorded successfully',
      });
    });

    it('should handle errors when recording performance metric', async () => {
      const recordPerformanceMetricDto = {
        category: 'api_response',
        operation: 'image_generation',
        duration: 1500,
        status: 'success',
      };

      metricsService.recordPerformanceMetric.mockRejectedValue(new Error('Database error'));

      await expect(
        controller.recordPerformanceMetric(mockUser, recordPerformanceMetricDto)
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('recordActivityMetric', () => {
    it('should record an activity metric successfully', async () => {
      const recordActivityMetricDto = {
        category: 'user_session',
        activity: 'page_view',
        duration: 300,
        sessionId: 'sess_12345',
        userAgent: 'Mozilla/5.0',
        ipAddress: '192.168.1.1',
        metadata: { page: '/dashboard' },
      };

      metricsService.recordActivityMetric.mockResolvedValue(undefined);

      const result = await controller.recordActivityMetric(mockUser, recordActivityMetricDto);

      expect(metricsService.recordActivityMetric).toHaveBeenCalledWith('user-123', {
        category: 'user_session',
        activity: 'page_view',
        duration: 300,
        sessionId: 'sess_12345',
        userAgent: 'Mozilla/5.0',
        ipAddress: '192.168.1.1',
        metadata: { page: '/dashboard' },
      });

      expect(result).toEqual({
        message: 'Activity metric recorded successfully',
      });
    });
  });

  describe('queryMetrics', () => {
    it('should query metrics successfully', async () => {
      const queryMetricsDto = {
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-01-31'),
        types: [MetricType.USAGE],
        categories: ['image_generation'],
        actions: ['generate_image'],
        limit: 100,
        offset: 0,
        orderBy: 'DESC' as const,
      };

      metricsService.queryMetrics.mockResolvedValue(mockMetricsData);

      const result = await controller.queryMetrics(mockUser, queryMetricsDto);

      expect(metricsService.queryMetrics).toHaveBeenCalledWith({
        startDate: queryMetricsDto.startDate,
        endDate: queryMetricsDto.endDate,
        filters: {
          userId: 'user-123',
          types: [MetricType.USAGE],
          categories: ['image_generation'],
          actions: ['generate_image'],
        },
        limit: 100,
        offset: 0,
        orderBy: 'DESC',
      });

      expect(result).toEqual(mockMetricsData);
    });

    it('should handle query errors', async () => {
      const queryMetricsDto = {
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-01-31'),
      };

      metricsService.queryMetrics.mockRejectedValue(new Error('Query failed'));

      await expect(
        controller.queryMetrics(mockUser, queryMetricsDto)
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('getUserMetricsSummary', () => {
    it('should get user metrics summary successfully', async () => {
      const startDate = '2024-01-01';
      const endDate = '2024-01-31';

      const mockSummary = {
        userId: 'user-123',
        period: {
          startDate: new Date(startDate),
          endDate: new Date(endDate),
        },
        usage: [
          {
            category: 'image_generation',
            count: 10,
            total: 10,
          },
        ],
        activity: {
          activeDays: 5,
          totalActivities: 25,
          averageSessionDuration: 300,
        },
      };

      metricsService.getUserMetricsSummary.mockResolvedValue(mockSummary);

      const result = await controller.getUserMetricsSummary(mockUser, startDate, endDate);

      expect(metricsService.getUserMetricsSummary).toHaveBeenCalledWith(
        'user-123',
        new Date(startDate),
        new Date(endDate)
      );

      expect(result).toEqual(mockSummary);
    });

    it('should handle invalid date formats', async () => {
      const startDate = 'invalid-date';
      const endDate = '2024-01-31';

      await expect(
        controller.getUserMetricsSummary(mockUser, startDate, endDate)
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('exportMetrics', () => {
    it('should export metrics in JSON format', async () => {
      const mockResponse = {
        setHeader: jest.fn(),
        send: jest.fn(),
      } as unknown as Response;

      const exportResult = {
        data: Buffer.from('{"metrics": []}'),
        filename: 'metrics-export.json',
        contentType: 'application/json',
        size: 18,
      };

      exportService.validateExportOptions.mockImplementation(() => {});
      metricsService.queryMetrics.mockResolvedValue(mockMetricsData);
      exportService.exportMetrics.mockResolvedValue(exportResult);

      await controller.exportMetrics(
        mockUser,
        mockResponse,
        'json',
        '2024-01-01',
        '2024-01-31',
        'usage',
        'image_generation',
        'test-export.json'
      );

      expect(exportService.validateExportOptions).toHaveBeenCalledWith({
        format: 'json',
        filename: 'test-export.json',
      });

      expect(metricsService.queryMetrics).toHaveBeenCalledWith({
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-01-31'),
        filters: {
          userId: 'user-123',
          types: ['usage'],
          categories: ['image_generation'],
        },
      });

      expect(exportService.exportMetrics).toHaveBeenCalledWith(mockMetricsData, {
        format: 'json',
        filename: 'test-export.json',
        includeHeaders: true,
      });

      expect(mockResponse.setHeader).toHaveBeenCalledWith('Content-Type', 'application/json');
      expect(mockResponse.setHeader).toHaveBeenCalledWith('Content-Disposition', 'attachment; filename="metrics-export.json"');
      expect(mockResponse.setHeader).toHaveBeenCalledWith('Content-Length', 18);
      expect(mockResponse.send).toHaveBeenCalledWith(exportResult.data);
    });

    it('should handle invalid date formats in export', async () => {
      const mockResponse = {
        setHeader: jest.fn(),
        send: jest.fn(),
      } as unknown as Response;

      await expect(
        controller.exportMetrics(
          mockUser,
          mockResponse,
          'json',
          'invalid-date',
          '2024-01-31'
        )
      ).rejects.toThrow(BadRequestException);
    });

    it('should handle export errors', async () => {
      const mockResponse = {
        setHeader: jest.fn(),
        send: jest.fn(),
      } as unknown as Response;

      exportService.validateExportOptions.mockImplementation(() => {});
      metricsService.queryMetrics.mockResolvedValue(mockMetricsData);
      exportService.exportMetrics.mockRejectedValue(new Error('Export failed'));

      await expect(
        controller.exportMetrics(
          mockUser,
          mockResponse,
          'json',
          '2024-01-01',
          '2024-01-31'
        )
      ).rejects.toThrow(BadRequestException);
    });
  });
});