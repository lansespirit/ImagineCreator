---
research_date: 2025-09-13
version_analyzed: "11.x"
authority_level: high
---

# Domain-Driven Design (DDD) in NestJS

## Overview

Domain-Driven Design is a software development approach that focuses on modeling software to match complex business domains. In NestJS applications, DDD principles help create maintainable, scalable systems that accurately reflect business requirements.

## Core DDD Concepts

### 1. Ubiquitous Language
- Establish common vocabulary between developers and domain experts
- Use business terminology in code, not technical jargon
- Ensure consistency across documentation, code, and communication

### 2. Bounded Contexts

```typescript
// User Management Context
@Module({
  imports: [TypeOrmModule.forFeature([UserEntity])],
  providers: [UserService, UserRepository],
  exports: [UserService],
})
export class UserModule {}

// Order Management Context
@Module({
  imports: [TypeOrmModule.forFeature([OrderEntity])],
  providers: [OrderService, OrderRepository],
  exports: [OrderService],
})
export class OrderModule {}

// Contexts communicate through APIs, not direct database access
```

### 3. Strategic Design

#### Context Mapping
```typescript
// Shared Kernel - Shared between contexts
export interface Money {
  amount: number;
  currency: string;
}

// Anti-Corruption Layer
@Injectable()
export class ExternalPaymentAdapter {
  constructor(private readonly httpService: HttpService) {}
  
  async processPayment(order: Order): Promise<PaymentResult> {
    // Transform internal domain model to external API format
    const externalRequest = this.mapToExternalFormat(order);
    const response = await this.httpService.post(/* ... */);
    return this.mapToDomainModel(response);
  }
}
```

## Tactical Design Patterns

### 1. Entities

```typescript
export class User {
  private constructor(
    private readonly id: UserId,
    private email: Email,
    private profile: UserProfile,
    private status: UserStatus
  ) {}
  
  // Factory method for creation
  static create(props: CreateUserProps): User {
    const userId = UserId.generate();
    const email = new Email(props.email);
    const profile = UserProfile.create(props);
    
    return new User(userId, email, profile, UserStatus.PENDING);
  }
  
  // Business methods
  activate(): void {
    if (this.status !== UserStatus.PENDING) {
      throw new InvalidStateException('User must be pending to activate');
    }
    this.status = UserStatus.ACTIVE;
  }
  
  changeEmail(newEmail: string): void {
    this.email = new Email(newEmail);
    // Emit domain event
    this.addDomainEvent(new UserEmailChangedEvent(this.id, newEmail));
  }
}
```

### 2. Value Objects

```typescript
export class Email {
  private readonly value: string;
  
  constructor(value: string) {
    if (!this.isValid(value)) {
      throw new InvalidEmailException(value);
    }
    this.value = value.toLowerCase();
  }
  
  private isValid(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }
  
  equals(other: Email): boolean {
    return this.value === other.value;
  }
  
  toString(): string {
    return this.value;
  }
}

export class Money {
  constructor(
    private readonly amount: number,
    private readonly currency: string
  ) {
    if (amount < 0) {
      throw new InvalidMoneyException('Amount cannot be negative');
    }
  }
  
  add(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new CurrencyMismatchException();
    }
    return new Money(this.amount + other.amount, this.currency);
  }
}
```

### 3. Aggregates

```typescript
export class Order {
  private items: OrderItem[] = [];
  private status: OrderStatus;
  
  constructor(
    private readonly id: OrderId,
    private readonly customerId: CustomerId
  ) {
    this.status = OrderStatus.DRAFT;
  }
  
  // Aggregate root controls access to children
  addItem(product: Product, quantity: number): void {
    this.validateCanModify();
    
    const item = new OrderItem(product.id, quantity, product.price);
    this.items.push(item);
    
    this.recalculateTotal();
  }
  
  removeItem(itemId: string): void {
    this.validateCanModify();
    this.items = this.items.filter(item => item.id !== itemId);
    this.recalculateTotal();
  }
  
  submit(): void {
    if (this.items.length === 0) {
      throw new EmptyOrderException();
    }
    this.status = OrderStatus.SUBMITTED;
    // Emit domain event
  }
  
  private validateCanModify(): void {
    if (this.status !== OrderStatus.DRAFT) {
      throw new OrderNotModifiableException();
    }
  }
}
```

### 4. Domain Services

```typescript
@Injectable()
export class PricingService {
  calculateDiscount(
    order: Order,
    customer: Customer,
    promotions: Promotion[]
  ): Money {
    // Complex business logic that doesn't belong to a single entity
    let discount = Money.zero(order.currency);
    
    // Apply customer tier discount
    if (customer.tier === CustomerTier.GOLD) {
      discount = discount.add(order.total.multiply(0.1));
    }
    
    // Apply promotional discounts
    for (const promotion of promotions) {
      if (promotion.appliesTo(order)) {
        discount = discount.add(promotion.calculateDiscount(order));
      }
    }
    
    return discount;
  }
}
```

### 5. Repositories

```typescript
// Domain interface
export interface IOrderRepository {
  save(order: Order): Promise<void>;
  findById(id: OrderId): Promise<Order | null>;
  findByCustomer(customerId: CustomerId): Promise<Order[]>;
}

// Infrastructure implementation
@Injectable()
export class TypeOrmOrderRepository implements IOrderRepository {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly repository: Repository<OrderEntity>
  ) {}
  
  async save(order: Order): Promise<void> {
    const entity = this.toPersistence(order);
    await this.repository.save(entity);
  }
  
  async findById(id: OrderId): Promise<Order | null> {
    const entity = await this.repository.findOne({
      where: { id: id.toString() },
      relations: ['items']
    });
    
    return entity ? this.toDomain(entity) : null;
  }
  
  private toDomain(entity: OrderEntity): Order {
    // Map from persistence to domain model
    return Order.restore({
      id: new OrderId(entity.id),
      customerId: new CustomerId(entity.customerId),
      items: entity.items.map(this.mapItemToDomain),
      status: entity.status as OrderStatus
    });
  }
}
```

## Domain Events

```typescript
export abstract class DomainEvent {
  constructor(
    public readonly aggregateId: string,
    public readonly occurredOn: Date = new Date()
  ) {}
}

export class OrderSubmittedEvent extends DomainEvent {
  constructor(
    aggregateId: string,
    public readonly customerId: string,
    public readonly total: Money
  ) {
    super(aggregateId);
  }
}

// Event Publisher
@Injectable()
export class DomainEventPublisher {
  constructor(private readonly eventBus: EventBus) {}
  
  publish(events: DomainEvent[]): void {
    events.forEach(event => {
      this.eventBus.publish(event);
    });
  }
}

// Event Handler
@EventsHandler(OrderSubmittedEvent)
export class OrderSubmittedHandler implements IEventHandler<OrderSubmittedEvent> {
  constructor(
    private readonly emailService: EmailService,
    private readonly inventoryService: InventoryService
  ) {}
  
  async handle(event: OrderSubmittedEvent): Promise<void> {
    // React to domain event
    await this.emailService.sendOrderConfirmation(event.customerId);
    await this.inventoryService.reserveItems(event.aggregateId);
  }
}
```

## Application Services (Use Cases)

```typescript
@Injectable()
export class SubmitOrderUseCase {
  constructor(
    private readonly orderRepository: IOrderRepository,
    private readonly paymentService: PaymentService,
    private readonly eventPublisher: DomainEventPublisher
  ) {}
  
  async execute(command: SubmitOrderCommand): Promise<void> {
    // Load aggregate
    const order = await this.orderRepository.findById(command.orderId);
    if (!order) {
      throw new OrderNotFoundException(command.orderId);
    }
    
    // Execute domain logic
    order.submit();
    
    // Side effects
    await this.paymentService.processPayment(order);
    
    // Persist state
    await this.orderRepository.save(order);
    
    // Publish events
    this.eventPublisher.publish(order.getUncommittedEvents());
  }
}
```

## Module Organization

```
src/
├── modules/
│   ├── user-management/          # Bounded Context
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   ├── value-objects/
│   │   │   ├── events/
│   │   │   ├── exceptions/
│   │   │   └── repositories/
│   │   ├── application/
│   │   │   ├── commands/
│   │   │   ├── queries/
│   │   │   └── services/
│   │   ├── infrastructure/
│   │   │   ├── persistence/
│   │   │   └── messaging/
│   │   └── presentation/
│   │       └── controllers/
│   └── order-management/         # Another Bounded Context
│       └── ...
```

## Best Practices (2024-2025)

### 1. Start with the Domain
- Model the domain before thinking about persistence
- Use domain experts' language in code
- Focus on business invariants

### 2. Aggregate Design
- Keep aggregates small
- Reference other aggregates by ID only
- Enforce invariants within aggregate boundaries

### 3. Event Storming
- Use event storming sessions to discover domain events
- Model the system as a sequence of domain events
- Identify aggregate boundaries through event flows

### 4. Testing Domain Logic
```typescript
describe('Order Aggregate', () => {
  it('should not allow submission of empty order', () => {
    const order = Order.create(customerId);
    
    expect(() => order.submit()).toThrow(EmptyOrderException);
  });
  
  it('should calculate total correctly', () => {
    const order = Order.create(customerId);
    order.addItem(product1, 2);
    order.addItem(product2, 1);
    
    expect(order.total).toEqual(expectedTotal);
  });
});
```

## Common Patterns and Solutions

### Specification Pattern
```typescript
export interface ISpecification<T> {
  isSatisfiedBy(candidate: T): boolean;
  and(other: ISpecification<T>): ISpecification<T>;
  or(other: ISpecification<T>): ISpecification<T>;
  not(): ISpecification<T>;
}

export class PremiumCustomerSpecification implements ISpecification<Customer> {
  isSatisfiedBy(customer: Customer): boolean {
    return customer.tier === CustomerTier.PREMIUM &&
           customer.accountAge > 365;
  }
}
```

### Factory Pattern
```typescript
@Injectable()
export class OrderFactory {
  create(customerId: CustomerId, items: CreateOrderItemDto[]): Order {
    const order = new Order(OrderId.generate(), customerId);
    
    items.forEach(item => {
      order.addItem(item.productId, item.quantity);
    });
    
    return order;
  }
}
```

## Integration with NestJS Features

### Using NestJS Decorators Minimally
```typescript
// Keep domain models clean
export class Product {
  // No decorators in domain model
  constructor(private id: string, private name: string) {}
}

// Use decorators only in infrastructure layer
@Entity('products')
export class ProductEntity {
  @PrimaryColumn()
  id: string;
  
  @Column()
  name: string;
}
```

## Key Takeaways

1. **Business Focus**: DDD keeps code aligned with business requirements
2. **Maintainability**: Clear boundaries and separation of concerns
3. **Flexibility**: Easy to adapt to changing business rules
4. **Testability**: Domain logic can be tested without infrastructure

## References

- Eric Evans - Domain-Driven Design (Blue Book)
- Vaughn Vernon - Implementing Domain-Driven Design (Red Book)
- NestJS DDD Examples and Templates (2024)
- Domain-Driven Hexagon GitHub Repository