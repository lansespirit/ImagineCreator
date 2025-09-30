---
research_date: 2025-09-13
version_analyzed: "11.x"
authority_level: high
---

# CQRS & Event Sourcing in NestJS

## Overview

Command Query Responsibility Segregation (CQRS) and Event Sourcing are architectural patterns that work exceptionally well together in NestJS applications. These patterns enable scalable, event-driven architectures that can handle complex business requirements and high-performance scenarios.

## CQRS Pattern

### Core Concept
CQRS separates read and write operations into different models:
- **Commands**: Operations that modify state (Create, Update, Delete)
- **Queries**: Operations that read state (Fetch, Search, Filter)

### NestJS CQRS Module

```typescript
import { CommandBus, QueryBus, EventBus } from '@nestjs/cqrs';

// Install the module
npm install @nestjs/cqrs
```

### Command Implementation

```typescript
// Command Definition
export class CreateOrderCommand {
  constructor(
    public readonly customerId: string,
    public readonly items: OrderItemDto[],
    public readonly shippingAddress: AddressDto
  ) {}
}

// Command Handler
@CommandHandler(CreateOrderCommand)
export class CreateOrderHandler implements ICommandHandler<CreateOrderCommand> {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly eventBus: EventBus
  ) {}
  
  async execute(command: CreateOrderCommand): Promise<Order> {
    // Create aggregate
    const order = Order.create({
      customerId: command.customerId,
      items: command.items,
      shippingAddress: command.shippingAddress
    });
    
    // Save to write model
    await this.orderRepository.save(order);
    
    // Publish domain events
    order.getUncommittedEvents().forEach(event => {
      this.eventBus.publish(event);
    });
    
    return order;
  }
}

// Controller Usage
@Controller('orders')
export class OrderController {
  constructor(private readonly commandBus: CommandBus) {}
  
  @Post()
  async create(@Body() dto: CreateOrderDto) {
    const command = new CreateOrderCommand(
      dto.customerId,
      dto.items,
      dto.shippingAddress
    );
    
    return this.commandBus.execute(command);
  }
}
```

### Query Implementation

```typescript
// Query Definition
export class GetOrderByIdQuery {
  constructor(public readonly orderId: string) {}
}

// Query Handler
@QueryHandler(GetOrderByIdQuery)
export class GetOrderByIdHandler implements IQueryHandler<GetOrderByIdQuery> {
  constructor(
    private readonly orderReadModel: OrderReadModelRepository
  ) {}
  
  async execute(query: GetOrderByIdQuery): Promise<OrderReadModel> {
    // Read from optimized read model
    return this.orderReadModel.findById(query.orderId);
  }
}

// Read Model (Optimized for queries)
export interface OrderReadModel {
  id: string;
  customerName: string;
  totalAmount: number;
  status: string;
  items: OrderItemReadModel[];
  createdAt: Date;
}

// Controller Usage
@Controller('orders')
export class OrderQueryController {
  constructor(private readonly queryBus: QueryBus) {}
  
  @Get(':id')
  async getOrder(@Param('id') id: string) {
    const query = new GetOrderByIdQuery(id);
    return this.queryBus.execute(query);
  }
}
```

## Event Sourcing

### Core Concepts
Event Sourcing stores all changes as a sequence of events rather than storing just the current state.

### Event Store Implementation

```typescript
// Domain Event
export class OrderCreatedEvent {
  constructor(
    public readonly orderId: string,
    public readonly customerId: string,
    public readonly items: OrderItem[],
    public readonly timestamp: Date = new Date()
  ) {}
}

// Event Store Interface
export interface IEventStore {
  saveEvents(aggregateId: string, events: DomainEvent[], version: number): Promise<void>;
  getEvents(aggregateId: string): Promise<StoredEvent[]>;
}

// EventStore Implementation with EventStoreDB
@Injectable()
export class EventStoreDBService implements IEventStore {
  private client: EventStoreDBClient;
  
  constructor() {
    this.client = new EventStoreDBClient({
      endpoint: 'esdb://localhost:2113',
    });
  }
  
  async saveEvents(
    aggregateId: string,
    events: DomainEvent[],
    expectedVersion: number
  ): Promise<void> {
    const streamName = `order-${aggregateId}`;
    
    const eventData = events.map(event => ({
      type: event.constructor.name,
      data: event,
      metadata: {
        aggregateId,
        occurredOn: event.occurredOn
      }
    }));
    
    await this.client.appendToStream(
      streamName,
      eventData,
      { expectedRevision: expectedVersion }
    );
  }
  
  async getEvents(aggregateId: string): Promise<StoredEvent[]> {
    const streamName = `order-${aggregateId}`;
    const events: StoredEvent[] = [];
    
    const stream = this.client.readStream(streamName);
    
    for await (const { event } of stream) {
      events.push({
        aggregateId,
        eventType: event.type,
        eventData: event.data,
        eventVersion: event.revision,
        timestamp: event.created
      });
    }
    
    return events;
  }
}
```

### Event-Sourced Aggregate

```typescript
export abstract class AggregateRoot {
  private uncommittedEvents: DomainEvent[] = [];
  private version: number = 0;
  
  getUncommittedEvents(): DomainEvent[] {
    return this.uncommittedEvents;
  }
  
  markEventsAsCommitted(): void {
    this.uncommittedEvents = [];
  }
  
  loadFromHistory(events: DomainEvent[]): void {
    events.forEach(event => {
      this.apply(event, false);
    });
  }
  
  protected apply(event: DomainEvent, isNew = true): void {
    // Apply event to current state
    this.handle(event);
    
    if (isNew) {
      this.uncommittedEvents.push(event);
    }
    
    this.version++;
  }
  
  protected abstract handle(event: DomainEvent): void;
}

// Event-Sourced Order Aggregate
export class Order extends AggregateRoot {
  private id: string;
  private customerId: string;
  private items: OrderItem[] = [];
  private status: OrderStatus;
  
  static create(props: CreateOrderProps): Order {
    const order = new Order();
    const event = new OrderCreatedEvent(
      props.id,
      props.customerId,
      props.items
    );
    order.apply(event);
    return order;
  }
  
  addItem(item: OrderItem): void {
    const event = new OrderItemAddedEvent(this.id, item);
    this.apply(event);
  }
  
  submit(): void {
    if (this.status !== OrderStatus.DRAFT) {
      throw new InvalidOrderStateException();
    }
    
    const event = new OrderSubmittedEvent(this.id);
    this.apply(event);
  }
  
  protected handle(event: DomainEvent): void {
    switch (event.constructor) {
      case OrderCreatedEvent:
        const created = event as OrderCreatedEvent;
        this.id = created.orderId;
        this.customerId = created.customerId;
        this.items = created.items;
        this.status = OrderStatus.DRAFT;
        break;
        
      case OrderItemAddedEvent:
        const itemAdded = event as OrderItemAddedEvent;
        this.items.push(itemAdded.item);
        break;
        
      case OrderSubmittedEvent:
        this.status = OrderStatus.SUBMITTED;
        break;
    }
  }
}
```

### Event-Sourced Repository

```typescript
@Injectable()
export class EventSourcedOrderRepository {
  constructor(
    private readonly eventStore: IEventStore,
    private readonly snapshotStore: ISnapshotStore
  ) {}
  
  async save(order: Order): Promise<void> {
    const events = order.getUncommittedEvents();
    const version = order.getVersion();
    
    await this.eventStore.saveEvents(order.id, events, version);
    
    // Save snapshot every N events
    if (version % 10 === 0) {
      await this.snapshotStore.save(order.id, order.getSnapshot(), version);
    }
    
    order.markEventsAsCommitted();
  }
  
  async findById(id: string): Promise<Order | null> {
    // Try to load from snapshot
    const snapshot = await this.snapshotStore.get(id);
    
    let order: Order;
    let fromVersion = 0;
    
    if (snapshot) {
      order = Order.fromSnapshot(snapshot);
      fromVersion = snapshot.version;
    } else {
      order = new Order();
    }
    
    // Load events after snapshot
    const events = await this.eventStore.getEvents(id, fromVersion);
    
    if (events.length === 0 && !snapshot) {
      return null;
    }
    
    order.loadFromHistory(events);
    return order;
  }
}
```

## Projections and Read Models

### Projection Handler

```typescript
@EventsHandler(OrderCreatedEvent, OrderItemAddedEvent, OrderSubmittedEvent)
export class OrderProjection implements IEventHandler {
  constructor(
    private readonly readModelRepository: OrderReadModelRepository
  ) {}
  
  async handle(event: DomainEvent): Promise<void> {
    switch (event.constructor) {
      case OrderCreatedEvent:
        await this.handleOrderCreated(event as OrderCreatedEvent);
        break;
      case OrderItemAddedEvent:
        await this.handleItemAdded(event as OrderItemAddedEvent);
        break;
      case OrderSubmittedEvent:
        await this.handleOrderSubmitted(event as OrderSubmittedEvent);
        break;
    }
  }
  
  private async handleOrderCreated(event: OrderCreatedEvent): Promise<void> {
    const readModel: OrderReadModel = {
      id: event.orderId,
      customerId: event.customerId,
      items: event.items,
      status: 'DRAFT',
      totalAmount: this.calculateTotal(event.items),
      createdAt: event.timestamp
    };
    
    await this.readModelRepository.save(readModel);
  }
  
  private async handleItemAdded(event: OrderItemAddedEvent): Promise<void> {
    const order = await this.readModelRepository.findById(event.orderId);
    order.items.push(event.item);
    order.totalAmount = this.calculateTotal(order.items);
    
    await this.readModelRepository.update(order);
  }
}
```

## Saga Pattern

### Implementing Sagas with CQRS

```typescript
@Injectable()
export class OrderProcessingSaga {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus
  ) {}
  
  @Saga()
  orderSubmitted = (events$: Observable<any>): Observable<ICommand> => {
    return events$.pipe(
      ofType(OrderSubmittedEvent),
      mergeMap(async (event: OrderSubmittedEvent) => {
        // Query customer information
        const customer = await this.queryBus.execute(
          new GetCustomerQuery(event.customerId)
        );
        
        // Check inventory
        const inventoryCheck = await this.queryBus.execute(
          new CheckInventoryQuery(event.items)
        );
        
        if (inventoryCheck.available) {
          // Reserve inventory
          return new ReserveInventoryCommand(event.orderId, event.items);
        } else {
          // Cancel order
          return new CancelOrderCommand(
            event.orderId,
            'Insufficient inventory'
          );
        }
      })
    );
  };
  
  @Saga()
  inventoryReserved = (events$: Observable<any>): Observable<ICommand> => {
    return events$.pipe(
      ofType(InventoryReservedEvent),
      map((event: InventoryReservedEvent) => {
        // Process payment
        return new ProcessPaymentCommand(
          event.orderId,
          event.totalAmount
        );
      })
    );
  };
}
```

## Microservices with CQRS

### Service Separation

```typescript
// Command Service (Write)
@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([/* Write models */]),
    KafkaModule,
  ],
  providers: [
    CreateOrderHandler,
    UpdateOrderHandler,
    CancelOrderHandler,
    OrderEventPublisher,
  ],
})
export class OrderCommandModule {}

// Query Service (Read)
@Module({
  imports: [
    CqrsModule,
    MongooseModule.forFeature([/* Read models */]),
    KafkaModule,
  ],
  providers: [
    GetOrderHandler,
    SearchOrdersHandler,
    OrderProjectionHandler,
  ],
})
export class OrderQueryModule {}
```

### Event Bus Implementation with Kafka

```typescript
@Injectable()
export class KafkaEventBus extends EventBus {
  constructor(
    @Inject('KAFKA_CLIENT') private readonly kafkaClient: ClientKafka
  ) {
    super();
  }
  
  async publish<T extends IEvent>(event: T): Promise<void> {
    const pattern = event.constructor.name;
    
    await this.kafkaClient.emit(pattern, {
      aggregateId: event.aggregateId,
      eventType: pattern,
      eventData: event,
      timestamp: new Date(),
    }).toPromise();
    
    // Also publish locally for same-service handlers
    super.publish(event);
  }
}
```

## Best Practices (2024-2025)

### 1. Event Design
- Make events immutable
- Include all necessary data in events
- Version events for backward compatibility
- Use past tense for event names

### 2. Command Validation
```typescript
@Injectable()
export class CreateOrderValidator {
  async validate(command: CreateOrderCommand): Promise<ValidationResult> {
    const errors: ValidationError[] = [];
    
    if (!command.customerId) {
      errors.push({ field: 'customerId', message: 'Customer ID required' });
    }
    
    if (command.items.length === 0) {
      errors.push({ field: 'items', message: 'Order must have items' });
    }
    
    return { isValid: errors.length === 0, errors };
  }
}
```

### 3. Eventual Consistency
- Design UI to handle eventual consistency
- Use optimistic updates where appropriate
- Implement compensation/rollback for failed sagas

### 4. Testing Strategies

```typescript
describe('CreateOrderHandler', () => {
  let handler: CreateOrderHandler;
  let eventBus: EventBus;
  
  beforeEach(() => {
    const module = Test.createTestingModule({
      providers: [
        CreateOrderHandler,
        {
          provide: EventBus,
          useValue: { publish: jest.fn() }
        }
      ]
    }).compile();
    
    handler = module.get(CreateOrderHandler);
    eventBus = module.get(EventBus);
  });
  
  it('should create order and publish events', async () => {
    const command = new CreateOrderCommand(/* ... */);
    const result = await handler.execute(command);
    
    expect(result).toBeDefined();
    expect(eventBus.publish).toHaveBeenCalledWith(
      expect.any(OrderCreatedEvent)
    );
  });
});
```

## Common Implementation Patterns

### 1. Modular Monolith to Microservices
Start with CQRS in a modular monolith, then extract services as needed:
- Commands and Queries already separated
- Event-driven communication established
- Easy to split along bounded contexts

### 2. Performance Optimization
- Use read models optimized for specific queries
- Implement caching for frequently accessed data
- Consider using different databases for read/write models

### 3. Event Store Selection
Popular choices for 2024-2025:
- **EventStoreDB**: Purpose-built for event sourcing
- **Kafka**: For event streaming and inter-service communication
- **MongoDB**: Can be used for simple event storage
- **PostgreSQL**: With JSONB for event data

## Key Takeaways

1. **Scalability**: CQRS allows independent scaling of read and write operations
2. **Auditability**: Event Sourcing provides complete audit trail
3. **Flexibility**: Different models for different concerns
4. **Complexity**: Adds complexity - use when benefits outweigh costs
5. **Migration Path**: Supports gradual migration from monolith to microservices

## References

- NestJS Official CQRS Documentation
- EventStoreDB with NestJS Integration Guide
- Building Microservices with CQRS and Kafka (2024)
- Domain-Driven Design and Event Sourcing Resources