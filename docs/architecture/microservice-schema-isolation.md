# Microservice Database Schema Isolation Guide

## Overview

This guide documents the implemented schema-per-service architecture that ensures complete data isolation between microservices while maintaining the benefits of a shared PostgreSQL instance.

## Architecture Principles

### 1. Schema Isolation
Each microservice operates on its own PostgreSQL schema:
- `user_service` - User management, authentication, billing
- `ai_agent_service` - AI agent configurations and interactions  
- `template_service` - Template management and versioning
- `generation_service` - Image generation tasks and tracking
- `analytics_service` - Metrics and analytics data
- `api_gateway` - Gateway-specific data and routing

### 2. No Cross-Service Foreign Keys
- Services reference other services **by ID only** (string/UUID)
- No database-level foreign key constraints across schemas
- Referential integrity maintained at application level
- Data consistency ensured through event-driven patterns

### 3. Event-Driven Communication
```mermaid
graph TD
    A[User Service] -->|User Created Event| B[Kafka]
    B -->|Event| C[Analytics Service]  
    B -->|Event| D[AI Agent Service]
    E[Generation Service] -->|Image Generated Event| B
    B -->|Event| A
```

## Validated Implementation: User Service

### Schema Structure
```sql
-- user_service schema contains 13 tables:
CREATE SCHEMA user_service;

-- Core user management
CREATE TABLE user_service.users (...);
CREATE TABLE user_service.user_auth (...);
CREATE TABLE user_service.user_sessions (...);
CREATE TABLE user_service.user_preferences (...);

-- Subscription and billing
CREATE TABLE user_service.user_memberships (...);
CREATE TABLE user_service.user_subscriptions (...);
CREATE TABLE user_service.payment_methods (...);
CREATE TABLE user_service.invoices (...);
CREATE TABLE user_service.usage_metrics (...);

-- Security and compliance
CREATE TABLE user_service.audit_logs (...);
CREATE TABLE user_service.security_audit_events (...);
CREATE TABLE user_service.email_verifications (...);
CREATE TABLE user_service.notifications (...);
```

### Validation Results
✅ **Complete Isolation**: User service operates independently
✅ **13 Tables Created**: All user-related functionality contained
✅ **No External Dependencies**: Zero foreign keys to other schemas
✅ **Business Logic Intact**: Authentication, billing, security all functional

## Entity Design Patterns

### Within-Service Relationships (✅ Allowed)
```typescript
// user.entity.ts
@Entity('users')
export class User {
  @OneToMany(() => UserSession, session => session.user)
  sessions!: UserSession[];  // Same service - OK
  
  @OneToOne(() => UserAuth, auth => auth.user)
  auth?: UserAuth;  // Same service - OK
}
```

### Cross-Service References (✅ Correct Pattern)
```typescript
// user.entity.ts
@Entity('users')
export class User {
  // Reference to AI Agent by ID only - no FK constraint
  @Column({ name: 'preferred_agent_id', nullable: true })
  preferredAgentId?: string;  // String reference only
  
  // NO direct entity relationship across services
  // ❌ @ManyToOne(() => AIAgent) agent?: AIAgent;  // FORBIDDEN
}
```

## Implementation Checklist

### For Each Microservice:

#### 1. Database Configuration
```typescript
// data-source.ts
export const AppDataSource = new DataSource({
  schema: 'service_name',  // Unique schema per service
  entities: [
    // Only entities belonging to this service
  ],
});
```

#### 2. Entity Import Patterns
```typescript
// ✅ Correct: Same-service entity imports
import { User } from '../core/user.entity';

// ❌ Wrong: Cross-service entity imports
import { AIAgent } from '../../ai-agent-service/entities/ai-agent.entity';
```

#### 3. Service Communication
```typescript
// ✅ Correct: Event-driven communication
await this.eventBus.emit('user.created', {
  userId: user.id,
  email: user.email,
  timestamp: new Date()
});

// ❌ Wrong: Direct database joins
const userWithAgent = await this.userRepository
  .createQueryBuilder('user')
  .leftJoin('ai_agent_service.agents', 'agent')  // FORBIDDEN
  .getMany();
```

## Testing Strategy

### Schema Isolation Testing
```typescript
// Each service tests against its own schema
beforeAll(async () => {
  const dbManager = DatabaseTestManager.getInstance();
  dbManager.setSchema('user_service');  // Service-specific schema
  dbManager.setEntities([User, UserAuth, UserSession]);  // Service entities only
  await dbManager.initialize();
});
```

### Cross-Service Integration Testing
```typescript
// Test event communication, not direct DB access
it('should emit user created event', async () => {
  const user = await userService.create(userData);
  
  // Verify event was emitted
  expect(eventBus.emit).toHaveBeenCalledWith('user.created', {
    userId: user.id,
    email: user.email
  });
});
```

## Migration Strategy

### Phase 1: User Service (✅ Complete)
- Implemented schema isolation
- Validated independent operation
- 13 tables with complete functionality

### Phase 2: Remaining Services
For each service:
1. Create dedicated schema
2. Move relevant entities to service schema
3. Remove cross-service foreign keys
4. Implement event-driven communication
5. Update tests for schema isolation

### Database Migration Script
```sql
-- Create service schemas
CREATE SCHEMA IF NOT EXISTS ai_agent_service;
CREATE SCHEMA IF NOT EXISTS template_service;
CREATE SCHEMA IF NOT EXISTS generation_service;
CREATE SCHEMA IF NOT EXISTS analytics_service;
CREATE SCHEMA IF NOT EXISTS api_gateway;

-- Grant permissions
GRANT ALL PRIVILEGES ON SCHEMA user_service TO imagine_user;
GRANT ALL PRIVILEGES ON SCHEMA ai_agent_service TO imagine_user;
-- ... repeat for all schemas
```

## Monitoring and Maintenance

### Schema Health Checks
```sql
-- Verify no cross-schema foreign keys
SELECT 
  tc.table_schema,
  tc.table_name,
  ccu.table_schema as foreign_schema,
  ccu.table_name as foreign_table
FROM information_schema.table_constraints tc
JOIN information_schema.constraint_column_usage ccu 
  ON tc.constraint_name = ccu.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema != ccu.table_schema;  -- Should return 0 rows
```

### Performance Monitoring
- Monitor per-schema query performance
- Track event message throughput
- Validate service independence during deployments

## Benefits Achieved

### ✅ Service Independence
- Each service can be deployed independently
- Database schema changes don't affect other services
- Service outages are isolated

### ✅ Data Integrity
- Business logic enforces referential integrity
- Event sourcing provides audit trail
- Compensating transactions handle failures

### ✅ Scalability
- Services can use different database optimizations
- Independent backup and recovery strategies
- Horizontal scaling per service load

### ✅ Development Velocity
- Parallel development without database conflicts
- Clear service boundaries
- Simplified testing with isolated schemas

## Conclusion

The schema-per-service architecture provides true microservice data independence while maintaining data consistency through event-driven patterns. The user service implementation validates this approach with 13 tables operating in complete isolation.

This pattern should be extended to all remaining microservices to achieve full architectural compliance and maximum service autonomy.