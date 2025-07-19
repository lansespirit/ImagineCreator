# Testing Best Practices for ImagineCreator Platform

## Overview

This document outlines comprehensive testing practices for the ImagineCreator
NestJS/Next.js monorepo, including lessons learned from production debugging and
critical issue resolution.

## 🚨 Critical Jest Mock Isolation Patterns

### Mandatory Mock Cleanup (CRITICAL)

**Based on resolved production bugs - these patterns prevent test failures:**

```typescript
describe('ServiceName', () => {
  let service: ServiceName;
  let mockDependency: jest.Mocked<DependencyType>;

  beforeEach(async () => {
    // Create fresh mocks for each test
    mockDependency = {
      method: jest.fn().mockResolvedValue(defaultValue),
      // ... other methods
    };

    const module = await Test.createTestingModule({
      providers: [
        ServiceName,
        { provide: DependencyType, useValue: mockDependency },
      ],
    }).compile();

    service = module.get<ServiceName>(ServiceName);
  });

  afterEach(() => {
    // CRITICAL: Use both cleanup methods
    jest.clearAllMocks(); // Clears call history
    jest.resetAllMocks(); // Resets implementations
  });
});
```

### Module-Level Mocking for External Dependencies

```typescript
// At the top of test file - BEFORE imports
jest.mock('rate-limiter-flexible', () => ({
  RateLimiterMemory: jest.fn().mockImplementation(() => ({
    consume: jest.fn().mockResolvedValue(undefined),
    points: 100,
  })),
}));

import { RateLimiterMemory } from 'rate-limiter-flexible';
```

### Anti-Patterns That Cause Test Failures

```typescript
// ❌ NEVER: Shared mock state across tests
const globalMock = jest.fn();

// ❌ NEVER: Persistent rejection behavior
mockService.method.mockRejectedValue(error); // Affects all subsequent tests

// ❌ NEVER: Complex private property mocking
(service as any).privateProperty = mockValue; // Brittle and unreliable

// ❌ NEVER: Insufficient cleanup
afterEach(() => {
  jest.clearAllMocks(); // Missing jest.resetAllMocks()
});
```

## 🎯 Metrics System Testing Best Practices

### Event-Driven Service Testing

**Testing services that emit events for real-time updates:**

```typescript
import { EventEmitter2 } from '@nestjs/event-emitter';

describe('MetricsService', () => {
  let service: MetricsService;
  let eventEmitter: jest.Mocked<EventEmitter2>;
  let repository: jest.Mocked<Repository<UserMetric>>;

  beforeEach(async () => {
    // Create fresh mocks for each test
    eventEmitter = {
      emit: jest.fn(),
    };

    repository = {
      create: jest.fn(),
      save: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    const module = await Test.createTestingModule({
      providers: [
        MetricsService,
        { provide: EventEmitter2, useValue: eventEmitter },
        { provide: getRepositoryToken(UserMetric), useValue: repository },
      ],
    }).compile();

    service = module.get<MetricsService>(MetricsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  it('should emit event after recording metric', async () => {
    const metric = { category: 'test', action: 'test_action', value: 1 };
    repository.create.mockReturnValue(mockMetric as any);
    repository.save.mockResolvedValue(mockMetric as any);

    await service.recordUsageMetric('user-123', metric);

    expect(eventEmitter.emit).toHaveBeenCalledWith('metric.recorded', {
      userId: 'user-123',
      type: MetricType.USAGE,
      metric: mockMetric,
    });
  });
});
```

### WebSocket Gateway Testing

**Testing real-time metric updates via WebSocket:**

```typescript
import { Test } from '@nestjs/testing';
import { MetricsGateway } from '../metrics.gateway';
import { Server } from 'socket.io';

describe('MetricsGateway', () => {
  let gateway: MetricsGateway;
  let mockServer: jest.Mocked<Server>;
  let mockSocket: jest.Mocked<Socket>;

  beforeEach(async () => {
    mockServer = {
      emit: jest.fn(),
      to: jest.fn().mockReturnThis(),
    } as any;

    mockSocket = {
      id: 'socket-123',
      userId: 'user-123',
      emit: jest.fn(),
      join: jest.fn(),
      leave: jest.fn(),
      data: { userId: 'user-123' },
    } as any;

    const module = await Test.createTestingModule({
      providers: [MetricsGateway],
    }).compile();

    gateway = module.get<MetricsGateway>(MetricsGateway);
    gateway.server = mockServer;
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  it('should handle metric subscription', async () => {
    const subscriptionData = {
      types: ['USAGE', 'PERFORMANCE'],
      categories: ['image_generation'],
    };

    await gateway.handleSubscribeMetrics(mockSocket, subscriptionData);

    expect(mockSocket.join).toHaveBeenCalledWith('metrics-updates');
    expect(mockSocket.emit).toHaveBeenCalledWith(
      'subscription_updated',
      subscriptionData
    );
  });
});
```

### Database Query Testing with TypeORM

**Testing complex metrics queries and aggregations:**

```typescript
describe('MetricsService - Database Operations', () => {
  let service: MetricsService;
  let mockQueryBuilder: jest.Mocked<SelectQueryBuilder<UserMetric>>;

  beforeEach(async () => {
    mockQueryBuilder = {
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      groupBy: jest.fn().mockReturnThis(),
      addGroupBy: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      offset: jest.fn().mockReturnThis(),
      getMany: jest.fn(),
      getRawMany: jest.fn(),
      select: jest.fn().mockReturnThis(),
    } as any;

    const mockRepository = {
      createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
    };

    const module = await Test.createTestingModule({
      providers: [
        MetricsService,
        { provide: getRepositoryToken(UserMetric), useValue: mockRepository },
        { provide: EventEmitter2, useValue: { emit: jest.fn() } },
      ],
    }).compile();

    service = module.get<MetricsService>(MetricsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  it('should apply correct filters for aggregated metrics', async () => {
    const startDate = new Date('2024-01-01');
    const endDate = new Date('2024-01-31');
    const filters = {
      userId: 'user-123',
      types: [MetricType.USAGE],
      categories: ['image_generation'],
    };

    mockQueryBuilder.getRawMany.mockResolvedValue([
      {
        period: '2024-01-15T00:00:00Z',
        type: 'USAGE',
        category: 'image_generation',
        count: '25',
        average: '1.2',
        total: '30',
        minimum: '1',
        maximum: '3',
      },
    ]);

    await service.getAggregatedMetrics(
      AggregationPeriod.DAY,
      startDate,
      endDate,
      filters
    );

    expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
      'metric.userId = :userId',
      { userId: 'user-123' }
    );
    expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
      'metric.type IN (:...types)',
      { types: [MetricType.USAGE] }
    );
    expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
      'metric.category IN (:...categories)',
      { categories: ['image_generation'] }
    );
  });
});
```

### Export Functionality Testing

**Testing file downloads and different export formats:**

```typescript
import { Response } from 'express';

describe('MetricsController - Export', () => {
  let controller: MetricsController;
  let service: jest.Mocked<MetricsService>;
  let mockResponse: jest.Mocked<Response>;

  beforeEach(async () => {
    service = {
      queryMetrics: jest.fn(),
    } as any;

    mockResponse = {
      set: jest.fn(),
      send: jest.fn(),
      type: jest.fn(),
    } as any;

    const module = await Test.createTestingModule({
      controllers: [MetricsController],
      providers: [{ provide: MetricsService, useValue: service }],
    }).compile();

    controller = module.get<MetricsController>(MetricsController);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  it('should export metrics as CSV with correct headers', async () => {
    const mockMetrics = [
      {
        id: '123',
        type: 'USAGE',
        category: 'image_generation',
        action: 'generate_image',
        value: 1,
        timestamp: new Date('2024-01-15T10:30:00Z'),
      },
    ];

    service.queryMetrics.mockResolvedValue(mockMetrics as any);

    const exportOptions = {
      format: 'csv' as const,
      startDate: '2024-01-01T00:00:00Z',
      endDate: '2024-01-31T23:59:59Z',
    };

    await controller.exportMetrics(exportOptions, mockResponse);

    expect(mockResponse.set).toHaveBeenCalledWith(
      'Content-Type',
      'text/csv; charset=utf-8'
    );
    expect(mockResponse.set).toHaveBeenCalledWith(
      'Content-Disposition',
      expect.stringContaining('attachment; filename="metrics-export-')
    );
    expect(mockResponse.send).toHaveBeenCalledWith(
      expect.stringContaining('id,type,category,action,value,timestamp')
    );
  });

  it('should export metrics as Excel with proper formatting', async () => {
    const mockMetrics = [
      {
        id: '123',
        type: 'USAGE',
        category: 'image_generation',
        action: 'generate_image',
        value: 1,
        timestamp: new Date('2024-01-15T10:30:00Z'),
      },
    ];

    service.queryMetrics.mockResolvedValue(mockMetrics as any);

    const exportOptions = {
      format: 'xlsx' as const,
      startDate: '2024-01-01T00:00:00Z',
      endDate: '2024-01-31T23:59:59Z',
    };

    await controller.exportMetrics(exportOptions, mockResponse);

    expect(mockResponse.set).toHaveBeenCalledWith(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    expect(mockResponse.send).toHaveBeenCalledWith(expect.any(Buffer));
  });
});
```

### Frontend Metrics Component Testing

**Testing React components with real-time updates:**

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import { MetricsDashboard } from '../MetricsDashboard';
import { useMetricsSocket } from '../hooks/useMetricsSocket';

// Mock the WebSocket hook
jest.mock('../hooks/useMetricsSocket');
const mockUseMetricsSocket = useMetricsSocket as jest.MockedFunction<typeof useMetricsSocket>;

describe('MetricsDashboard', () => {
  beforeEach(() => {
    mockUseMetricsSocket.mockReturnValue({
      isConnected: true,
      metrics: [],
      liveStats: null,
      subscribeToMetrics: jest.fn(),
      unsubscribeFromMetrics: jest.fn(),
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  it('should display real-time metrics when connected', async () => {
    const mockMetrics = [
      {
        id: '1',
        type: 'USAGE',
        category: 'image_generation',
        action: 'generate_image',
        value: 1,
        timestamp: new Date().toISOString(),
      },
    ];

    mockUseMetricsSocket.mockReturnValue({
      isConnected: true,
      metrics: mockMetrics,
      liveStats: { totalMetrics: 1, recentActivity: 1 },
      subscribeToMetrics: jest.fn(),
      unsubscribeFromMetrics: jest.fn(),
    });

    render(<MetricsDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Connected')).toBeInTheDocument();
      expect(screen.getByText('Total Metrics: 1')).toBeInTheDocument();
      expect(screen.getByText('image_generation')).toBeInTheDocument();
    });
  });

  it('should handle connection errors gracefully', async () => {
    mockUseMetricsSocket.mockReturnValue({
      isConnected: false,
      metrics: [],
      liveStats: null,
      subscribeToMetrics: jest.fn(),
      unsubscribeFromMetrics: jest.fn(),
    });

    render(<MetricsDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Disconnected')).toBeInTheDocument();
      expect(screen.getByText('Reconnecting...')).toBeInTheDocument();
    });
  });
});
```

### Integration Testing with Test Database

**Testing metrics functionality with real database operations:**

```typescript
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { MetricsService } from '../metrics.service';
import { UserMetric } from '../entities/user-metric.entity';

describe('MetricsService - Integration', () => {
  let service: MetricsService;
  let dataSource: DataSource;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [UserMetric],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([UserMetric]),
      ],
      providers: [MetricsService, EventEmitter2],
    }).compile();

    service = module.get<MetricsService>(MetricsService);
    dataSource = module.get<DataSource>(DataSource);
  });

  afterAll(async () => {
    await dataSource.destroy();
  });

  afterEach(async () => {
    // Clean up test data
    await dataSource.getRepository(UserMetric).clear();
  });

  it('should record and query metrics correctly', async () => {
    const userId = 'test-user-123';
    const metric = {
      category: 'image_generation',
      action: 'generate_image',
      value: 1,
      metadata: { template_id: 'template-123' },
    };

    await service.recordUsageMetric(userId, metric);

    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);

    const queryResult = await service.queryMetrics({
      startDate,
      endDate,
      filters: { userId },
    });

    expect(queryResult).toHaveLength(1);
    expect(queryResult[0]).toMatchObject({
      userId,
      type: MetricType.USAGE,
      category: 'image_generation',
      action: 'generate_image',
      value: 1,
    });
  });
});
```

### Performance Testing for Metrics

**Testing high-volume metrics ingestion:**

```typescript
describe('MetricsService - Performance', () => {
  let service: MetricsService;
  let repository: jest.Mocked<Repository<UserMetric>>;

  beforeEach(async () => {
    repository = {
      create: jest.fn(),
      save: jest.fn(),
      createQueryBuilder: jest.fn(),
    } as any;

    const module = await Test.createTestingModule({
      providers: [
        MetricsService,
        { provide: getRepositoryToken(UserMetric), useValue: repository },
        { provide: EventEmitter2, useValue: { emit: jest.fn() } },
      ],
    }).compile();

    service = module.get<MetricsService>(MetricsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  it('should handle high-volume metric recording efficiently', async () => {
    const startTime = Date.now();
    const promises = [];

    repository.create.mockReturnValue({} as any);
    repository.save.mockResolvedValue({} as any);

    // Simulate recording 1000 metrics
    for (let i = 0; i < 1000; i++) {
      promises.push(
        service.recordUsageMetric(`user-${i}`, {
          category: 'performance_test',
          action: 'bulk_record',
          value: 1,
        })
      );
    }

    await Promise.all(promises);

    const endTime = Date.now();
    const duration = endTime - startTime;

    // Should complete within reasonable time (adjust threshold as needed)
    expect(duration).toBeLessThan(5000); // 5 seconds
    expect(repository.save).toHaveBeenCalledTimes(1000);
  });
});
```

### Testing Best Practices Summary

1. **Always use fresh mocks** for each test to prevent state leakage
2. **Test both success and failure scenarios** for all metric operations
3. **Mock external dependencies** (EventEmitter, WebSocket connections, file
   system)
4. **Use integration tests** for complex database operations
5. **Test real-time functionality** with proper WebSocket mocking
6. **Validate export formats** by checking headers and content structure
7. **Include performance tests** for high-volume operations
8. **Test error handling** and edge cases thoroughly

## Primary Objectives

Comprehensive testing strategy for the ImagineCreator platform:

1. **Maintain 100% test suite reliability** with proper mock isolation
2. **Comprehensively evaluate test code quality and coverage**
3. **Execute tests and systematically fix all discovered bugs**
4. **Prevent test failures through proven patterns and practices**

## Phase 1: Test Code Analysis and Enhancement

### Test Coverage Assessment

- **Analyze existing test files** in both backend and frontend directories
- **Identify missing test cases** for:
  - Unit tests (components, services, utilities)
  - Integration tests (API endpoints, database operations)
  - End-to-end tests (user workflows)
- **Evaluate test quality** by checking:
  - Test descriptions are clear and meaningful
  - Proper mocking of dependencies
  - Edge cases and error scenarios coverage
  - Performance and security testing gaps

### Test Enhancement Requirements

- **Write comprehensive test cases** for any missing functionality
- **Follow testing best practices**:
  - Use descriptive test names following Given-When-Then pattern
  - Implement proper setup/teardown procedures
  - Mock external dependencies appropriately
  - Test both success and failure scenarios
- **Backend testing requirements**:
  - Unit tests for services, controllers, and utilities
  - Integration tests for database operations
  - API endpoint testing with various HTTP methods
  - Authentication and authorization testing
  - Validation and error handling tests
- **Frontend testing requirements**:
  - Component rendering tests
  - User interaction testing
  - API integration tests
  - Form validation tests
  - Routing and navigation tests

## Phase 2: Test Execution and Bug Resolution

### Systematic Testing Approach

1. **Run all existing tests** and document failures
2. **Execute tests in this order**:
   - Backend unit tests
   - Backend integration tests
   - Frontend unit tests
   - Frontend integration tests
   - End-to-end tests
3. **For each failing test**:
   - Identify root cause of failure
   - Determine if it's a test issue or application bug
   - Provide detailed analysis of the problem

### Bug Fixing Protocol

- **Analyze each bug systematically**:
  - Reproduce the issue consistently
  - Identify the exact location of the problem
  - Understand the intended behavior
  - Consider impact on other parts of the application
- **Apply fixes following these principles**:
  - Minimal, targeted changes
  - Maintain backward compatibility
  - Follow existing code patterns and conventions
  - Add comments explaining complex fixes
- **Validate fixes thoroughly**:
  - Ensure the specific test passes
  - Run related tests to check for regressions
  - Test manually if necessary for complex scenarios

## Technical Requirements

### Backend (NestJS) Focus Areas

- **Database operations**: Connection handling, query optimization, transaction
  management
- **API endpoints**: Request/response validation, error handling, status codes
- **Authentication**: JWT handling, session management, permission checks
- **Services and dependencies**: Dependency injection, service interactions
- **Configuration**: Environment variables, application settings

### Frontend (Next.js) Focus Areas

- **Component functionality**: Props handling, state management, lifecycle
  methods
- **API integration**: HTTP requests, error handling, loading states
- **Routing**: Navigation, dynamic routes, middleware
- **Forms**: Validation, submission, error display
- **Performance**: Bundle optimization, lazy loading, caching

## Output Format Requirements

### For Each Issue Found:

```
## Issue #[NUMBER]: [Brief Description]
**Location**: [File path and line number]
**Type**: [Bug/Test Gap/Performance/Security]
**Severity**: [Critical/High/Medium/Low]
**Description**: [Detailed explanation of the issue]
**Root Cause**: [Technical analysis of why this occurred]
**Solution**: [Specific fix applied]
**Test Added/Modified**: [Description of test changes]
**Validation**: [How the fix was verified]
```

### Summary Report:

- Total issues found and resolved
- Test coverage improvements made
- Performance optimizations applied
- Security vulnerabilities addressed
- Recommendations for future development

## Quality Assurance Standards

- **All tests must pass** after fixes are applied
- **Code coverage** should be maintained or improved
- **Performance benchmarks** should not degrade
- **Security standards** must be upheld throughout
- **Documentation** should be updated where necessary

## Communication Guidelines

- Provide clear, actionable feedback
- Explain technical decisions and trade-offs
- Suggest best practices for future development
- Highlight any potential risks or limitations of fixes applied
- Offer recommendations for continuous improvement

Execute this analysis methodically, ensuring no issues are overlooked and all
fixes are thoroughly tested and validated.
