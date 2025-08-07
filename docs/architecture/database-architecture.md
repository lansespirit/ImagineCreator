# Database Architecture Documentation

## Overview

This document outlines the implemented database architecture following microservice design principles with complete schema isolation between services.

## Architecture Evolution

### Previous Approach (DEPRECATED)
- Single shared database with cross-service foreign keys
- Monolithic entity relationships spanning multiple services
- Circular dependencies between packages
- Violation of microservice independence principles

### Current Approach (IMPLEMENTED)
- **Schema-per-Service**: Each microservice operates on its own PostgreSQL schema
- **Complete Data Isolation**: No foreign key constraints across service boundaries
- **Event-Driven Communication**: Services communicate via Kafka events, not database joins
- **Service Autonomy**: Each service can be deployed, scaled, and tested independently

## Database Configuration

### Connection Details
- **Host**: localhost (development) / production host
- **Port**: 5442
- **Database**: imagine_creator
- **User**: imagine_user
- **Schemas**: One per microservice

### Schema Structure
```sql
CREATE DATABASE imagine_creator;

-- Service-specific schemas
CREATE SCHEMA user_service;
CREATE SCHEMA ai_agent_service;
CREATE SCHEMA template_service;
CREATE SCHEMA generation_service;
CREATE SCHEMA analytics_service;
CREATE SCHEMA api_gateway;

-- Grant permissions
GRANT ALL PRIVILEGES ON SCHEMA user_service TO imagine_user;
GRANT ALL PRIVILEGES ON SCHEMA ai_agent_service TO imagine_user;
-- ... repeat for all schemas
```

## Implemented Services

### User Service Schema - PRODUCTION READY ✅

#### Core User Management (5 tables)
```sql
-- User profiles and basic information
CREATE TABLE user_service.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role VARCHAR(50) DEFAULT 'USER',
    status VARCHAR(50) DEFAULT 'PENDING',
    membership_tier VARCHAR(50) DEFAULT 'FREE',
    avatar TEXT,
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Authentication and security
CREATE TABLE user_service.user_auth (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_service.users(id),
    password_hash VARCHAR(255) NOT NULL,
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    two_factor_secret VARCHAR(255),
    backup_codes TEXT[],
    last_login TIMESTAMP,
    failed_login_attempts INTEGER DEFAULT 0,
    locked_until TIMESTAMP,
    password_reset_token VARCHAR(255),
    password_reset_expires TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Session management
CREATE TABLE user_service.user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_service.users(id),
    session_token VARCHAR(255) UNIQUE NOT NULL,
    device_info TEXT,
    ip_address INET,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMP NOT NULL,
    last_activity TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- User preferences and settings
CREATE TABLE user_service.user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_service.users(id),
    theme VARCHAR(20) DEFAULT 'light',
    language VARCHAR(10) DEFAULT 'en',
    timezone VARCHAR(50) DEFAULT 'UTC',
    notifications JSONB DEFAULT '{"email": true, "push": true, "sms": false}',
    privacy_settings JSONB DEFAULT '{"profile_visibility": "public"}',
    ai_preferences JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Email verification workflows
CREATE TABLE user_service.email_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_service.users(id),
    email VARCHAR(255) NOT NULL,
    verification_token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    verified_at TIMESTAMP,
    attempts INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);
```

#### Subscription and Billing (5 tables)
```sql
-- Membership management
CREATE TABLE user_service.user_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_service.users(id),
    tier VARCHAR(50) NOT NULL DEFAULT 'FREE',
    status VARCHAR(50) DEFAULT 'ACTIVE',
    started_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP,
    auto_renew BOOLEAN DEFAULT FALSE,
    credits_remaining INTEGER DEFAULT 10,
    credits_limit INTEGER DEFAULT 10,
    features JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Subscription management (Stripe/PayPal)
CREATE TABLE user_service.user_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_service.users(id),
    subscription_id VARCHAR(255) UNIQUE NOT NULL,
    provider VARCHAR(50) NOT NULL,
    plan_id VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    current_period_start TIMESTAMP,
    current_period_end TIMESTAMP,
    cancel_at_period_end BOOLEAN DEFAULT FALSE,
    canceled_at TIMESTAMP,
    trial_start TIMESTAMP,
    trial_end TIMESTAMP,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Payment methods
CREATE TABLE user_service.payment_methods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_service.users(id),
    provider VARCHAR(50) NOT NULL,
    provider_payment_method_id VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    card_last_four VARCHAR(4),
    card_brand VARCHAR(50),
    card_exp_month INTEGER,
    card_exp_year INTEGER,
    is_default BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT FALSE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Invoice tracking
CREATE TABLE user_service.invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_service.users(id),
    invoice_number VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    amount_cents INTEGER NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    tax_amount_cents INTEGER DEFAULT 0,
    total_amount_cents INTEGER NOT NULL,
    description TEXT,
    invoice_date TIMESTAMP DEFAULT NOW(),
    due_date TIMESTAMP,
    paid_at TIMESTAMP,
    provider VARCHAR(50),
    provider_invoice_id VARCHAR(255),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Usage metrics and quotas
CREATE TABLE user_service.usage_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_service.users(id),
    metric_type VARCHAR(100) NOT NULL,
    metric_value INTEGER DEFAULT 0,
    period_start TIMESTAMP NOT NULL,
    period_end TIMESTAMP NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW()
);
```

#### Security and Compliance (3 tables)
```sql
-- Audit logging for GDPR compliance
CREATE TABLE user_service.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES user_service.users(id),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100),
    resource_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    session_id UUID,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Security event monitoring
CREATE TABLE user_service.security_audit_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES user_service.users(id),
    event_type VARCHAR(100) NOT NULL,
    severity VARCHAR(20) DEFAULT 'info',
    description TEXT NOT NULL,
    ip_address INET,
    user_agent TEXT,
    location_data JSONB,
    risk_score INTEGER DEFAULT 0,
    resolved BOOLEAN DEFAULT FALSE,
    resolved_at TIMESTAMP,
    resolved_by UUID,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW()
);

-- User notifications
CREATE TABLE user_service.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_service.users(id),
    type VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    category VARCHAR(100) DEFAULT 'general',
    priority VARCHAR(20) DEFAULT 'normal',
    action_url TEXT,
    metadata JSONB DEFAULT '{}',
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);
```

## Service Data Independence

### Cross-Service Reference Pattern
```typescript
// ✅ CORRECT: Reference by ID only
@Entity('users')
export class User {
  @Column({ name: 'preferred_agent_id', nullable: true })
  preferredAgentId?: string;  // String reference to AI Agent service
  
  // NO entity relationship - services communicate via events
}
```

### Event-Driven Communication
```typescript
// User service emits events
await this.eventBus.emit('user.subscription.upgraded', {
  userId: user.id,
  oldTier: 'FREE',
  newTier: 'PRO',
  effectiveDate: new Date()
});

// Analytics service listens and updates metrics
@EventPattern('user.subscription.upgraded')
async handleUserUpgrade(data: UserUpgradeEvent) {
  await this.metricsService.recordSubscriptionUpgrade(data);
}
```

## Testing Strategy

### Schema Isolation Testing
Each service tests against its own schema:
```typescript
// User service test configuration
const testDataSource = new DataSource({
  type: 'postgres',
  schema: 'user_service',  // Isolated schema
  entities: [User, UserAuth, UserSession],  // Service entities only
  synchronize: true,
});
```

### Data Independence Validation
```sql
-- Verify no cross-schema foreign keys
SELECT 
  tc.table_schema,
  tc.table_name,
  ccu.table_schema as foreign_schema
FROM information_schema.table_constraints tc
JOIN information_schema.constraint_column_usage ccu 
  ON tc.constraint_name = ccu.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema != ccu.table_schema;
-- Should return 0 rows
```

## Migration Strategy

### Implementation Phases

#### Phase 1: User Service ✅ COMPLETE
- Schema created and validated
- 13 tables with complete business logic
- Full test coverage with schema isolation

#### Phase 2: Remaining Services (Planned)
1. **AI Agent Service**
   - Entities: agents, agent_configurations, agent_interactions, learning_data
   - Schema: `ai_agent_service`

2. **Template Service**
   - Entities: templates, template_versions, categories, tags, usage_stats
   - Schema: `template_service`

3. **Generation Service**
   - Entities: generation_tasks, generated_images, progress_tracking, quality_metrics
   - Schema: `generation_service`

4. **Analytics Service**
   - Entities: user_metrics, system_metrics, business_metrics, dashboards
   - Schema: `analytics_service`

5. **API Gateway**
   - Entities: routes, rate_limits, api_keys, request_logs
   - Schema: `api_gateway`

### Migration Commands
```bash
# Create all service schemas
npm run migration:create-schemas

# Migrate user service (completed)
npm run migration:user-service

# Migrate remaining services (planned)
npm run migration:ai-agent-service
npm run migration:template-service
npm run migration:generation-service
npm run migration:analytics-service
npm run migration:api-gateway
```

## Performance Considerations

### Indexing Strategy
Each service optimizes indexes for its specific query patterns:
```sql
-- User service indexes
CREATE INDEX idx_users_email ON user_service.users(email);
CREATE INDEX idx_users_status ON user_service.users(status);
CREATE INDEX idx_user_sessions_expires ON user_service.user_sessions(expires_at);
CREATE INDEX idx_audit_logs_created ON user_service.audit_logs(created_at);
```

### Query Optimization
- Service-specific query patterns
- Schema-scoped search paths
- Independent connection pools per service

### Scaling Strategy
- Per-schema read replicas
- Service-specific backup strategies
- Independent schema migrations

## Benefits Achieved

### ✅ True Microservice Independence
- Services can be deployed independently
- Database schema changes don't affect other services
- Service outages are isolated

### ✅ Data Integrity Without Coupling
- Business logic enforces referential integrity
- Event sourcing provides audit trails
- Compensating transactions handle failures

### ✅ Development Velocity
- Parallel development without database conflicts
- Clear service boundaries and responsibilities
- Simplified testing with isolated schemas

### ✅ Operational Excellence
- Independent scaling per service load
- Service-specific monitoring and alerting
- Granular backup and recovery strategies

## Conclusion

The schema-per-service architecture successfully provides true microservice data independence while maintaining data consistency through event-driven patterns. The user service implementation validates this approach with 13 tables operating in complete isolation.

This architectural pattern forms the foundation for all remaining microservices and ensures long-term maintainability and scalability of the ImagineCreator platform.