# Environment Variables Best Practices for ImagineCreator

## Overview

This document outlines the **mandatory** best practices for environment variable
management in the ImagineCreator project. Following these practices ensures type
safety, security, and consistency across all services.

## Core Principles

### 1. **Never Use Direct `process.env` Access**

❌ **PROHIBITED:**

```typescript
const port = parseInt(process.env['PORT'] || '8090', 10);
const secret = process.env['JWT_SECRET'] || 'unsafe-default';
```

✅ **REQUIRED:**

```typescript
@Injectable()
export class MyService {
  constructor(
    @InjectConfig('SERVICE_CONFIG')
    private readonly config: TypeSafeConfigService<ServiceEnv>
  ) {}

  getPort(): number {
    return this.config.get('PORT'); // Type-safe + validated
  }
}
```

### 2. **Fail Fast on Missing Variables**

Services MUST fail to start if required environment variables are missing:

```typescript
async function bootstrap() {
  try {
    // Validate environment at startup
    EnvironmentValidator.validate(
      ServiceEnvSchema,
      process.env,
      'service-name'
    );
    const app = await NestFactory.create(AppModule);
    // Continue only if validation passes
  } catch (error) {
    console.error('❌ Environment validation failed');
    process.exit(1); // Fail fast - do not start with invalid config
  }
}
```

### 3. **No Hardcoded Secrets or Unsafe Defaults**

❌ **SECURITY VIOLATION:**

```typescript
JWT_SECRET: process.env['JWT_SECRET'] || 'your-secret-key-here';
```

✅ **SECURE:**

```typescript
const JwtConfigSchema = z.object({
  JWT_SECRET: z.string().min(32), // No default - MUST be provided
});
```

## Implementation Guide

### Step 1: Define Service Schema

Create or update your service's environment schema:

```typescript
// services/my-service/src/config/env.schema.ts
import { z } from 'zod';
import {
  BaseConfigSchema,
  DatabaseConfigSchema,
  AuthConfigSchema,
} from '@imagine-creator/shared';

export const MyServiceEnvSchema = BaseConfigSchema.merge(DatabaseConfigSchema) // If database needed
  .merge(AuthConfigSchema) // If JWT needed
  .extend({
    SERVICE_NAME: z.literal('my-service'),
    PORT: z.coerce.number().default(8095),
    // Add service-specific variables
    MY_SERVICE_SPECIFIC_VAR: z.string().min(1),
  });

export type MyServiceEnv = z.infer<typeof MyServiceEnvSchema>;
```

### Step 2: Update App Module

Replace direct ConfigModule usage with type-safe configuration:

```typescript
// services/my-service/src/app.module.ts
import { TypeSafeConfigModule, CONFIG_TOKENS } from '@imagine-creator/shared';
import { MyServiceEnvSchema } from './config/env.schema';

@Module({
  imports: [
    // Replace ConfigModule.forRoot() with:
    TypeSafeConfigModule.forService('my-service', MyServiceEnvSchema),

    // Update database configuration
    TypeOrmModule.forRootAsync({
      inject: [CONFIG_TOKENS.MY_SERVICE],
      useFactory: (config: TypeSafeConfigService<MyServiceEnv>) => ({
        type: 'postgres',
        host: config.get('DB_HOST'),
        port: config.get('DB_PORT'),
        username: config.get('DB_USERNAME'), // Note: DB_USERNAME not DB_USER
        password: config.get('DB_PASSWORD'),
        database: config.get('DB_NAME'),
        synchronize: config.get('NODE_ENV') !== 'production',
        logging: config.get('NODE_ENV') === 'development',
      }),
    }),
  ],
})
export class MyServiceModule {}
```

### Step 3: Update Service Constructors

Inject type-safe configuration instead of ConfigService:

```typescript
// Before
@Injectable()
export class MyService {
  constructor(private readonly configService: ConfigService) {}

  getApiUrl(): string {
    return this.configService.get('API_URL', 'http://localhost:3000');
  }
}

// After
@Injectable()
export class MyService {
  constructor(
    @InjectConfig(CONFIG_TOKENS.MY_SERVICE)
    private readonly config: TypeSafeConfigService<MyServiceEnv>
  ) {}

  getApiUrl(): string {
    return this.config.get('API_URL'); // Type-safe, validated
  }
}
```

### Step 4: Update Bootstrap Function

Add environment validation to your main.ts:

```typescript
// services/my-service/src/main.ts
import { EnvironmentValidator } from '@imagine-creator/shared';
import { MyServiceEnvSchema } from './config/env.schema';

async function bootstrap(): Promise<void> {
  // Validate environment first
  const validatedEnv = EnvironmentValidator.validate(
    MyServiceEnvSchema,
    process.env,
    'my-service'
  );

  const app = await NestFactory.create(MyServiceModule);

  // Use validated configuration
  const port = validatedEnv.PORT;
  await app.listen(port);

  console.log(`✅ My Service running on port ${port}`);
}

bootstrap().catch(error => {
  console.error('❌ Failed to start My Service:', error);
  process.exit(1);
});
```

## Standard Environment Variables

### Required for All Services

```bash
# Service Configuration
NODE_ENV=development|testing|production|staging
PORT=8090  # Service-specific port
SERVICE_NAME=my-service
LOG_LEVEL=info|debug|warn|error|verbose
```

### Database Services

```bash
# Database Configuration (exact variable names)
DB_HOST=localhost
DB_PORT=5442
DB_USERNAME=imagine_user  # Note: DB_USERNAME not DB_USER
DB_PASSWORD=secure_password
DB_NAME=imagine_db
```

### Authentication Services

```bash
# JWT Configuration (no defaults for secrets)
JWT_SECRET=your-32-plus-character-secret-key-here
JWT_REFRESH_SECRET=your-32-plus-character-refresh-secret-here
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

### External Services

```bash
# Redis
REDIS_HOST=localhost
REDIS_PORT=6389
REDIS_PASSWORD=optional

# Kafka
KAFKA_BROKERS=localhost:9102
KAFKA_CLIENT_ID=service-name

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9010
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
```

## Migration Checklist

When migrating a service to type-safe configuration:

- [ ] Create service-specific environment schema
- [ ] Replace all `process.env` direct access
- [ ] Update app.module.ts to use TypeSafeConfigModule
- [ ] Update service constructors to inject type-safe config
- [ ] Add environment validation to bootstrap function
- [ ] Update all `DB_USER` references to `DB_USERNAME`
- [ ] Remove hardcoded fallback secrets
- [ ] Test service startup with missing variables (should fail)
- [ ] Generate .env.example for the service
- [ ] Update service documentation

## Validation Commands

```bash
# Test environment validation (should fail with missing vars)
npm run build && node dist/main.js

# Generate .env.example
npm run generate:env-example

# Validate all services
npm run validate:env
```

## Benefits

After migration, your service will have:

- ✅ **Compile-time type safety** for all environment access
- ✅ **Runtime validation** at startup
- ✅ **Consistent variable naming** across all services
- ✅ **Security** through required secret validation
- ✅ **Clear error messages** when configuration is invalid
- ✅ **No TypeScript strict mode violations**

## Security Notes

1. **Never commit secrets** to version control
2. **Always use .env.example** with placeholder values
3. **Require real secrets** - no hardcoded defaults for JWT_SECRET, passwords,
   etc.
4. **Validate at startup** - fail fast if security-critical variables are
   missing
5. **Use minimum length requirements** for secrets (32+ characters for JWT)

## Support

For questions about environment variable best practices:

1. Check this documentation first
2. Review existing service implementations (user-service as reference)
3. Consult the shared configuration schemas in `packages/shared/src/config/`

---

**Remember**: These practices are **mandatory** for all new services and must be
applied during any major refactoring of existing services.
