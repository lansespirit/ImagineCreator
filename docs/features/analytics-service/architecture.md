# Analytics Service - Architecture

## System Architecture Overview

The Analytics Service implements a modern data analytics platform designed to provide real-time insights, comprehensive reporting, and business intelligence for the ImagineCreator ecosystem. The service follows a lambda architecture pattern, combining real-time streaming analytics with batch processing capabilities to deliver both immediate insights and deep historical analysis.

## Core Architecture Pattern

### 1. Lambda Architecture Overview

```typescript
┌─────────────────────────────────────────────────────────────────┐
│                    Data Sources Layer                          │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  Microservices  │  │  External APIs  │  │  User Events    │ │
│  │   (Internal)    │  │   (AI Models)   │  │   (Frontend)    │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Data Ingestion Layer                          │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │        Apache Kafka Event Streaming Platform               │ │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │ │
│  │  │ Metrics     │ │ Events      │ │ Logs        │           │ │
│  │  │ Topic       │ │ Topic       │ │ Topic       │           │ │
│  │  └─────────────┘ └─────────────┘ └─────────────┘           │ │
│  └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              Real-Time Processing (Speed Layer)                │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │                   Apache Flink Cluster                     │ │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │ │
│  │  │ Stream      │ │ CEP         │ │ Window      │           │ │
│  │  │ Analytics   │ │ Anomaly     │ │ Aggregation │           │ │
│  │  └─────────────┘ └─────────────┘ └─────────────┘           │ │
│  └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Storage Layer                                │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   ClickHouse    │  │     Redis       │  │       S3        │ │
│  │  (Analytics)    │  │   (Cache)       │  │   (Archive)     │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│          Analytics Service API Layer (Port 8095)               │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  Query Engine   │  │  Dashboard API  │  │  Report API     │ │
│  │   (GraphQL)     │  │   (REST)        │  │   (REST)        │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              Visualization and Dashboard Layer                 │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Real-time     │  │   Executive     │  │   Custom User   │ │
│  │   Monitoring    │  │   Dashboards    │  │   Dashboards    │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Data Flow Architecture

```typescript
// Complete analytics data flow pipeline
┌─────────────────────────────────────────────────────────────────┐
│                     Analytics Data Pipeline                    │
│                                                                 │
│  Data Sources                                                  │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     1. Event Collection                    │
│  │  Event          │ ──► ● Prometheus metrics scraping         │
│  │  Collectors     │     ● Custom event ingestion              │
│  └─────────────────┘     ● Log aggregation and parsing        │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     2. Data Validation & Enrichment       │
│  │  Data           │ ──► ● Schema validation                    │
│  │  Preprocessors  │     ● Data enrichment and tagging         │
│  └─────────────────┘     ● Data quality checks                │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     3. Stream Processing                   │
│  │  Real-time      │ ──► ● Window-based aggregations            │
│  │  Analytics      │     ● Pattern detection and CEP           │
│  └─────────────────┘     ● Real-time alerting                 │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     4. Data Storage & Indexing            │
│  │  Multi-tier     │ ──► ● Hot data in ClickHouse              │
│  │  Storage        │     ● Warm data in object storage         │
│  └─────────────────┘     ● Cold data in archival storage      │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     5. Query Processing & Caching         │
│  │  Query Engine   │ ──► ● SQL query optimization              │
│  │  & Cache        │     ● Result set caching                  │
│  └─────────────────┘     ● Query result materialization       │
│       │                                                         │
│       ▼                                                         │
│   Analytics API Response                                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Core Components Architecture

### 1. Data Ingestion Controller

```typescript
@Controller('/api/v1/analytics/ingest')
export class DataIngestionController {
  constructor(
    private readonly eventProcessor: EventProcessor,
    private readonly schemaRegistry: SchemaRegistry,
    private readonly metricsCollector: MetricsCollector,
    private readonly rateLimiter: RateLimiter
  ) {}

  @Post('/events')
  @UseGuards(ApiKeyGuard)
  async ingestEvents(
    @Body() events: AnalyticsEvent[],
    @Headers('x-service-id') serviceId: string
  ): Promise<IngestionResponse> {
    const startTime = Date.now();
    
    try {
      // 1. Rate limiting and quota validation
      await this.rateLimiter.checkLimit(serviceId, events.length);
      
      // 2. Schema validation
      const validationResults = await Promise.all(
        events.map(event => this.schemaRegistry.validateEvent(event))
      );
      
      const validEvents = events.filter((_, index) => 
        validationResults[index].valid
      );
      
      // 3. Event enrichment
      const enrichedEvents = await this.eventProcessor.enrichEvents(
        validEvents,
        { serviceId, timestamp: new Date() }
      );
      
      // 4. Async processing via Kafka
      const publishResults = await this.eventProcessor.publishToKafka(
        enrichedEvents
      );
      
      // 5. Record ingestion metrics
      this.metricsCollector.recordEventIngestion({
        serviceId,
        eventCount: validEvents.length,
        invalidCount: events.length - validEvents.length,
        processingTime: Date.now() - startTime
      });
      
      return {
        accepted: validEvents.length,
        rejected: events.length - validEvents.length,
        errors: validationResults
          .filter(r => !r.valid)
          .map(r => r.error)
      };
      
    } catch (error) {
      this.metricsCollector.recordIngestionError(error);
      throw new AnalyticsException(`Event ingestion failed: ${error.message}`);
    }
  }

  @Post('/metrics')
  @UseGuards(PrometheusGuard)
  async ingestMetrics(
    @Body() metrics: PrometheusMetric[],
    @Headers('x-service-id') serviceId: string
  ): Promise<void> {
    // Process Prometheus-format metrics
    const processedMetrics = await this.eventProcessor.processPrometheusMetrics(
      metrics,
      serviceId
    );
    
    await this.eventProcessor.publishToKafka(processedMetrics, 'metrics');
  }

  @Post('/traces')
  @UseGuards(OpenTelemetryGuard) 
  async ingestTraces(
    @Body() traces: OpenTelemetryTrace[],
    @Headers('x-service-id') serviceId: string
  ): Promise<void> {
    // Process OpenTelemetry traces
    const processedTraces = await this.eventProcessor.processTraces(
      traces,
      serviceId
    );
    
    await this.eventProcessor.publishToKafka(processedTraces, 'traces');
  }
}

@Injectable()
export class EventProcessor {
  constructor(
    private readonly kafkaProducer: KafkaProducer,
    private readonly schemaRegistry: SchemaRegistry,
    private readonly enrichmentService: EnrichmentService
  ) {}

  async enrichEvents(
    events: AnalyticsEvent[],
    context: EventContext
  ): Promise<EnrichedEvent[]> {
    return Promise.all(
      events.map(async (event) => {
        // 1. Add standard metadata
        const enrichedEvent: EnrichedEvent = {
          ...event,
          metadata: {
            ...event.metadata,
            ingestionTime: context.timestamp,
            serviceId: context.serviceId,
            eventId: this.generateEventId(),
            schemaVersion: await this.schemaRegistry.getLatestVersion(event.type)
          }
        };

        // 2. Geographic enrichment for user events
        if (event.type === 'user_action' && event.data.ip) {
          enrichedEvent.location = await this.enrichmentService.getLocationByIP(
            event.data.ip
          );
        }

        // 3. User segment enrichment
        if (event.data.userId) {
          enrichedEvent.userSegment = await this.enrichmentService.getUserSegment(
            event.data.userId
          );
        }

        // 4. Cost attribution for generation events
        if (event.type === 'generation_completed') {
          enrichedEvent.cost = await this.enrichmentService.calculateEventCost(
            event
          );
        }

        return enrichedEvent;
      })
    );
  }

  async publishToKafka(
    events: EnrichedEvent[],
    topic: string = 'analytics-events'
  ): Promise<PublishResult[]> {
    // Partition events by type for optimal processing
    const partitionedEvents = this.partitionEventsByType(events);
    
    const publishPromises = partitionedEvents.map(async (partition) => {
      return this.kafkaProducer.send({
        topic,
        messages: partition.events.map(event => ({
          key: event.metadata.eventId,
          value: JSON.stringify(event),
          partition: partition.partitionKey,
          timestamp: event.metadata.ingestionTime.getTime(),
          headers: {
            'schema-version': event.metadata.schemaVersion,
            'event-type': event.type,
            'service-id': event.metadata.serviceId
          }
        }))
      });
    });

    return Promise.all(publishPromises);
  }

  private partitionEventsByType(events: EnrichedEvent[]): EventPartition[] {
    const partitions = new Map<string, EnrichedEvent[]>();
    
    events.forEach(event => {
      const partitionKey = `${event.type}-${event.metadata.serviceId}`;
      if (!partitions.has(partitionKey)) {
        partitions.set(partitionKey, []);
      }
      partitions.get(partitionKey)!.push(event);
    });

    return Array.from(partitions.entries()).map(([partitionKey, events]) => ({
      partitionKey,
      events
    }));
  }
}
```

### 2. Real-Time Processing Engine

```typescript
@Injectable()
export class StreamProcessingEngine {
  private flinkEnvironment: StreamExecutionEnvironment;
  private alertingService: AlertingService;
  
  constructor(
    private readonly alertingService: AlertingService,
    private readonly aggregationService: AggregationService,
    private readonly anomalyDetector: AnomalyDetector
  ) {
    this.initializeFlinkEnvironment();
  }

  async startStreamProcessing(): Promise<void> {
    // 1. Configure Kafka source
    const kafkaSource = KafkaSource.builder<AnalyticsEvent>()
      .setBootstrapServers(process.env.KAFKA_BROKERS)
      .setTopics('analytics-events', 'metrics', 'traces')
      .setGroupId('analytics-stream-processor')
      .setStartingOffsets(OffsetsInitializer.earliest())
      .setValueDeserializationSchema(new JsonDeserializationSchema())
      .build();

    // 2. Create data stream
    const eventStream = this.flinkEnvironment
      .fromSource(kafkaSource, WatermarkStrategy.noWatermarks(), 'kafka-source')
      .keyBy((event: AnalyticsEvent) => event.metadata.serviceId);

    // 3. Real-time aggregations
    await this.setupRealTimeAggregations(eventStream);
    
    // 4. Anomaly detection
    await this.setupAnomalyDetection(eventStream);
    
    // 5. Complex Event Processing
    await this.setupComplexEventProcessing(eventStream);

    // 6. Start processing
    await this.flinkEnvironment.execute('analytics-stream-processing');
  }

  private async setupRealTimeAggregations(
    eventStream: KeyedStream<AnalyticsEvent, string>
  ): Promise<void> {
    // 1. Sliding window aggregations (1 minute, 5 minutes, 1 hour)
    const windowedStream = eventStream
      .window(SlidingEventTimeWindows.of(Time.minutes(1), Time.seconds(10)))
      .aggregate(new EventAggregator())
      .name('sliding-window-aggregator');

    // 2. Session-based aggregations for user analytics
    const sessionStream = eventStream
      .filter(event => event.type === 'user_action')
      .keyBy(event => event.data.userId)
      .window(EventTimeSessionWindows.withGap(Time.minutes(30)))
      .aggregate(new SessionAggregator())
      .name('user-session-aggregator');

    // 3. Tumbling window for cost calculations
    const costStream = eventStream
      .filter(event => event.cost && event.cost > 0)
      .windowAll(TumblingEventTimeWindows.of(Time.hours(1)))
      .aggregate(new CostAggregator())
      .name('cost-aggregator');

    // 4. Sink aggregated results
    windowedStream
      .addSink(new ClickHouseSink<AggregatedMetrics>('aggregated_metrics'))
      .name('metrics-sink');

    sessionStream
      .addSink(new ClickHouseSink<UserSession>('user_sessions'))
      .name('sessions-sink');

    costStream
      .addSink(new ClickHouseSink<CostMetrics>('cost_metrics'))
      .name('cost-sink');
  }

  private async setupAnomalyDetection(
    eventStream: KeyedStream<AnalyticsEvent, string>
  ): Promise<void> {
    // 1. Error rate anomaly detection
    const errorRateStream = eventStream
      .filter(event => event.type === 'error' || event.data.status >= 400)
      .keyBy(event => event.metadata.serviceId)
      .window(SlidingEventTimeWindows.of(Time.minutes(5), Time.minutes(1)))
      .aggregate(new ErrorRateCalculator())
      .keyBy(metric => metric.serviceId)
      .flatMap(new AnomalyDetector())
      .name('error-rate-anomaly-detector');

    // 2. Response time anomaly detection
    const responseTimeStream = eventStream
      .filter(event => event.data.responseTime !== undefined)
      .keyBy(event => `${event.metadata.serviceId}-${event.data.endpoint}`)
      .window(SlidingEventTimeWindows.of(Time.minutes(10), Time.minutes(2)))
      .aggregate(new ResponseTimeAggregator())
      .flatMap(new ResponseTimeAnomalyDetector())
      .name('response-time-anomaly-detector');

    // 3. Usage pattern anomaly detection
    const usagePatternStream = eventStream
      .filter(event => event.type === 'generation_request')
      .keyBy(event => event.data.userId)
      .window(SlidingEventTimeWindows.of(Time.hours(1), Time.minutes(10)))
      .aggregate(new UsagePatternAggregator())
      .flatMap(new UsageAnomalyDetector())
      .name('usage-pattern-anomaly-detector');

    // 4. Sink anomaly alerts
    const alertSink = new AlertingSink();
    errorRateStream.addSink(alertSink).name('error-rate-alerts');
    responseTimeStream.addSink(alertSink).name('response-time-alerts');
    usagePatternStream.addSink(alertSink).name('usage-pattern-alerts');
  }

  private async setupComplexEventProcessing(
    eventStream: KeyedStream<AnalyticsEvent, string>
  ): Promise<void> {
    // 1. User journey pattern detection
    const userJourneyPattern = Pattern.begin<AnalyticsEvent>('start')
      .where(event => event.type === 'user_login')
      .next('generation')
      .where(event => event.type === 'generation_request')
      .within(Time.minutes(30))
      .next('completion')
      .where(event => event.type === 'generation_completed')
      .within(Time.minutes(10));

    const userJourneyStream = CEP
      .pattern(eventStream.keyBy(event => event.data.userId), userJourneyPattern)
      .select(new UserJourneySelector())
      .name('user-journey-cep');

    // 2. System health pattern detection
    const healthPattern = Pattern.begin<AnalyticsEvent>('warning')
      .where(event => event.type === 'system_warning')
      .next('errors')
      .where(event => event.type === 'error')
      .oneOrMore()
      .within(Time.minutes(5))
      .next('recovery')
      .where(event => event.type === 'system_healthy')
      .optional()
      .within(Time.minutes(15));

    const healthStream = CEP
      .pattern(eventStream.keyBy(event => event.metadata.serviceId), healthPattern)
      .select(new SystemHealthSelector())
      .name('system-health-cep');

    // 3. Fraud detection pattern
    const fraudPattern = Pattern.begin<AnalyticsEvent>('rapid_requests')
      .where(event => event.type === 'generation_request')
      .timesOrMore(10)
      .within(Time.minutes(1))
      .next('different_ips')
      .where(event => event.type === 'user_login')
      .where(new DifferentIPCondition())
      .within(Time.minutes(5));

    const fraudStream = CEP
      .pattern(eventStream.keyBy(event => event.data.userId), fraudPattern)
      .select(new FraudDetectionSelector())
      .name('fraud-detection-cep');

    // 4. Sink CEP results
    userJourneyStream
      .addSink(new ClickHouseSink<UserJourney>('user_journeys'))
      .name('journey-sink');
      
    healthStream
      .addSink(new AlertingSink())
      .name('health-alerts');
      
    fraudStream
      .addSink(new AlertingSink())
      .name('fraud-alerts');
  }
}

// Custom aggregators for different metrics
export class EventAggregator implements AggregateFunction<
  AnalyticsEvent, 
  EventAccumulator, 
  AggregatedMetrics
> {
  createAccumulator(): EventAccumulator {
    return {
      count: 0,
      errorCount: 0,
      totalResponseTime: 0,
      uniqueUsers: new Set(),
      totalCost: 0,
      eventsByType: new Map()
    };
  }

  add(event: AnalyticsEvent, accumulator: EventAccumulator): EventAccumulator {
    accumulator.count++;
    
    if (event.type === 'error' || (event.data.status && event.data.status >= 400)) {
      accumulator.errorCount++;
    }
    
    if (event.data.responseTime) {
      accumulator.totalResponseTime += event.data.responseTime;
    }
    
    if (event.data.userId) {
      accumulator.uniqueUsers.add(event.data.userId);
    }
    
    if (event.cost) {
      accumulator.totalCost += event.cost;
    }
    
    const currentCount = accumulator.eventsByType.get(event.type) || 0;
    accumulator.eventsByType.set(event.type, currentCount + 1);
    
    return accumulator;
  }

  getResult(accumulator: EventAccumulator): AggregatedMetrics {
    return {
      timestamp: new Date(),
      totalEvents: accumulator.count,
      errorRate: accumulator.errorCount / accumulator.count,
      avgResponseTime: accumulator.totalResponseTime / accumulator.count,
      uniqueUsers: accumulator.uniqueUsers.size,
      totalCost: accumulator.totalCost,
      eventBreakdown: Object.fromEntries(accumulator.eventsByType),
      throughput: accumulator.count / 60 // events per second over 1 minute window
    };
  }

  merge(acc1: EventAccumulator, acc2: EventAccumulator): EventAccumulator {
    return {
      count: acc1.count + acc2.count,
      errorCount: acc1.errorCount + acc2.errorCount,
      totalResponseTime: acc1.totalResponseTime + acc2.totalResponseTime,
      uniqueUsers: new Set([...acc1.uniqueUsers, ...acc2.uniqueUsers]),
      totalCost: acc1.totalCost + acc2.totalCost,
      eventsByType: this.mergeMaps(acc1.eventsByType, acc2.eventsByType)
    };
  }

  private mergeMaps(
    map1: Map<string, number>, 
    map2: Map<string, number>
  ): Map<string, number> {
    const merged = new Map(map1);
    for (const [key, value] of map2) {
      merged.set(key, (merged.get(key) || 0) + value);
    }
    return merged;
  }
}
```

### 3. Query Engine and API Layer

```typescript
@Resolver()
export class AnalyticsResolver {
  constructor(
    private readonly queryEngine: QueryEngine,
    private readonly cacheManager: CacheManager,
    private readonly authService: AuthService,
    private readonly rateLimiter: RateLimiter
  ) {}

  @Query(() => [MetricDataPoint])
  @UseGuards(JwtAuthGuard)
  async getMetrics(
    @Args() args: GetMetricsArgs,
    @Context('user') user: UserContext
  ): Promise<MetricDataPoint[]> {
    // 1. Authorization check
    await this.authService.checkAnalyticsPermissions(
      user,
      args.metrics,
      args.filters?.serviceId
    );

    // 2. Rate limiting
    await this.rateLimiter.checkQueryLimit(user.id);

    // 3. Build optimized query
    const query = this.queryEngine.buildMetricsQuery({
      metrics: args.metrics,
      filters: args.filters,
      timeRange: args.timeRange,
      groupBy: args.groupBy,
      aggregation: args.aggregation
    });

    // 4. Check cache
    const cacheKey = this.buildCacheKey(query, user);
    const cached = await this.cacheManager.get<MetricDataPoint[]>(cacheKey);
    
    if (cached) {
      return cached;
    }

    // 5. Execute query
    const results = await this.queryEngine.executeQuery<MetricDataPoint[]>(query);

    // 6. Cache results with appropriate TTL
    const ttl = this.calculateCacheTTL(args.timeRange);
    await this.cacheManager.set(cacheKey, results, ttl);

    return results;
  }

  @Query(() => DashboardData)
  @UseGuards(JwtAuthGuard)
  async getDashboard(
    @Args('dashboardId') dashboardId: string,
    @Args('timeRange', { nullable: true }) timeRange?: TimeRange,
    @Context('user') user: UserContext
  ): Promise<DashboardData> {
    // 1. Load dashboard configuration
    const dashboard = await this.queryEngine.getDashboardConfig(dashboardId);
    
    if (!dashboard) {
      throw new NotFoundException(`Dashboard ${dashboardId} not found`);
    }

    // 2. Check user permissions
    await this.authService.checkDashboardAccess(user, dashboard);

    // 3. Execute all widget queries in parallel
    const widgetPromises = dashboard.widgets.map(async (widget) => {
      const query = this.queryEngine.buildWidgetQuery(widget, timeRange);
      const cacheKey = this.buildWidgetCacheKey(widget, timeRange, user);
      
      // Check cache first
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) {
        return { ...widget, data: cached };
      }

      // Execute query
      const data = await this.queryEngine.executeQuery(query);
      
      // Cache results
      const ttl = this.calculateWidgetCacheTTL(widget.type, timeRange);
      await this.cacheManager.set(cacheKey, data, ttl);
      
      return { ...widget, data };
    });

    const widgets = await Promise.all(widgetPromises);

    return {
      dashboardId,
      title: dashboard.title,
      widgets,
      lastUpdated: new Date(),
      refreshInterval: dashboard.refreshInterval
    };
  }

  @Mutation(() => AlertRule)
  @UseGuards(JwtAuthGuard, AdminGuard)
  async createAlertRule(
    @Args('input') input: CreateAlertRuleInput,
    @Context('user') user: UserContext
  ): Promise<AlertRule> {
    // 1. Validate alert rule configuration
    const validationResult = await this.queryEngine.validateAlertRule(input);
    
    if (!validationResult.valid) {
      throw new BadRequestException(validationResult.errors);
    }

    // 2. Create alert rule
    const alertRule = await this.queryEngine.createAlertRule({
      ...input,
      createdBy: user.id,
      createdAt: new Date()
    });

    // 3. Register with alerting engine
    await this.queryEngine.registerAlertRule(alertRule);

    return alertRule;
  }

  @Subscription(() => RealTimeMetrics)
  @UseGuards(JwtAuthGuard)
  async subscribeToMetrics(
    @Args() args: SubscribeToMetricsArgs,
    @Context('user') user: UserContext
  ): AsyncIterator<RealTimeMetrics> {
    // 1. Check permissions
    await this.authService.checkAnalyticsPermissions(
      user,
      args.metrics,
      args.filters?.serviceId
    );

    // 2. Create subscription stream
    return this.queryEngine.createMetricsSubscription({
      userId: user.id,
      metrics: args.metrics,
      filters: args.filters,
      interval: args.interval || 5000 // 5 seconds default
    });
  }
}

@Injectable()
export class QueryEngine {
  constructor(
    private readonly clickHouseClient: ClickHouseClient,
    private readonly queryOptimizer: QueryOptimizer,
    private readonly subscriptionManager: SubscriptionManager
  ) {}

  buildMetricsQuery(request: MetricsQueryRequest): OptimizedQuery {
    const baseQuery = {
      select: this.buildSelectClause(request.metrics, request.aggregation),
      from: this.determineTableName(request.metrics),
      where: this.buildWhereClause(request.filters, request.timeRange),
      groupBy: this.buildGroupByClause(request.groupBy, request.timeRange),
      orderBy: 'timestamp DESC',
      limit: request.limit || 1000
    };

    // Apply query optimizations
    return this.queryOptimizer.optimize(baseQuery, {
      availableIndexes: this.getAvailableIndexes(baseQuery.from),
      statisticalInfo: this.getTableStatistics(baseQuery.from)
    });
  }

  async executeQuery<T>(query: OptimizedQuery): Promise<T> {
    const startTime = Date.now();
    
    try {
      // 1. Execute query with timeout
      const result = await this.clickHouseClient.query({
        query: query.sql,
        parameters: query.parameters,
        timeout: 30000 // 30 seconds
      });

      // 2. Transform results
      const transformed = await this.transformResults<T>(result.data, query.schema);

      // 3. Record query performance metrics
      this.recordQueryMetrics({
        query: query.sql,
        executionTime: Date.now() - startTime,
        rowCount: result.rows,
        success: true
      });

      return transformed;

    } catch (error) {
      // Record failure metrics
      this.recordQueryMetrics({
        query: query.sql,
        executionTime: Date.now() - startTime,
        rowCount: 0,
        success: false,
        error: error.message
      });

      throw new QueryExecutionException(`Query failed: ${error.message}`);
    }
  }

  async createMetricsSubscription(
    config: SubscriptionConfig
  ): Promise<AsyncIterator<RealTimeMetrics>> {
    // 1. Create Redis-based pub/sub subscription
    const subscription = await this.subscriptionManager.createSubscription({
      userId: config.userId,
      channel: `metrics:${config.userId}`,
      query: this.buildMetricsQuery({
        metrics: config.metrics,
        filters: config.filters,
        timeRange: { 
          start: new Date(Date.now() - 300000), // Last 5 minutes
          end: new Date() 
        }
      }),
      interval: config.interval
    });

    // 2. Set up periodic query execution
    const intervalHandle = setInterval(async () => {
      try {
        const results = await this.executeQuery<MetricDataPoint[]>(subscription.query);
        await this.subscriptionManager.publishUpdate(subscription.channel, {
          timestamp: new Date(),
          metrics: results,
          subscriptionId: subscription.id
        });
      } catch (error) {
        console.error(`Subscription query failed for user ${config.userId}:`, error);
      }
    }, config.interval);

    // 3. Return async iterator
    return this.subscriptionManager.getAsyncIterator(
      subscription.channel,
      intervalHandle
    );
  }

  private buildSelectClause(
    metrics: string[], 
    aggregation: AggregationType
  ): string {
    const aggregationMap = {
      [AggregationType.SUM]: 'sum',
      [AggregationType.AVG]: 'avg',
      [AggregationType.COUNT]: 'count',
      [AggregationType.MAX]: 'max',
      [AggregationType.MIN]: 'min',
      [AggregationType.PERCENTILE]: 'quantile'
    };

    const selectParts = metrics.map(metric => {
      const aggFunc = aggregationMap[aggregation] || 'avg';
      
      if (aggregation === AggregationType.PERCENTILE) {
        return `${aggFunc}(0.95)(${metric}) as ${metric}_p95`;
      }
      
      return `${aggFunc}(${metric}) as ${metric}_${aggFunc}`;
    });

    selectParts.push('toStartOfInterval(timestamp, INTERVAL 1 MINUTE) as timestamp');
    
    return selectParts.join(', ');
  }

  private buildWhereClause(
    filters: QueryFilters,
    timeRange: TimeRange
  ): string {
    const conditions: string[] = [];

    // Time range filter
    conditions.push(`timestamp >= '${timeRange.start.toISOString()}'`);
    conditions.push(`timestamp <= '${timeRange.end.toISOString()}'`);

    // Service filter
    if (filters.serviceId) {
      conditions.push(`service_id = '${filters.serviceId}'`);
    }

    // User filter
    if (filters.userId) {
      conditions.push(`user_id = '${filters.userId}'`);
    }

    // Event type filter
    if (filters.eventType) {
      conditions.push(`event_type = '${filters.eventType}'`);
    }

    // Custom filters
    if (filters.custom) {
      Object.entries(filters.custom).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          conditions.push(`${key} IN (${value.map(v => `'${v}'`).join(', ')})`);
        } else {
          conditions.push(`${key} = '${value}'`);
        }
      });
    }

    return conditions.join(' AND ');
  }

  private async transformResults<T>(
    rawData: any[], 
    schema: QuerySchema
  ): Promise<T> {
    if (!rawData || rawData.length === 0) {
      return [] as any;
    }

    // Apply schema-based transformations
    const transformed = rawData.map(row => {
      const transformedRow: any = {};
      
      Object.entries(schema.columns).forEach(([column, type]) => {
        const value = row[column];
        
        switch (type) {
          case 'timestamp':
            transformedRow[column] = new Date(value);
            break;
          case 'number':
            transformedRow[column] = parseFloat(value) || 0;
            break;
          case 'boolean':
            transformedRow[column] = Boolean(value);
            break;
          default:
            transformedRow[column] = value;
        }
      });
      
      return transformedRow;
    });

    return transformed as T;
  }
}
```

### 4. Dashboard and Visualization System

```typescript
@Controller('/api/v1/analytics/dashboards')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(
    private readonly dashboardService: DashboardService,
    private readonly widgetService: WidgetService,
    private readonly permissionService: PermissionService,
    private readonly cacheManager: CacheManager
  ) {}

  @Get()
  async getDashboards(
    @User() user: UserContext,
    @Query() filters: DashboardFilters
  ): Promise<Dashboard[]> {
    return this.dashboardService.getDashboardsForUser(user, filters);
  }

  @Get('/:dashboardId')
  async getDashboard(
    @Param('dashboardId') dashboardId: string,
    @User() user: UserContext,
    @Query('timeRange') timeRange?: string
  ): Promise<DashboardWithData> {
    // 1. Load dashboard configuration
    const dashboard = await this.dashboardService.getDashboard(dashboardId);
    
    if (!dashboard) {
      throw new NotFoundException('Dashboard not found');
    }

    // 2. Check permissions
    await this.permissionService.checkDashboardAccess(user, dashboard);

    // 3. Parse time range
    const parsedTimeRange = timeRange ? 
      this.parseTimeRange(timeRange) : 
      this.getDefaultTimeRange();

    // 4. Load widget data
    const dashboardData = await this.loadDashboardData(
      dashboard,
      parsedTimeRange,
      user
    );

    return {
      ...dashboard,
      data: dashboardData,
      lastUpdated: new Date()
    };
  }

  @Post()
  async createDashboard(
    @Body() createRequest: CreateDashboardRequest,
    @User() user: UserContext
  ): Promise<Dashboard> {
    return this.dashboardService.createDashboard({
      ...createRequest,
      createdBy: user.id,
      createdAt: new Date()
    });
  }

  @Put('/:dashboardId')
  async updateDashboard(
    @Param('dashboardId') dashboardId: string,
    @Body() updateRequest: UpdateDashboardRequest,
    @User() user: UserContext
  ): Promise<Dashboard> {
    // Check ownership or admin permissions
    await this.permissionService.checkDashboardEditPermission(user, dashboardId);
    
    return this.dashboardService.updateDashboard(dashboardId, updateRequest);
  }

  @Post('/:dashboardId/widgets')
  async addWidget(
    @Param('dashboardId') dashboardId: string,
    @Body() widgetConfig: WidgetConfig,
    @User() user: UserContext
  ): Promise<Widget> {
    await this.permissionService.checkDashboardEditPermission(user, dashboardId);
    
    return this.widgetService.addWidget(dashboardId, widgetConfig);
  }

  @Delete('/:dashboardId')
  async deleteDashboard(
    @Param('dashboardId') dashboardId: string,
    @User() user: UserContext
  ): Promise<void> {
    await this.permissionService.checkDashboardDeletePermission(user, dashboardId);
    
    await this.dashboardService.deleteDashboard(dashboardId);
  }

  private async loadDashboardData(
    dashboard: Dashboard,
    timeRange: TimeRange,
    user: UserContext
  ): Promise<DashboardData> {
    // Load all widgets in parallel for better performance
    const widgetDataPromises = dashboard.widgets.map(async (widget) => {
      const cacheKey = `widget:${widget.id}:${timeRange.start.getTime()}:${timeRange.end.getTime()}`;
      
      // Check cache first
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) {
        return { ...widget, data: cached };
      }

      // Load widget data
      const data = await this.widgetService.loadWidgetData(widget, timeRange, user);
      
      // Cache for 5 minutes for real-time widgets, 1 hour for historical
      const ttl = widget.realTime ? 300 : 3600;
      await this.cacheManager.set(cacheKey, data, ttl);
      
      return { ...widget, data };
    });

    const widgetsWithData = await Promise.all(widgetDataPromises);

    return {
      widgets: widgetsWithData,
      timeRange,
      summary: this.calculateDashboardSummary(widgetsWithData),
      alerts: await this.getActiveAlerts(dashboard, user)
    };
  }
}

@Injectable()
export class WidgetService {
  constructor(
    private readonly queryEngine: QueryEngine,
    private readonly metricsCalculator: MetricsCalculator
  ) {}

  async loadWidgetData(
    widget: Widget,
    timeRange: TimeRange,
    user: UserContext
  ): Promise<WidgetData> {
    switch (widget.type) {
      case WidgetType.LINE_CHART:
        return this.loadTimeSeriesData(widget, timeRange);
        
      case WidgetType.BAR_CHART:
        return this.loadCategoricalData(widget, timeRange);
        
      case WidgetType.PIE_CHART:
        return this.loadDistributionData(widget, timeRange);
        
      case WidgetType.SINGLE_STAT:
        return this.loadSingleStatData(widget, timeRange);
        
      case WidgetType.TABLE:
        return this.loadTableData(widget, timeRange);
        
      case WidgetType.HEATMAP:
        return this.loadHeatmapData(widget, timeRange);
        
      case WidgetType.GAUGE:
        return this.loadGaugeData(widget, timeRange);
        
      default:
        throw new Error(`Unsupported widget type: ${widget.type}`);
    }
  }

  private async loadTimeSeriesData(
    widget: Widget,
    timeRange: TimeRange
  ): Promise<TimeSeriesData> {
    const query = this.queryEngine.buildTimeSeriesQuery({
      metrics: widget.config.metrics,
      timeRange,
      groupBy: widget.config.groupBy,
      interval: this.calculateOptimalInterval(timeRange)
    });

    const rawData = await this.queryEngine.executeQuery<TimeSeriesPoint[]>(query);

    // Transform to chart-friendly format
    return {
      series: this.groupTimeSeriesData(rawData, widget.config.metrics),
      timeRange,
      interval: query.interval
    };
  }

  private async loadSingleStatData(
    widget: Widget,
    timeRange: TimeRange
  ): Promise<SingleStatData> {
    const query = this.queryEngine.buildSingleStatQuery({
      metric: widget.config.metric,
      aggregation: widget.config.aggregation,
      timeRange,
      filters: widget.config.filters
    });

    const result = await this.queryEngine.executeQuery<{ value: number }[]>(query);
    const currentValue = result[0]?.value || 0;

    // Calculate comparison value if configured
    let comparison: StatComparison | undefined;
    if (widget.config.compareWith) {
      const comparisonTimeRange = this.calculateComparisonTimeRange(
        timeRange,
        widget.config.compareWith
      );
      
      const comparisonQuery = this.queryEngine.buildSingleStatQuery({
        ...query,
        timeRange: comparisonTimeRange
      });
      
      const comparisonResult = await this.queryEngine.executeQuery<{ value: number }[]>(
        comparisonQuery
      );
      const comparisonValue = comparisonResult[0]?.value || 0;
      
      comparison = {
        value: comparisonValue,
        change: currentValue - comparisonValue,
        percentChange: comparisonValue > 0 ? 
          ((currentValue - comparisonValue) / comparisonValue) * 100 : 0,
        period: widget.config.compareWith
      };
    }

    return {
      value: currentValue,
      unit: widget.config.unit,
      format: widget.config.format,
      comparison,
      thresholds: widget.config.thresholds,
      trend: await this.calculateTrend(widget, timeRange)
    };
  }

  private async loadTableData(
    widget: Widget,
    timeRange: TimeRange
  ): Promise<TableData> {
    const query = this.queryEngine.buildTableQuery({
      columns: widget.config.columns,
      timeRange,
      filters: widget.config.filters,
      orderBy: widget.config.orderBy,
      limit: widget.config.limit || 100
    });

    const rows = await this.queryEngine.executeQuery<TableRow[]>(query);

    return {
      columns: widget.config.columns.map(col => ({
        key: col.key,
        title: col.title,
        type: col.type,
        sortable: col.sortable !== false,
        format: col.format
      })),
      rows,
      totalRows: rows.length,
      pagination: {
        page: 1,
        pageSize: widget.config.limit || 100,
        total: rows.length
      }
    };
  }

  private calculateOptimalInterval(timeRange: TimeRange): string {
    const duration = timeRange.end.getTime() - timeRange.start.getTime();
    const hours = duration / (1000 * 60 * 60);

    if (hours <= 1) return '1m';        // 1 minute intervals
    if (hours <= 6) return '5m';        // 5 minute intervals  
    if (hours <= 24) return '1h';       // 1 hour intervals
    if (hours <= 168) return '1d';      // 1 day intervals
    return '1w';                        // 1 week intervals
  }

  private groupTimeSeriesData(
    rawData: TimeSeriesPoint[],
    metrics: string[]
  ): TimeSeriesGroup[] {
    const groupedData = new Map<string, TimeSeriesPoint[]>();

    rawData.forEach(point => {
      metrics.forEach(metric => {
        if (point[metric] !== undefined) {
          const key = `${metric}${point.groupBy ? `_${point.groupBy}` : ''}`;
          if (!groupedData.has(key)) {
            groupedData.set(key, []);
          }
          groupedData.get(key)!.push({
            timestamp: point.timestamp,
            value: point[metric]
          });
        }
      });
    });

    return Array.from(groupedData.entries()).map(([name, data]) => ({
      name,
      data: data.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
    }));
  }
}

@Injectable()
export class RealTimeDashboardGateway {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly subscriptionManager: SubscriptionManager,
    private readonly authService: AuthService
  ) {}

  @SubscribeMessage('subscribe_dashboard')
  async handleDashboardSubscription(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { dashboardId: string; timeRange?: TimeRange }
  ): Promise<void> {
    try {
      // 1. Authenticate user
      const user = await this.authService.authenticateSocket(client);
      
      // 2. Check dashboard permissions
      await this.authService.checkDashboardAccess(user, data.dashboardId);

      // 3. Join dashboard room
      await client.join(`dashboard:${data.dashboardId}`);

      // 4. Create subscription
      const subscription = await this.subscriptionManager.createDashboardSubscription({
        dashboardId: data.dashboardId,
        userId: user.id,
        timeRange: data.timeRange
      });

      // 5. Send initial data
      client.emit('dashboard_data', subscription.initialData);

      // 6. Set up periodic updates
      this.setupPeriodicUpdates(data.dashboardId, subscription.widgets);

    } catch (error) {
      client.emit('subscription_error', { error: error.message });
    }
  }

  @SubscribeMessage('unsubscribe_dashboard')
  async handleDashboardUnsubscription(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { dashboardId: string }
  ): Promise<void> {
    await client.leave(`dashboard:${data.dashboardId}`);
    await this.subscriptionManager.removeSubscription(client.id, data.dashboardId);
  }

  private setupPeriodicUpdates(dashboardId: string, widgets: Widget[]): void {
    widgets
      .filter(widget => widget.realTime)
      .forEach(widget => {
        const interval = widget.refreshInterval || 5000;
        
        setInterval(async () => {
          try {
            const updatedData = await this.loadWidgetData(widget);
            
            this.server.to(`dashboard:${dashboardId}`).emit('widget_update', {
              widgetId: widget.id,
              data: updatedData,
              timestamp: new Date()
            });
          } catch (error) {
            console.error(`Failed to update widget ${widget.id}:`, error);
          }
        }, interval);
      });
  }

  private async loadWidgetData(widget: Widget): Promise<WidgetData> {
    // Implementation depends on widget type and data requirements
    // This would typically call the WidgetService
    return {} as WidgetData; // Placeholder
  }
}
```

This comprehensive architecture document provides the technical foundation for building a robust, scalable Analytics Service that can handle enterprise-level data processing, real-time analytics, and business intelligence requirements while maintaining high performance and cost efficiency.