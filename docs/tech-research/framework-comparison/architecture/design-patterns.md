# Design Patterns: NestJS vs FastAPI

## Dependency Injection Patterns

### NestJS: Full IoC Container

**Hierarchical Injection with Scopes**:

```typescript
// Provider scopes
export enum Scope {
  DEFAULT,    // Singleton (shared across entire application)
  REQUEST,    // New instance per request
  TRANSIENT   // New instance per injection
}

// Request-scoped service
@Injectable({ scope: Scope.REQUEST })
export class RequestScopedService {
  private requestId: string;
  
  constructor(@Inject(REQUEST) private request: Request) {
    this.requestId = request.headers['x-request-id'];
  }
}

// Factory providers
@Module({
  providers: [
    {
      provide: 'DATABASE_CONNECTION',
      useFactory: async (config: ConfigService) => {
        const options = config.get('database');
        return createConnection(options);
      },
      inject: [ConfigService],
    },
    {
      provide: 'ASYNC_SERVICE',
      useFactory: async () => {
        const service = new AsyncService();
        await service.initialize();
        return service;
      },
    },
  ],
})
export class DatabaseModule {}

// Custom providers with tokens
const CACHE_MANAGER = Symbol('CACHE_MANAGER');

@Injectable()
export class CacheService {
  constructor(
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    @Inject('REDIS_CLIENT') private redis: Redis,
  ) {}
}
```

### FastAPI: Functional Dependency Injection

**Composable Dependencies**:

```python
from fastapi import Depends, Request
from typing import Annotated

# Dependency functions
async def get_db_session():
    async with AsyncSession(engine) as session:
        yield session

async def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    db: Annotated[AsyncSession, Depends(get_db_session)]
) -> User:
    user = await verify_token(token, db)
    if not user:
        raise HTTPException(status_code=401)
    return user

async def get_current_active_user(
    current_user: Annotated[User, Depends(get_current_user)]
) -> User:
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user

# Class-based dependencies with state
class RateLimiter:
    def __init__(self, calls: int = 100, period: int = 60):
        self.calls = calls
        self.period = period
        self.cache = {}
    
    async def __call__(self, request: Request) -> bool:
        client_ip = request.client.host
        # Rate limiting logic
        return True

rate_limiter = RateLimiter(calls=100, period=60)

@app.get("/limited")
async def limited_endpoint(
    allowed: Annotated[bool, Depends(rate_limiter)]
):
    if not allowed:
        raise HTTPException(status_code=429)
    return {"message": "Success"}

# Sub-dependencies and caching
async def get_cached_data(
    cache_key: str,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    cache: Annotated[Redis, Depends(get_redis)]
) -> dict:
    # Check cache first
    cached = await cache.get(cache_key)
    if cached:
        return json.loads(cached)
    
    # Fetch from database
    data = await db.execute(select(Model))
    await cache.set(cache_key, json.dumps(data), ex=300)
    return data
```

## Repository Pattern Implementation

### NestJS Repository Pattern

```typescript
// Generic repository interface
export interface IRepository<T> {
  findAll(): Promise<T[]>;
  findById(id: string): Promise<T>;
  create(entity: T): Promise<T>;
  update(id: string, entity: Partial<T>): Promise<T>;
  delete(id: string): Promise<void>;
}

// Base repository implementation
@Injectable()
export abstract class BaseRepository<T> implements IRepository<T> {
  constructor(
    @InjectRepository(Entity)
    protected readonly repository: Repository<T>,
  ) {}

  async findAll(): Promise<T[]> {
    return this.repository.find();
  }

  async findById(id: string): Promise<T> {
    const entity = await this.repository.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Entity with id ${id} not found`);
    }
    return entity;
  }

  async create(entity: T): Promise<T> {
    return this.repository.save(entity);
  }

  async update(id: string, entity: Partial<T>): Promise<T> {
    await this.repository.update(id, entity);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    const result = await this.repository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Entity with id ${id} not found`);
    }
  }
}

// Specific repository
@Injectable()
export class UserRepository extends BaseRepository<User> {
  constructor(
    @InjectRepository(User)
    repository: Repository<User>,
  ) {
    super(repository);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.repository.findOne({ where: { email } });
  }

  async findActiveUsers(): Promise<User[]> {
    return this.repository.find({ where: { isActive: true } });
  }
}

// Using in service
@Injectable()
export class UserService {
  constructor(private userRepository: UserRepository) {}

  async getActiveUsers(): Promise<User[]> {
    return this.userRepository.findActiveUsers();
  }
}
```

### FastAPI Repository Pattern

```python
from abc import ABC, abstractmethod
from typing import Generic, TypeVar, Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete

T = TypeVar('T')

# Generic repository interface
class IRepository(ABC, Generic[T]):
    @abstractmethod
    async def find_all(self) -> List[T]:
        pass
    
    @abstractmethod
    async def find_by_id(self, id: str) -> Optional[T]:
        pass
    
    @abstractmethod
    async def create(self, entity: T) -> T:
        pass
    
    @abstractmethod
    async def update(self, id: str, entity: T) -> T:
        pass
    
    @abstractmethod
    async def delete(self, id: str) -> None:
        pass

# Base repository implementation
class BaseRepository(IRepository[T]):
    def __init__(self, model: type[T], db: AsyncSession):
        self.model = model
        self.db = db
    
    async def find_all(self) -> List[T]:
        result = await self.db.execute(select(self.model))
        return result.scalars().all()
    
    async def find_by_id(self, id: str) -> Optional[T]:
        result = await self.db.execute(
            select(self.model).where(self.model.id == id)
        )
        return result.scalar_one_or_none()
    
    async def create(self, entity: T) -> T:
        self.db.add(entity)
        await self.db.commit()
        await self.db.refresh(entity)
        return entity
    
    async def update(self, id: str, data: dict) -> T:
        await self.db.execute(
            update(self.model).where(self.model.id == id).values(**data)
        )
        await self.db.commit()
        return await self.find_by_id(id)
    
    async def delete(self, id: str) -> None:
        await self.db.execute(
            delete(self.model).where(self.model.id == id)
        )
        await self.db.commit()

# Specific repository
class UserRepository(BaseRepository[User]):
    def __init__(self, db: AsyncSession):
        super().__init__(User, db)
    
    async def find_by_email(self, email: str) -> Optional[User]:
        result = await self.db.execute(
            select(User).where(User.email == email)
        )
        return result.scalar_one_or_none()
    
    async def find_active_users(self) -> List[User]:
        result = await self.db.execute(
            select(User).where(User.is_active == True)
        )
        return result.scalars().all()

# Dependency injection for repository
async def get_user_repository(
    db: Annotated[AsyncSession, Depends(get_db_session)]
) -> UserRepository:
    return UserRepository(db)

# Using in endpoint
@app.get("/users/active")
async def get_active_users(
    repo: Annotated[UserRepository, Depends(get_user_repository)]
):
    return await repo.find_active_users()
```

## Service Layer Pattern

### NestJS Service Layer

```typescript
// Business logic in services
@Injectable()
export class OrderService {
  constructor(
    private orderRepository: OrderRepository,
    private productService: ProductService,
    private paymentService: PaymentService,
    private emailService: EmailService,
    private eventEmitter: EventEmitter2,
  ) {}

  async createOrder(dto: CreateOrderDto, userId: string): Promise<Order> {
    // Begin transaction
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Validate products
      const products = await this.productService.validateProducts(dto.items);
      
      // Calculate total
      const total = this.calculateTotal(products, dto.items);
      
      // Create order
      const order = await this.orderRepository.create({
        ...dto,
        userId,
        total,
        status: OrderStatus.PENDING,
      });
      
      // Process payment
      const payment = await this.paymentService.processPayment({
        orderId: order.id,
        amount: total,
        method: dto.paymentMethod,
      });
      
      // Update order status
      order.status = OrderStatus.CONFIRMED;
      order.paymentId = payment.id;
      await this.orderRepository.update(order.id, order);
      
      // Commit transaction
      await queryRunner.commitTransaction();
      
      // Emit events
      this.eventEmitter.emit('order.created', order);
      
      // Send confirmation email (async)
      this.emailService.sendOrderConfirmation(order).catch(err =>
        this.logger.error('Failed to send order confirmation', err)
      );
      
      return order;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadRequestException('Order creation failed');
    } finally {
      await queryRunner.release();
    }
  }

  private calculateTotal(products: Product[], items: OrderItem[]): number {
    return items.reduce((total, item) => {
      const product = products.find(p => p.id === item.productId);
      return total + (product.price * item.quantity);
    }, 0);
  }
}
```

### FastAPI Service Layer

```python
# Business logic in services
class OrderService:
    def __init__(
        self,
        order_repo: OrderRepository,
        product_service: ProductService,
        payment_service: PaymentService,
        email_service: EmailService,
    ):
        self.order_repo = order_repo
        self.product_service = product_service
        self.payment_service = payment_service
        self.email_service = email_service
    
    async def create_order(
        self,
        dto: CreateOrderDto,
        user_id: str,
        db: AsyncSession
    ) -> Order:
        async with db.begin():  # Transaction context
            try:
                # Validate products
                products = await self.product_service.validate_products(
                    dto.items, db
                )
                
                # Calculate total
                total = self._calculate_total(products, dto.items)
                
                # Create order
                order = Order(
                    **dto.dict(),
                    user_id=user_id,
                    total=total,
                    status=OrderStatus.PENDING
                )
                order = await self.order_repo.create(order)
                
                # Process payment
                payment = await self.payment_service.process_payment(
                    order_id=order.id,
                    amount=total,
                    method=dto.payment_method,
                    db=db
                )
                
                # Update order status
                order.status = OrderStatus.CONFIRMED
                order.payment_id = payment.id
                await self.order_repo.update(order.id, order)
                
                # Send confirmation email (background task)
                background_tasks.add_task(
                    self.email_service.send_order_confirmation,
                    order
                )
                
                return order
            except Exception as e:
                # Transaction automatically rolled back
                raise HTTPException(
                    status_code=400,
                    detail=f"Order creation failed: {str(e)}"
                )
    
    def _calculate_total(
        self,
        products: List[Product],
        items: List[OrderItem]
    ) -> float:
        total = 0
        for item in items:
            product = next(p for p in products if p.id == item.product_id)
            total += product.price * item.quantity
        return total

# Dependency injection for service
async def get_order_service(
    db: Annotated[AsyncSession, Depends(get_db_session)]
) -> OrderService:
    order_repo = OrderRepository(db)
    product_service = ProductService(db)
    payment_service = PaymentService(db)
    email_service = EmailService()
    
    return OrderService(
        order_repo,
        product_service,
        payment_service,
        email_service
    )

# Using in endpoint
@app.post("/orders")
async def create_order(
    dto: CreateOrderDto,
    current_user: Annotated[User, Depends(get_current_user)],
    service: Annotated[OrderService, Depends(get_order_service)],
    db: Annotated[AsyncSession, Depends(get_db_session)]
):
    return await service.create_order(dto, current_user.id, db)
```

## CQRS Pattern Implementation

### NestJS CQRS

```typescript
// Command
export class CreateUserCommand {
  constructor(
    public readonly email: string,
    public readonly password: string,
    public readonly firstName: string,
  ) {}
}

// Command handler
@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<CreateUserCommand> {
  constructor(
    private userRepository: UserRepository,
    private eventBus: EventBus,
  ) {}

  async execute(command: CreateUserCommand): Promise<User> {
    const { email, password, firstName } = command;
    
    // Check if user exists
    const existing = await this.userRepository.findByEmail(email);
    if (existing) {
      throw new ConflictException('User already exists');
    }
    
    // Create user
    const user = await this.userRepository.create({
      email,
      password: await hash(password, 10),
      firstName,
    });
    
    // Publish event
    this.eventBus.publish(new UserCreatedEvent(user.id, user.email));
    
    return user;
  }
}

// Query
export class GetUserByIdQuery {
  constructor(public readonly userId: string) {}
}

// Query handler
@QueryHandler(GetUserByIdQuery)
export class GetUserByIdHandler implements IQueryHandler<GetUserByIdQuery> {
  constructor(private userRepository: UserRepository) {}

  async execute(query: GetUserByIdQuery): Promise<User> {
    return this.userRepository.findById(query.userId);
  }
}

// Event
export class UserCreatedEvent {
  constructor(
    public readonly userId: string,
    public readonly email: string,
  ) {}
}

// Event handler
@EventsHandler(UserCreatedEvent)
export class UserCreatedHandler implements IEventHandler<UserCreatedEvent> {
  constructor(private emailService: EmailService) {}

  handle(event: UserCreatedEvent) {
    // Send welcome email
    this.emailService.sendWelcomeEmail(event.email);
  }
}

// Controller using CQRS
@Controller('users')
export class UserController {
  constructor(
    private commandBus: CommandBus,
    private queryBus: QueryBus,
  ) {}

  @Post()
  async createUser(@Body() dto: CreateUserDto): Promise<User> {
    return this.commandBus.execute(
      new CreateUserCommand(dto.email, dto.password, dto.firstName)
    );
  }

  @Get(':id')
  async getUser(@Param('id') id: string): Promise<User> {
    return this.queryBus.execute(new GetUserByIdQuery(id));
  }
}
```

### FastAPI CQRS Pattern

```python
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Any, Dict, Type
import asyncio

# Command base
class Command(ABC):
    pass

class CommandHandler(ABC):
    @abstractmethod
    async def handle(self, command: Command) -> Any:
        pass

# Query base
class Query(ABC):
    pass

class QueryHandler(ABC):
    @abstractmethod
    async def handle(self, query: Query) -> Any:
        pass

# Event base
class Event(ABC):
    pass

class EventHandler(ABC):
    @abstractmethod
    async def handle(self, event: Event) -> None:
        pass

# Command Bus
class CommandBus:
    def __init__(self):
        self._handlers: Dict[Type[Command], CommandHandler] = {}
    
    def register(self, command_type: Type[Command], handler: CommandHandler):
        self._handlers[command_type] = handler
    
    async def execute(self, command: Command) -> Any:
        handler = self._handlers.get(type(command))
        if not handler:
            raise ValueError(f"No handler for command {type(command)}")
        return await handler.handle(command)

# Event Bus
class EventBus:
    def __init__(self):
        self._handlers: Dict[Type[Event], List[EventHandler]] = {}
    
    def subscribe(self, event_type: Type[Event], handler: EventHandler):
        if event_type not in self._handlers:
            self._handlers[event_type] = []
        self._handlers[event_type].append(handler)
    
    async def publish(self, event: Event):
        handlers = self._handlers.get(type(event), [])
        await asyncio.gather(*[h.handle(event) for h in handlers])

# Implementation
@dataclass
class CreateUserCommand(Command):
    email: str
    password: str
    first_name: str

class CreateUserHandler(CommandHandler):
    def __init__(self, user_repo: UserRepository, event_bus: EventBus):
        self.user_repo = user_repo
        self.event_bus = event_bus
    
    async def handle(self, command: CreateUserCommand) -> User:
        # Check if user exists
        existing = await self.user_repo.find_by_email(command.email)
        if existing:
            raise HTTPException(status_code=409, detail="User exists")
        
        # Create user
        user = User(
            email=command.email,
            password=hash_password(command.password),
            first_name=command.first_name
        )
        user = await self.user_repo.create(user)
        
        # Publish event
        await self.event_bus.publish(
            UserCreatedEvent(user.id, user.email)
        )
        
        return user

@dataclass
class GetUserByIdQuery(Query):
    user_id: str

class GetUserByIdHandler(QueryHandler):
    def __init__(self, user_repo: UserRepository):
        self.user_repo = user_repo
    
    async def handle(self, query: GetUserByIdQuery) -> User:
        user = await self.user_repo.find_by_id(query.user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        return user

# Setup CQRS
command_bus = CommandBus()
query_bus = QueryBus()
event_bus = EventBus()

# Register handlers
command_bus.register(CreateUserCommand, CreateUserHandler(user_repo, event_bus))
query_bus.register(GetUserByIdQuery, GetUserByIdHandler(user_repo))

# Using in endpoints
@app.post("/users")
async def create_user(dto: CreateUserDto):
    command = CreateUserCommand(
        email=dto.email,
        password=dto.password,
        first_name=dto.first_name
    )
    return await command_bus.execute(command)

@app.get("/users/{user_id}")
async def get_user(user_id: str):
    query = GetUserByIdQuery(user_id)
    return await query_bus.execute(query)
```

## Decorator Pattern Comparison

### NestJS Decorators

```typescript
// Custom decorator creation
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
export const Public = () => SetMetadata('isPublic', true);
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);

// Method decorator
export function Log() {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    const originalMethod = descriptor.value;
    descriptor.value = async function (...args: any[]) {
      console.log(`Calling ${propertyKey} with args:`, args);
      const result = await originalMethod.apply(this, args);
      console.log(`Result:`, result);
      return result;
    };
  };
}

// Using decorators
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  @Get('users')
  @Roles('admin', 'moderator')
  @Log()
  async getUsers(@CurrentUser() user: User): Promise<User[]> {
    return this.userService.findAll();
  }

  @Post('broadcast')
  @Roles('admin')
  @UseInterceptors(LoggingInterceptor, TransformInterceptor)
  async broadcast(
    @Body() message: BroadcastDto,
    @CurrentUser() admin: User,
  ): Promise<void> {
    return this.notificationService.broadcast(message, admin);
  }
}
```

### FastAPI Decorators/Dependencies

```python
from functools import wraps
from typing import Callable

# Custom dependency for role checking
def require_roles(*allowed_roles: str):
    async def role_checker(
        current_user: Annotated[User, Depends(get_current_user)]
    ):
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail="Insufficient permissions"
            )
        return current_user
    return role_checker

# Decorator for logging
def log_execution(func: Callable) -> Callable:
    @wraps(func)
    async def wrapper(*args, **kwargs):
        print(f"Calling {func.__name__} with args: {args}, kwargs: {kwargs}")
        result = await func(*args, **kwargs)
        print(f"Result: {result}")
        return result
    return wrapper

# Custom response model decorator
def paginated_response(model: Type[BaseModel]):
    def decorator(func: Callable) -> Callable:
        @wraps(func)
        async def wrapper(*args, **kwargs):
            result = await func(*args, **kwargs)
            return {
                "items": result,
                "total": len(result),
                "page": kwargs.get("page", 1),
                "per_page": kwargs.get("per_page", 10)
            }
        return wrapper
    return decorator

# Using decorators and dependencies
@app.get("/admin/users", response_model=List[UserResponse])
@log_execution
async def get_users(
    admin: Annotated[User, Depends(require_roles("admin", "moderator"))],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    page: int = 1,
    per_page: int = 10
):
    return await db.execute(
        select(User).offset((page - 1) * per_page).limit(per_page)
    )

@app.post("/admin/broadcast")
async def broadcast(
    message: BroadcastDto,
    admin: Annotated[User, Depends(require_roles("admin"))],
    notification_service: Annotated[
        NotificationService,
        Depends(get_notification_service)
    ]
):
    return await notification_service.broadcast(message, admin)
```

## Event-Driven Architecture

### NestJS Event-Driven

```typescript
// Event emitter module
@Module({
  imports: [EventEmitterModule.forRoot()],
  providers: [OrderService, PaymentService, InventoryService],
})
export class AppModule {}

// Domain events
export class OrderPlacedEvent {
  constructor(
    public readonly orderId: string,
    public readonly userId: string,
    public readonly items: OrderItem[],
    public readonly total: number,
  ) {}
}

// Event producers
@Injectable()
export class OrderService {
  constructor(private eventEmitter: EventEmitter2) {}

  async placeOrder(dto: CreateOrderDto): Promise<Order> {
    const order = await this.createOrder(dto);
    
    // Emit synchronous event
    this.eventEmitter.emit(
      'order.placed',
      new OrderPlacedEvent(order.id, order.userId, order.items, order.total)
    );
    
    // Emit async event
    this.eventEmitter.emitAsync(
      'order.notification',
      order
    );
    
    return order;
  }
}

// Event consumers
@Injectable()
export class InventoryService {
  @OnEvent('order.placed')
  async handleOrderPlaced(event: OrderPlacedEvent) {
    // Update inventory
    for (const item of event.items) {
      await this.decreaseStock(item.productId, item.quantity);
    }
  }

  @OnEvent('order.cancelled')
  async handleOrderCancelled(event: OrderCancelledEvent) {
    // Restore inventory
    for (const item of event.items) {
      await this.increaseStock(item.productId, item.quantity);
    }
  }
}

@Injectable()
export class PaymentService {
  @OnEvent('order.placed', { async: true })
  async processPayment(event: OrderPlacedEvent) {
    try {
      await this.chargeCustomer(event.userId, event.total);
      this.eventEmitter.emit('payment.successful', {
        orderId: event.orderId,
      });
    } catch (error) {
      this.eventEmitter.emit('payment.failed', {
        orderId: event.orderId,
        error: error.message,
      });
    }
  }
}
```

### FastAPI Event-Driven

```python
from typing import Dict, List, Callable, Any
import asyncio
from enum import Enum

# Event types
class EventType(Enum):
    ORDER_PLACED = "order.placed"
    ORDER_CANCELLED = "order.cancelled"
    PAYMENT_SUCCESSFUL = "payment.successful"
    PAYMENT_FAILED = "payment.failed"

# Event dispatcher
class EventDispatcher:
    def __init__(self):
        self._listeners: Dict[EventType, List[Callable]] = {}
    
    def register(self, event_type: EventType, handler: Callable):
        if event_type not in self._listeners:
            self._listeners[event_type] = []
        self._listeners[event_type].append(handler)
    
    async def dispatch(self, event_type: EventType, data: Any):
        handlers = self._listeners.get(event_type, [])
        
        # Run handlers concurrently
        await asyncio.gather(*[
            handler(data) for handler in handlers
        ])
    
    async def dispatch_sync(self, event_type: EventType, data: Any):
        handlers = self._listeners.get(event_type, [])
        
        # Run handlers sequentially
        for handler in handlers:
            await handler(data)

# Event data classes
@dataclass
class OrderPlacedEvent:
    order_id: str
    user_id: str
    items: List[OrderItem]
    total: float

# Event producers
class OrderService:
    def __init__(self, dispatcher: EventDispatcher):
        self.dispatcher = dispatcher
    
    async def place_order(self, dto: CreateOrderDto) -> Order:
        order = await self.create_order(dto)
        
        # Emit event
        event = OrderPlacedEvent(
            order_id=order.id,
            user_id=order.user_id,
            items=order.items,
            total=order.total
        )
        
        # Async dispatch (non-blocking)
        asyncio.create_task(
            self.dispatcher.dispatch(EventType.ORDER_PLACED, event)
        )
        
        return order

# Event consumers
class InventoryService:
    async def handle_order_placed(self, event: OrderPlacedEvent):
        # Update inventory
        for item in event.items:
            await self.decrease_stock(item.product_id, item.quantity)
    
    async def handle_order_cancelled(self, event: OrderCancelledEvent):
        # Restore inventory
        for item in event.items:
            await self.increase_stock(item.product_id, item.quantity)

class PaymentService:
    def __init__(self, dispatcher: EventDispatcher):
        self.dispatcher = dispatcher
    
    async def process_payment(self, event: OrderPlacedEvent):
        try:
            await self.charge_customer(event.user_id, event.total)
            await self.dispatcher.dispatch(
                EventType.PAYMENT_SUCCESSFUL,
                {"order_id": event.order_id}
            )
        except Exception as e:
            await self.dispatcher.dispatch(
                EventType.PAYMENT_FAILED,
                {"order_id": event.order_id, "error": str(e)}
            )

# Setup event handlers
dispatcher = EventDispatcher()
inventory_service = InventoryService()
payment_service = PaymentService(dispatcher)

# Register handlers
dispatcher.register(
    EventType.ORDER_PLACED,
    inventory_service.handle_order_placed
)
dispatcher.register(
    EventType.ORDER_PLACED,
    payment_service.process_payment
)
dispatcher.register(
    EventType.ORDER_CANCELLED,
    inventory_service.handle_order_cancelled
)

# Dependency injection
async def get_event_dispatcher() -> EventDispatcher:
    return dispatcher

async def get_order_service(
    dispatcher: Annotated[EventDispatcher, Depends(get_event_dispatcher)]
) -> OrderService:
    return OrderService(dispatcher)
```

## Key Pattern Differences

| Pattern | NestJS | FastAPI |
|---------|--------|---------|
| **Dependency Injection** | Full IoC container with scopes | Function-based with Depends |
| **Repository Pattern** | Class inheritance with decorators | Generic types with composition |
| **Service Layer** | Injectable classes with DI | Plain classes with manual wiring |
| **CQRS** | Built-in with @nestjs/cqrs | Manual implementation required |
| **Decorators** | Extensive decorator API | Limited, uses dependencies |
| **Event-Driven** | EventEmitter2 with decorators | Manual event dispatcher |
| **Middleware** | Class-based with interface | Function or class-based |
| **Testing** | Complex mocking with DI | Simple function mocking |

---
*Last updated: 2025-09-08*