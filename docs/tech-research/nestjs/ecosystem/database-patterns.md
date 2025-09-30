---
research_date: 2025-09-13
version_analyzed: "11.x"
authority_level: high
---

# Database Patterns in NestJS

## Overview

Database patterns in NestJS provide structured approaches to data access, ensuring maintainability, testability, and scalability. This guide covers Repository, Unit of Work, and other essential database patterns.

## Repository Pattern

### Basic Repository Implementation

```typescript
// Generic repository interface
export interface IRepository<T> {
  findAll(): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  create(entity: T): Promise<T>;
  update(id: string, entity: Partial<T>): Promise<T>;
  delete(id: string): Promise<void>;
}

// TypeORM repository implementation
@Injectable()
export class UserRepository implements IRepository<User> {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>
  ) {}

  async findAll(): Promise<User[]> {
    const entities = await this.repository.find();
    return entities.map(e => this.toDomain(e));
  }

  async findById(id: string): Promise<User | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async create(user: User): Promise<User> {
    const entity = this.toPersistence(user);
    const saved = await this.repository.save(entity);
    return this.toDomain(saved);
  }

  private toDomain(entity: UserEntity): User {
    return new User(entity.id, entity.email, entity.name);
  }

  private toPersistence(domain: User): UserEntity {
    const entity = new UserEntity();
    entity.id = domain.id;
    entity.email = domain.email;
    entity.name = domain.name;
    return entity;
  }
}
```

### Advanced Repository Features

```typescript
@Injectable()
export class AdvancedUserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>
  ) {}

  // Specification pattern
  async findBySpecification(spec: ISpecification<User>): Promise<User[]> {
    const queryBuilder = this.repository.createQueryBuilder('user');
    spec.toQuery(queryBuilder);
    return queryBuilder.getMany();
  }

  // Batch operations
  async createMany(users: User[]): Promise<User[]> {
    const entities = users.map(u => this.toPersistence(u));
    return this.repository.save(entities);
  }

  // Custom queries
  async findActiveUsersWithPosts(limit: number = 10): Promise<User[]> {
    return this.repository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.posts', 'post')
      .where('user.status = :status', { status: 'active' })
      .andWhere('post.published = :published', { published: true })
      .orderBy('user.createdAt', 'DESC')
      .limit(limit)
      .getMany();
  }

  // Soft delete support
  async softDelete(id: string): Promise<void> {
    await this.repository.softDelete(id);
  }

  async restore(id: string): Promise<void> {
    await this.repository.restore(id);
  }
}
```

## Unit of Work Pattern

### Implementation with TypeORM

```typescript
export interface IUnitOfWork {
  begin(): Promise<void>;
  commit(): Promise<void>;
  rollback(): Promise<void>;
  getRepository<T>(entity: Type<T>): Repository<T>;
}

@Injectable()
export class UnitOfWork implements IUnitOfWork {
  private queryRunner: QueryRunner;
  private repositories = new Map<string, Repository<any>>();

  constructor(private dataSource: DataSource) {}

  async begin(): Promise<void> {
    this.queryRunner = this.dataSource.createQueryRunner();
    await this.queryRunner.connect();
    await this.queryRunner.startTransaction();
  }

  async commit(): Promise<void> {
    try {
      await this.queryRunner.commitTransaction();
    } finally {
      await this.queryRunner.release();
      this.repositories.clear();
    }
  }

  async rollback(): Promise<void> {
    try {
      await this.queryRunner.rollbackTransaction();
    } finally {
      await this.queryRunner.release();
      this.repositories.clear();
    }
  }

  getRepository<T>(entity: Type<T>): Repository<T> {
    const entityName = entity.name;
    
    if (!this.repositories.has(entityName)) {
      const repository = this.queryRunner.manager.getRepository(entity);
      this.repositories.set(entityName, repository);
    }
    
    return this.repositories.get(entityName);
  }
}

// Usage in service
@Injectable()
export class OrderService {
  constructor(private unitOfWork: UnitOfWork) {}

  async createOrder(orderData: CreateOrderDto): Promise<Order> {
    await this.unitOfWork.begin();
    
    try {
      const orderRepo = this.unitOfWork.getRepository(OrderEntity);
      const inventoryRepo = this.unitOfWork.getRepository(InventoryEntity);
      
      // Create order
      const order = await orderRepo.save(orderData);
      
      // Update inventory
      for (const item of orderData.items) {
        await inventoryRepo.decrement(
          { productId: item.productId },
          'quantity',
          item.quantity
        );
      }
      
      await this.unitOfWork.commit();
      return order;
    } catch (error) {
      await this.unitOfWork.rollback();
      throw error;
    }
  }
}
```

## Data Mapper Pattern

```typescript
// Domain model
export class User {
  constructor(
    public readonly id: UserId,
    public readonly email: Email,
    public readonly profile: UserProfile,
    public readonly createdAt: Date
  ) {}
}

// Persistence model
@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column('jsonb')
  profile: any;

  @CreateDateColumn()
  createdAt: Date;
}

// Data mapper
@Injectable()
export class UserMapper {
  toDomain(entity: UserEntity): User {
    return new User(
      new UserId(entity.id),
      new Email(entity.email),
      UserProfile.fromJson(entity.profile),
      entity.createdAt
    );
  }

  toPersistence(domain: User): UserEntity {
    const entity = new UserEntity();
    entity.id = domain.id.value;
    entity.email = domain.email.value;
    entity.profile = domain.profile.toJson();
    return entity;
  }

  toDto(domain: User): UserDto {
    return {
      id: domain.id.value,
      email: domain.email.value,
      name: domain.profile.name,
      createdAt: domain.createdAt.toISOString(),
    };
  }
}
```

## Query Object Pattern

```typescript
export class UserQuery {
  private conditions: any = {};
  private orderByField?: string;
  private orderDirection?: 'ASC' | 'DESC';
  private limitValue?: number;
  private offsetValue?: number;

  withEmail(email: string): UserQuery {
    this.conditions.email = email;
    return this;
  }

  withStatus(status: UserStatus): UserQuery {
    this.conditions.status = status;
    return this;
  }

  createdAfter(date: Date): UserQuery {
    this.conditions.createdAt = MoreThan(date);
    return this;
  }

  orderBy(field: string, direction: 'ASC' | 'DESC' = 'ASC'): UserQuery {
    this.orderByField = field;
    this.orderDirection = direction;
    return this;
  }

  limit(value: number): UserQuery {
    this.limitValue = value;
    return this;
  }

  offset(value: number): UserQuery {
    this.offsetValue = value;
    return this;
  }

  build(): FindManyOptions<UserEntity> {
    const options: FindManyOptions<UserEntity> = {
      where: this.conditions,
    };

    if (this.orderByField) {
      options.order = { [this.orderByField]: this.orderDirection };
    }

    if (this.limitValue) {
      options.take = this.limitValue;
    }

    if (this.offsetValue) {
      options.skip = this.offsetValue;
    }

    return options;
  }
}

// Usage
const query = new UserQuery()
  .withStatus(UserStatus.ACTIVE)
  .createdAfter(new Date('2024-01-01'))
  .orderBy('createdAt', 'DESC')
  .limit(10);

const users = await userRepository.find(query.build());
```

## Active Record Pattern (Alternative)

```typescript
// TypeORM Active Record pattern
@Entity()
export class User extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  email: string;

  @Column()
  name: string;

  // Active Record methods
  static findByEmail(email: string): Promise<User | undefined> {
    return this.findOne({ where: { email } });
  }

  async updateName(name: string): Promise<void> {
    this.name = name;
    await this.save();
  }

  static async createUser(data: CreateUserDto): Promise<User> {
    const user = new User();
    user.email = data.email;
    user.name = data.name;
    return user.save();
  }
}

// Usage (not recommended for complex domains)
const user = await User.findByEmail('test@example.com');
await user.updateName('New Name');
```

## Database Migration Patterns

```typescript
// TypeORM migration
export class AddUserTable1234567890 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'email',
            type: 'varchar',
            isUnique: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'now()',
          },
        ],
        indices: [
          {
            name: 'IDX_USER_EMAIL',
            columnNames: ['email'],
          },
        ],
      }),
      true
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('users');
  }
}
```

## Optimistic Locking

```typescript
@Entity()
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  quantity: number;

  @VersionColumn()
  version: number;
}

@Injectable()
export class ProductService {
  async updateQuantity(id: number, quantity: number): Promise<Product> {
    const product = await this.repository.findOne({ where: { id } });
    
    if (!product) {
      throw new NotFoundException();
    }
    
    product.quantity = quantity;
    
    try {
      return await this.repository.save(product);
    } catch (error) {
      if (error.code === 'ER_LOCK_WAIT_TIMEOUT') {
        throw new ConflictException('Product was updated by another user');
      }
      throw error;
    }
  }
}
```

## Best Practices

1. **Separation of Concerns**: Keep domain logic separate from persistence
2. **Testability**: Use interfaces for easy mocking
3. **Transaction Management**: Use Unit of Work for complex operations
4. **Performance**: Implement query optimization and caching
5. **Type Safety**: Leverage TypeScript for compile-time checks

## Key Takeaways

1. **Repository Pattern**: Centralized data access logic
2. **Unit of Work**: Transaction management across repositories
3. **Data Mapper**: Clean separation between domain and persistence
4. **Query Objects**: Reusable and composable queries
5. **Migration Strategy**: Version-controlled database changes

## References

- TypeORM Documentation
- Prisma vs TypeORM Comparison
- Martin Fowler - Patterns of Enterprise Application Architecture
- Domain-Driven Design and Database Patterns