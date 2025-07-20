# Environment Variable Migration Checklist

## Critical Issues to Address Immediately

### 1. Database Username Variable Inconsistency

**Issue**: Schema uses `DB_USERNAME` but services use `DB_USER`

**Files requiring immediate fix:**

```bash
# Files using incorrect DB_USER (should be DB_USERNAME)
services/user-service/src/config/database.config.ts:17
services/template-service/src/config/app.config.ts:27
services/user-service/src/data-source.ts:16
services/template-service/__tests__/e2e-setup.ts:22
```

**Fix**: Global search and replace `DB_USER` → `DB_USERNAME`

### 2. Insecure Secret Defaults

**Issue**: Hardcoded JWT secret fallbacks create security vulnerabilities

**Files with security issues:**

```bash
# Remove these unsafe fallbacks
JWT_SECRET: process.env['JWT_SECRET'] || 'your-secret-key-here'
JWT_SECRET: process.env['JWT_SECRET'] || 'your-super-secret-jwt-key'
```

**Fix**: Remove all default values for secrets, ensure services fail if secrets
missing

## Service Migration Priority

### Priority 1: Critical Authentication Services

#### User Service (`services/user-service/`)

- **Status**: Partial implementation exists
- **Current Issues**: 15+ direct `process.env` accesses
- **Schema**: Use `UserServiceEnvSchema` from shared package
- **Key Changes**:
  - Replace direct env access in `config/database.config.ts`
  - Update `data-source.ts` configuration
  - Fix `DB_USER` → `DB_USERNAME` in multiple files

#### API Gateway (`services/api-gateway/`)

- **Status**: Needs full migration
- **Current Issues**: 9 direct `process.env` accesses in `gateway.config.ts`
- **Schema**: Use `ApiGatewayEnvSchema` from shared package
- **Key Changes**:
  - Replace `gateway.config.ts` with type-safe configuration
  - Update all service URL configurations
  - Implement JWT secret validation

### Priority 2: Business Logic Services

#### Template Service (`services/template-service/`)

- **Status**: Comprehensive configuration in `app.config.ts`
- **Current Issues**: 12+ direct `process.env` accesses
- **Schema**: Create `TemplateServiceEnvSchema` extending base schemas
- **Key Changes**:
  - Migrate `app.config.ts` to use TypeSafeConfigService
  - Fix `DB_USER` → `DB_USERNAME`
  - Add OpenAI configuration validation

#### Analytics Service (`services/analytics-service/`)

- **Status**: Basic configuration in `metrics.module.ts`
- **Current Issues**: 8+ direct `process.env` accesses
- **Schema**: Use `AnalyticsServiceEnvSchema` from shared package
- **Key Changes**:
  - Update database configuration in `metrics.module.ts`
  - Migrate JWT configuration
  - Add Kafka configuration validation

### Priority 3: Auxiliary Services

#### AI Agent Service (`services/ai-agent-service/`)

- **Status**: Minimal environment usage
- **Current Issues**: 2 direct `process.env` accesses
- **Schema**: Create minimal service schema
- **Key Changes**: Basic service configuration

#### Generation Service (`services/generation-service/`)

- **Status**: Basic NestJS setup
- **Current Issues**: Minimal usage
- **Schema**: Create basic service schema
- **Key Changes**: Standard service configuration

## Frontend Applications

### Next.js Apps (`apps/web/`, `apps/admin/`)

- **Current Pattern**: Using `NEXT_PUBLIC_` prefixed variables correctly
- **Status**: ✅ Following Next.js best practices
- **Action Required**: None (already following correct patterns)

## Migration Steps for Each Service

### Step 1: Pre-Migration Preparation

```bash
# 1. Fix global inconsistencies first
find services/ -name "*.ts" -exec sed -i 's/DB_USER/DB_USERNAME/g' {} \;

# 2. Remove insecure defaults
# Manual review and fix each hardcoded secret fallback

# 3. Test current state
npm run test
```

### Step 2: Service-Specific Migration

For each service (starting with Priority 1):

```bash
# 1. Update schema (if not exists)
# Create or update services/{service}/src/config/env.schema.ts

# 2. Update app module
# Replace ConfigModule with TypeSafeConfigModule in app.module.ts

# 3. Update service constructors
# Replace ConfigService injection with TypeSafeConfigService

# 4. Update bootstrap
# Add environment validation to main.ts

# 5. Test migration
cd services/{service}
npm run build
npm run test

# 6. Test failure scenarios
# Remove required env var, ensure service fails to start
```

### Step 3: Validation and Testing

```bash
# Test all services can start
npm run dev:backend

# Test with missing variables (should fail)
unset JWT_SECRET && npm run dev:backend

# Run comprehensive tests
npm run test
npm run test:services
```

## Expected Outcomes

After complete migration:

### Immediate Benefits

- **Zero TypeScript strict mode violations** from environment variable access
- **Consistent variable naming** across all services (`DB_USERNAME` everywhere)
- **Security improvement** through removal of hardcoded secret defaults
- **Runtime validation** preventing services from starting with invalid
  configuration

### Long-term Benefits

- **Type safety** for all environment variable access
- **Clear error messages** when environment is misconfigured
- **Easier debugging** and development setup
- **Standardized configuration** patterns across services
- **Prevention of future configuration-related bugs**

## Rollback Plan

If issues arise during migration:

1. **Individual Service Rollback**: Revert specific service to previous
   configuration
2. **Schema Issues**: Fall back to direct ConfigService usage temporarily
3. **Critical Failure**: Revert to previous `process.env` patterns

## Testing Strategy

### Unit Tests

- Mock TypeSafeConfigService in unit tests
- Test configuration validation logic
- Verify service behavior with different config values

### Integration Tests

- Test service startup with various environment configurations
- Verify database connections with new configuration
- Test JWT authentication with validated secrets

### E2E Tests

- Test complete service workflows with type-safe configuration
- Verify inter-service communication still works
- Test configuration validation in realistic scenarios

## Success Metrics

Migration is considered successful when:

- [ ] All services use TypeSafeConfigService exclusively
- [ ] Zero direct `process.env` access in service code
- [ ] All services fail fast with meaningful errors when required variables
      missing
- [ ] All tests pass with new configuration system
- [ ] No hardcoded secret defaults remain in codebase
- [ ] Consistent variable naming (`DB_USERNAME`, not `DB_USER`) across all
      services

---

**Timeline**: This migration should be completed incrementally over 2-3
development cycles, with Priority 1 services migrated first to establish
patterns and validate the approach.
