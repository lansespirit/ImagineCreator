---
research_date: 2025-09-13
version_analyzed: "11.x"
authority_level: high
---

# Clean Architecture & Hexagonal Design in NestJS

## Overview

Clean Architecture and Hexagonal Architecture (Ports and Adapters) are architectural patterns that promote separation of concerns, testability, and maintainability in NestJS applications. These patterns have become industry standard for enterprise-grade applications in 2024-2025.

## Core Principles

### 1. Dependency Rule
- **Dependencies point inward**: Outer layers can depend on inner layers, but inner layers never depend on outer layers
- **Framework independence**: Business logic doesn't depend on NestJS-specific code
- **Database independence**: Business rules don't know about database implementation
- **UI independence**: Business logic can be tested without UI, database, or external elements

### 2. Layer Architecture

```typescript
// Domain Layer (innermost)
// Pure business logic, no framework dependencies
export class User {
  constructor(
    private readonly id: string,
    private readonly email: string,
    private readonly name: string
  ) {}
  
  // Business rules
  canPerformAction(action: string): boolean {
    // Domain logic here
    return true;
  }
}

// Application Layer
// Use cases, orchestration
export class CreateUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly emailService: IEmailService
  ) {}
  
  async execute(dto: CreateUserDto): Promise<User> {
    // Orchestrate domain logic
    const user = new User(/* ... */);
    await this.userRepository.save(user);
    await this.emailService.sendWelcome(user);
    return user;
  }
}

// Infrastructure Layer
// Framework-specific implementations
@Injectable()
export class TypeOrmUserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>
  ) {}
  
  async save(user: User): Promise<void> {
    // TypeORM specific code
  }
}

// Interface Layer (Controllers)
@Controller('users')
export class UserController {
  constructor(private readonly createUser: CreateUserUseCase) {}
  
  @Post()
  async create(@Body() dto: CreateUserDto) {
    return this.createUser.execute(dto);
  }
}
```

## Hexagonal Architecture Implementation

### Ports and Adapters Pattern

```typescript
// Port (Interface)
export interface IUserRepository {
  save(user: User): Promise<void>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
}

// Adapter (Implementation)
@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}
  
  async save(user: User): Promise<void> {
    await this.prisma.user.create({
      data: user.toPersistence()
    });
  }
  
  // Other implementations...
}

// Module Configuration
@Module({
  providers: [
    {
      provide: 'IUserRepository',
      useClass: PrismaUserRepository, // Can swap implementations
    },
    CreateUserUseCase,
  ],
})
export class UserModule {}
```

### Dependency Injection with Interfaces

Due to TypeScript's structural typing, NestJS requires tokens for interface-based DI:

```typescript
// Define injection token
export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

// Use in constructor
constructor(
  @Inject(USER_REPOSITORY) 
  private readonly userRepository: IUserRepository
) {}

// Configure in module
providers: [
  {
    provide: USER_REPOSITORY,
    useClass: TypeOrmUserRepository,
  }
]
```

## Project Structure

```
src/
├── domain/               # Enterprise Business Rules
│   ├── entities/        # Domain entities
│   ├── value-objects/   # Value objects
│   └── repositories/    # Repository interfaces
├── application/         # Application Business Rules
│   ├── use-cases/      # Use case implementations
│   ├── dtos/           # Data Transfer Objects
│   └── ports/          # Port interfaces
├── infrastructure/      # Frameworks & Drivers
│   ├── database/       # Database implementations
│   ├── http/           # HTTP adapters
│   └── messaging/      # Message queue adapters
└── presentation/        # Interface Adapters
    ├── controllers/    # REST controllers
    ├── graphql/        # GraphQL resolvers
    └── websockets/     # WebSocket gateways
```

## Best Practices (2024-2025)

### 1. Module Boundaries
- Each module should represent a bounded context
- Modules should communicate through well-defined interfaces
- Avoid circular dependencies between modules

### 2. Testing Strategy
```typescript
// Test use cases without framework dependencies
describe('CreateUserUseCase', () => {
  let useCase: CreateUserUseCase;
  let mockRepository: jest.Mocked<IUserRepository>;
  
  beforeEach(() => {
    mockRepository = createMock<IUserRepository>();
    useCase = new CreateUserUseCase(mockRepository);
  });
  
  it('should create user', async () => {
    // Test pure business logic
    const result = await useCase.execute(dto);
    expect(mockRepository.save).toHaveBeenCalled();
  });
});
```

### 3. Error Handling
- Define domain-specific exceptions
- Map domain errors to HTTP responses at the controller layer
- Keep error handling logic separate from business logic

### 4. Data Transformation
- Use mappers to convert between layers
- DTOs for external communication
- Domain models for business logic

## Common Pitfalls and Solutions

### Problem: Anemic Domain Models
**Solution**: Encapsulate business logic within domain entities rather than in services

### Problem: Framework Coupling
**Solution**: Use decorators sparingly in domain layer, isolate framework-specific code to infrastructure layer

### Problem: Complex Dependency Resolution
**Solution**: Use factory providers for complex instantiation logic

## Implementation Examples

### Educational Boilerplates (2024-2025)
- [nest-clean-architecture](https://github.com/wesleey/nest-clean-architecture)
- [nestjs-ddd-hexagonal](https://github.com/NoahWTeng/nestjs-ddd-hexagonal)
- [domain-driven-hexagon](https://github.com/Sairyss/domain-driven-hexagon)

## Key Takeaways

1. **Flexibility**: Clean architecture allows swapping implementations without affecting business logic
2. **Testability**: Business logic can be tested in isolation from frameworks
3. **Maintainability**: Clear separation of concerns makes code easier to understand and modify
4. **Scalability**: Architecture supports both monolithic and microservice deployments

## References

- NestJS Official Documentation on Custom Providers
- Domain-Driven Hexagon Guide (2024)
- Clean Architecture with NestJS - Medium Articles
- NestJS DDD DevOps Templates