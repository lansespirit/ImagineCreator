# Repository Architecture Documentation

## Overview

The Repository pattern is implemented as the data access layer for the ImagineCreator backend monolith application. This provides a clean abstraction between business logic and data persistence, enabling better testability, maintainability, and adherence to SOLID principles.

## Architecture Structure

### Base Repository Layer
- **`BaseRepository<T>`**: Abstract base class providing common CRUD operations
- **`IBaseRepository<T>`**: Interface defining standard repository methods
- **Generic functionality**: Pagination, filtering, searching, soft deletes, auditing

### Domain-Specific Repositories
Each business domain has specialized repositories extending the base functionality:

#### Users Domain (`src/modules/users/repositories/`)
- **`UserRepository`**: Core user management operations
- **`UserAuthRepository`**: Authentication and security operations
- **Future repositories**: UserSession, UserPreferences, UserSecurity, etc.

#### Templates Domain (`src/modules/templates/repositories/`)
- **`TemplateRepository`**: Template management and search operations
- **Future repositories**: Category, TemplateVersion, PromptTemplate, etc.

### Repository Module Pattern
Each domain has a dedicated repository module:
- **`UsersRepositoryModule`**: Configures and exports user-related repositories
- **`TemplatesRepositoryModule`**: Configures and exports template-related repositories

## Key Features

### 1. Type-Safe Operations
All repositories are fully typed with TypeScript generics and interfaces:

```typescript
interface IUserRepository extends IBaseRepository<User> {
  findByEmail(email: string): Promise<User | null>;
  findActiveUsers(): Promise<User[]>;
}
```

### 2. Advanced Query Capabilities
- **Pagination**: Built-in pagination with metadata
- **Filtering**: Dynamic filtering with multiple operators
- **Search**: Full-text search across multiple fields
- **Relations**: Eager and lazy loading of entity relationships

### 3. Consistent Error Handling
- **NotFound errors**: Consistent error handling with meaningful messages
- **Validation**: Input validation and sanitization
- **Logging**: Comprehensive debug logging for all operations

### 4. Performance Optimizations
- **Query builders**: Complex queries using TypeORM query builders
- **Indexes**: Proper database indexing strategies
- **Caching**: Built-in query result caching
- **Connection pooling**: Efficient database connection management

## Usage Examples

### Basic CRUD Operations
```typescript
@Injectable()
export class UsersService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly userAuthRepository: UserAuthRepository,
  ) {}

  async createUser(userData: CreateUserDto): Promise<User> {
    return this.userRepository.create(userData);
  }

  async findUserByEmail(email: string): Promise<User | null> {
    return this.userRepository.findByEmail(email);
  }
}
```

### Advanced Search with Pagination
```typescript
async searchUsers(searchOptions: ISearchOptions<User>) {
  return this.userRepository.advancedSearch({
    page: 1,
    limit: 20,
    search: {
      fields: ['firstName', 'lastName', 'email'],
      term: 'john',
    },
    filters: [
      { field: 'status', operator: 'eq', value: 'active' },
      { field: 'createdAt', operator: 'gte', value: new Date('2024-01-01') },
    ],
    sortBy: 'createdAt',
    sortOrder: 'DESC',
  });
}
```

### Transaction Support
```typescript
async createUserWithAuth(userData: CreateUserDto, authData: CreateUserAuthDto): Promise<User> {
  return this.dataSource.transaction(async manager => {
    const user = await this.userRepository.create(userData);
    const userAuth = await this.userAuthRepository.create({
      ...authData,
      userId: user.id,
    });
    return user;
  });
}
```

## Database Schema Isolation

The repository layer maintains schema isolation for different service domains:

### Multi-Schema Support
- **user_service**: User management entities
- **template_service**: Template and content entities  
- **generation_service**: Image generation entities
- **ai_agent_service**: AI agent entities
- **analytics_service**: Analytics and metrics entities
- **notification_service**: Notification entities

### Schema-Aware Queries
```typescript
// Automatically uses correct schema based on entity configuration
const users = await userRepository.findMany(); // Queries user_service schema
const templates = await templateRepository.findMany(); // Queries template_service schema
```

## Testing Strategy

### Repository Testing
Each repository includes comprehensive test coverage:

```typescript
describe('UserRepository', () => {
  let userRepository: UserRepository;
  let testManager: DatabaseTestManager;

  beforeEach(async () => {
    testManager = DatabaseTestManager.getInstance();
    await testManager.initialize([User, UserAuth]);
    userRepository = new UserRepository(/* ... */);
  });

  it('should find user by email', async () => {
    const testUser = await userRepository.create({
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
    });

    const foundUser = await userRepository.findByEmail('test@example.com');
    expect(foundUser).toBeDefined();
    expect(foundUser.id).toBe(testUser.id);
  });
});
```

### Mock Repository Pattern
For service testing, repositories can be easily mocked:

```typescript
const mockUserRepository = {
  findByEmail: jest.fn(),
  create: jest.fn(),
  findById: jest.fn(),
} as jest.Mocked<UserRepository>;
```

## Performance Considerations

### Database Optimization
- **Selective loading**: Only load required fields and relations
- **Batch operations**: Use `createMany()` and `saveMany()` for bulk operations
- **Query optimization**: Use query builders for complex queries
- **Index usage**: Ensure proper database indexes for search operations

### Memory Management
- **Pagination**: Always use pagination for large result sets
- **Streaming**: Support for streaming large datasets
- **Connection pooling**: Efficient database connection management

## Extension Guidelines

### Adding New Repositories
1. Create repository interface extending `IBaseRepository<T>`
2. Implement repository class extending `BaseRepository<T>`
3. Add domain-specific methods following naming conventions
4. Include comprehensive error handling and logging
5. Create or update repository module configuration
6. Add export statements to domain index file

### Naming Conventions
- **Repository classes**: `{Entity}Repository` (e.g., `UserRepository`)
- **Repository interfaces**: `I{Entity}Repository` (e.g., `IUserRepository`)
- **Methods**: Use descriptive verbs (`findByEmail`, `updatePassword`, `deactivateUser`)

## Migration Strategy

The repository architecture supports the migration from microservices to monolith:

### Phase 1: Core Domains (Completed)
- ✅ Users domain with authentication
- ✅ Templates domain with content management

### Phase 2: Additional Domains (Pending)
- 🔄 Generation service repositories
- 🔄 AI Agents repositories  
- 🔄 Analytics repositories
- 🔄 Notifications repositories

### Phase 3: Cross-Domain Operations
- Remove Kafka event messaging
- Implement direct repository communication
- Add transaction support across domains