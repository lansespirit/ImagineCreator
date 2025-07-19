import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventEmitter2 } from 'eventemitter2';
import { MetricsService } from '../../metrics.service';
import { UserMetric } from '../../entities/user-metric.entity';
import { MetricType, AggregationPeriod } from '@imagine-creator/shared';

describe('MetricsService', () => {
  let service: MetricsService;
  let repository: jest.Mocked<Repository<UserMetric>>;
  let eventEmitter: jest.Mocked<EventEmitter2>;

  const mockUserMetric = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    userId: 'user-123',
    type: MetricType.USAGE,
    category: 'image_generation',
    action: 'generate_image',
    value: 1,
    metadata: { template_id: 'template-123' },
    timestamp: new Date(),
  };

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn(),
      save: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    const mockEventEmitter = {
      emit: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MetricsService,
        {
          provide: getRepositoryToken(UserMetric),
          useValue: mockRepository,
        },
        {
          provide: EventEmitter2,
          useValue: mockEventEmitter,
        },
      ],
    }).compile();

    service = module.get<MetricsService>(MetricsService);
    repository = module.get(getRepositoryToken(UserMetric));
    eventEmitter = module.get(EventEmitter2);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  describe('recordUsageMetric', () => {
    it('should record a usage metric successfully', async () => {
      const usageMetric = {
        category: 'image_generation',
        action: 'generate_image',
        value: 1,
        metadata: { template_id: 'template-123' },
      };

      repository.create.mockReturnValue(mockUserMetric as any);
      repository.save.mockResolvedValue(mockUserMetric as any);

      await service.recordUsageMetric('user-123', usageMetric);

      expect(repository.create).toHaveBeenCalledWith({
        userId: 'user-123',
        type: MetricType.USAGE,
        category: 'image_generation',
        action: 'generate_image',
        value: 1,
        metadata: { template_id: 'template-123' },
        timestamp: expect.any(Date),
      });

      expect(repository.save).toHaveBeenCalledWith(mockUserMetric);
      expect(eventEmitter.emit).toHaveBeenCalledWith('metric.recorded', {
        userId: 'user-123',
        type: MetricType.USAGE,
        metric: mockUserMetric,
      });
    });

    it('should handle errors when recording usage metric', async () => {
      const usageMetric = {
        category: 'image_generation',
        action: 'generate_image',
        value: 1,
      };

      repository.create.mockReturnValue(mockUserMetric as any);
      repository.save.mockRejectedValue(new Error('Database error'));

      await expect(service.recordUsageMetric('user-123', usageMetric)).rejects.toThrow(
        'Database error'
      );

      expect(eventEmitter.emit).not.toHaveBeenCalled();
    });
  });

  describe('recordPerformanceMetric', () => {
    it('should record a performance metric successfully', async () => {
      const performanceMetric = {
        category: 'api_response',
        operation: 'image_generation',
        duration: 1500,
        status: 'success',
        endpoint: '/api/v1/generate',
        metadata: { user_agent: 'Mozilla/5.0' },
      };

      const expectedMetric = {
        ...mockUserMetric,
        type: MetricType.PERFORMANCE,
        category: 'api_response',
        action: 'image_generation',
        value: 1500,
        metadata: {
          user_agent: 'Mozilla/5.0',
          status: 'success',
          endpoint: '/api/v1/generate',
        },
      };

      repository.create.mockReturnValue(expectedMetric as any);
      repository.save.mockResolvedValue(expectedMetric as any);

      await service.recordPerformanceMetric('user-123', performanceMetric);

      expect(repository.create).toHaveBeenCalledWith({
        userId: 'user-123',
        type: MetricType.PERFORMANCE,
        category: 'api_response',
        action: 'image_generation',
        value: 1500,
        metadata: {
          user_agent: 'Mozilla/5.0',
          status: 'success',
          endpoint: '/api/v1/generate',
        },
        timestamp: expect.any(Date),
      });

      expect(repository.save).toHaveBeenCalledWith(expectedMetric);
      expect(eventEmitter.emit).toHaveBeenCalledWith('metric.recorded', {
        userId: 'user-123',
        type: MetricType.PERFORMANCE,
        metric: expectedMetric,
      });
    });
  });

  describe('recordActivityMetric', () => {
    it('should record an activity metric successfully', async () => {
      const activityMetric = {
        category: 'user_session',
        activity: 'page_view',
        duration: 300,
        sessionId: 'sess_12345',
        userAgent: 'Mozilla/5.0',
        ipAddress: '192.168.1.1',
        metadata: { page: '/dashboard' },
      };

      const expectedMetric = {
        ...mockUserMetric,
        type: MetricType.USER_ACTIVITY,
        category: 'user_session',
        action: 'page_view',
        value: 300,
        metadata: {
          page: '/dashboard',
          sessionId: 'sess_12345',
          userAgent: 'Mozilla/5.0',
          ipAddress: '192.168.1.1',
        },
      };

      repository.create.mockReturnValue(expectedMetric as any);
      repository.save.mockResolvedValue(expectedMetric as any);

      await service.recordActivityMetric('user-123', activityMetric);

      expect(repository.create).toHaveBeenCalledWith({
        userId: 'user-123',
        type: MetricType.USER_ACTIVITY,
        category: 'user_session',
        action: 'page_view',
        value: 300,
        metadata: {
          page: '/dashboard',
          sessionId: 'sess_12345',
          userAgent: 'Mozilla/5.0',
          ipAddress: '192.168.1.1',
        },
        timestamp: expect.any(Date),
      });

      expect(repository.save).toHaveBeenCalledWith(expectedMetric);
    });
  });

  describe('recordSystemMetric', () => {
    it('should record a system metric successfully', async () => {
      const systemMetric = {
        category: 'system_performance',
        component: 'cpu_usage',
        value: 75.5,
        unit: 'percentage',
        threshold: 80,
        metadata: { server: 'web-01' },
      };

      const expectedMetric = {
        ...mockUserMetric,
        userId: null,
        type: MetricType.SYSTEM,
        category: 'system_performance',
        action: 'cpu_usage',
        value: 75.5,
        metadata: {
          server: 'web-01',
          unit: 'percentage',
          threshold: 80,
        },
      };

      repository.create.mockReturnValue(expectedMetric as any);
      repository.save.mockResolvedValue(expectedMetric as any);

      await service.recordSystemMetric(systemMetric);

      expect(repository.create).toHaveBeenCalledWith({
        userId: null,
        type: MetricType.SYSTEM,
        category: 'system_performance',
        action: 'cpu_usage',
        value: 75.5,
        metadata: {
          server: 'web-01',
          unit: 'percentage',
          threshold: 80,
        },
        timestamp: expect.any(Date),
      });

      expect(eventEmitter.emit).toHaveBeenCalledWith('metric.recorded', {
        userId: null,
        type: MetricType.SYSTEM,
        metric: expectedMetric,
      });
    });
  });

  describe('queryMetrics', () => {
    it('should query metrics with basic options', async () => {
      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-01-31');
      const options = { startDate, endDate };

      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        offset: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([mockUserMetric]),
      };

      repository.createQueryBuilder.mockReturnValue(mockQueryBuilder as any);

      const result = await service.queryMetrics(options);

      expect(repository.createQueryBuilder).toHaveBeenCalledWith('metric');
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('metric.timestamp >= :startDate', {
        startDate,
      });
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('metric.timestamp <= :endDate', {
        endDate,
      });
      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith('metric.timestamp', 'DESC');
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: mockUserMetric.id,
        userId: mockUserMetric.userId,
        type: mockUserMetric.type,
        category: mockUserMetric.category,
        action: mockUserMetric.action,
        value: mockUserMetric.value,
        metadata: mockUserMetric.metadata,
        timestamp: mockUserMetric.timestamp,
      });
    });

    it('should query metrics with filters', async () => {
      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-01-31');
      const options = {
        startDate,
        endDate,
        filters: {
          userId: 'user-123',
          types: [MetricType.USAGE],
          categories: ['image_generation'],
          actions: ['generate_image'],
        },
      };

      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([mockUserMetric]),
      };

      repository.createQueryBuilder.mockReturnValue(mockQueryBuilder as any);

      await service.queryMetrics(options);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('metric.userId = :userId', {
        userId: 'user-123',
      });
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('metric.type IN (:...types)', {
        types: [MetricType.USAGE],
      });
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'metric.category IN (:...categories)',
        { categories: ['image_generation'] }
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('metric.action IN (:...actions)', {
        actions: ['generate_image'],
      });
    });

    it('should handle query errors', async () => {
      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-01-31');
      const options = { startDate, endDate };

      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockRejectedValue(new Error('Query failed')),
      };

      repository.createQueryBuilder.mockReturnValue(mockQueryBuilder as any);

      await expect(service.queryMetrics(options)).rejects.toThrow('Query failed');
    });
  });

  describe('getUserMetricsSummary', () => {
    it('should get user metrics summary', async () => {
      const userId = 'user-123';
      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-01-31');

      const mockUsageQueryBuilder = {
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        getRawMany: jest
          .fn()
          .mockResolvedValue([{ category: 'image_generation', count: '10', total: '10' }]),
      };

      const mockActivityQueryBuilder = {
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getRawOne: jest.fn().mockResolvedValue({
          activeDays: '5',
          totalActivities: '25',
          averageSessionDuration: '300',
        }),
      };

      repository.createQueryBuilder
        .mockReturnValueOnce(mockUsageQueryBuilder as any)
        .mockReturnValueOnce(mockActivityQueryBuilder as any);

      const result = await service.getUserMetricsSummary(userId, startDate, endDate);

      expect(result).toEqual({
        userId,
        period: { startDate, endDate },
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
      });
    });
  });

  describe('cleanupOldMetrics', () => {
    it('should cleanup old metrics successfully', async () => {
      const retentionDays = 90;
      const mockDeleteQueryBuilder = {
        delete: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue({ affected: 100 }),
      };

      repository.createQueryBuilder.mockReturnValue(mockDeleteQueryBuilder as any);

      const result = await service.cleanupOldMetrics(retentionDays);

      expect(mockDeleteQueryBuilder.delete).toHaveBeenCalled();
      expect(mockDeleteQueryBuilder.where).toHaveBeenCalledWith(
        'timestamp < :cutoffDate',
        expect.objectContaining({ cutoffDate: expect.any(Date) })
      );
      expect(result).toBe(100);
    });

    it('should handle cleanup errors', async () => {
      const retentionDays = 90;
      const mockDeleteQueryBuilder = {
        delete: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        execute: jest.fn().mockRejectedValue(new Error('Cleanup failed')),
      };

      repository.createQueryBuilder.mockReturnValue(mockDeleteQueryBuilder as any);

      await expect(service.cleanupOldMetrics(retentionDays)).rejects.toThrow('Cleanup failed');
    });
  });
});
