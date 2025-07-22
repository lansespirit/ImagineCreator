# User Service - Architecture

## System Architecture Overview

The User Service is the foundational microservice for the ImagineCreator platform, providing comprehensive user lifecycle management, authentication, authorization, and subscription services. Operating on port 8091, it serves as the critical dependency for all other microservices, ensuring secure user context propagation and centralized identity management across the entire ecosystem.

**Service Port**: 8091 (Reserved to avoid conflicts with other projects on shared servers)

## Core Architecture Pattern

### 1. Layered Service Architecture

```typescript
┌─────────────────────────────────────────────────────────────────┐
│                        Client Layer                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Web Client    │  │  Mobile Client  │  │ Service-to-Svc  │ │
│  │   (Next.js)     │  │   (React)       │  │   (Internal)    │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                         HTTPS/JWT
                              │
┌─────────────────────────────────────────────────────────────────┐
│                  API Gateway Layer (Port 8090)                 │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   JWT Auth      │  │   Rate Limiter  │  │   Load Balancer │ │
│  │   Middleware    │  │                 │  │                 │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                       Service Routing
                              │
┌─────────────────────────────────────────────────────────────────┐
│                   User Service (Port 8091)                     │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Auth Module   │  │  User Profile   │  │  Subscription   │ │
│  │                 │  │   Module        │  │    Module       │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Session       │  │  Permissions    │  │   Usage         │ │
│  │   Management    │  │   Engine        │  │   Tracking      │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  Preferences    │  │   Audit Log     │  │   Integration   │ │
│  │    Module       │  │   Service       │  │    Gateway      │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                         Data Access
                              │
┌─────────────────────────────────────────────────────────────────┐
│                      Data Layer                                │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   PostgreSQL    │  │     Redis       │  │     Kafka       │ │
│  │   (User Data)   │  │   (Sessions)    │  │   (Events)      │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                      External Services
                              │
┌─────────────────────────────────────────────────────────────────┐
│                     External Integration                       │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │     Stripe      │  │     PayPal      │  │      SMTP       │ │
│  │   (Payments)    │  │   (Payments)    │  │   (Emails)      │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Microservice Dependencies Architecture

```typescript
┌─────────────────────────────────────────────────────────────────┐
│                    Service Dependency Map                      │
│                                                                 │
│                    ┌─────────────────┐                         │
│                    │   User Service  │                         │
│                    │    (Port 8091)  │                         │
│                    └─────────────────┘                         │
│                           │    │                               │
│              ┌────────────┴────┴────────────┐                  │
│              │                              │                  │
│              ▼                              ▼                  │
│  ┌─────────────────┐                ┌─────────────────┐        │
│  │ AI Agent Service│                │Template Service │        │
│  │   (Port 8092)   │                │   (Port 8093)   │        │
│  │                 │                │                 │        │
│  │ • User Context  │                │ • User Perms    │        │
│  │ • Subscr Limits │                │ • Template Owns │        │
│  │ • Agent Access  │                │ • Tier Limits   │        │
│  └─────────────────┘                └─────────────────┘        │
│              │                              │                  │
│              └────────────┬────────────────┘                  │
│                           │                                    │
│                           ▼                                    │
│              ┌─────────────────┐                               │
│              │Generation Service│                               │
│              │   (Port 8094)   │                               │
│              │                 │                               │
│              │ • Usage Quotas  │                               │
│              │ • Gen Limits    │                               │
│              │ • Priority Queue│                               │
│              └─────────────────┘                               │
│                           │                                    │
│                           ▼                                    │
│  ┌─────────────────┐     │     ┌─────────────────┐            │
│  │Analytics Service│     │     │ Storage Service │            │
│  │   (Port 8095)   │     │     │   (Internal)    │            │
│  │                 │     │     │                 │            │
│  │ • User Analytics│     │     │ • File Access   │            │
│  │ • Role Access   │     │     │ • Storage Quotas│            │
│  │ • Privacy Data  │     │     │ • User Files    │            │
│  └─────────────────┘     │     └─────────────────┘            │
│                           │                                    │
│                           ▼                                    │
│                  ┌─────────────────┐                          │
│                  │Notification Svc │                          │
│                  │   (Internal)    │                          │
│                  │                 │                          │
│                  │ • User Prefs    │                          │
│                  │ • Contact Info  │                          │
│                  │ • Consent Mgmt  │                          │
│                  └─────────────────┘                          │
└─────────────────────────────────────────────────────────────────┘
```

## Core Modules Architecture

### 1. Authentication Module

```typescript
@Module({
  imports: [
    JwtModule.register({
      secret: configService.get<string>('JWT_SECRET'),
      signOptions: { 
        expiresIn: configService.get<string>('JWT_EXPIRES_IN'),
        algorithm: 'RS256'
      }
    }),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    TypeOrmModule.forFeature([User, UserSession])
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, LocalStrategy, JwtAuthGuard],
  exports: [AuthService, JwtAuthGuard]
})
export class AuthModule {
  // JWT-based authentication with multi-session support
  // Session management with tier-based limits
  // Password security with bcrypt hashing
  // Account lockout and security monitoring
}

interface AuthenticationFlow {
  registration: {
    steps: [
      'email_validation',
      'password_hashing', 
      'email_verification_sent',
      'account_activation'
    ];
    security: {
      passwordRequirements: 'bcrypt + strength validation';
      emailVerification: 'required within 24 hours';
      rateLimiting: '3 attempts per email per hour';
    };
  };
  
  login: {
    steps: [
      'credentials_validation',
      'account_status_check',
      'session_limit_validation',
      'jwt_token_generation',
      'session_creation'
    ];
    security: {
      failedAttempts: 'max 5, then 15min lockout';
      sessionLimits: 'tier-based concurrent limits';
      tokenExpiry: 'access: 15min, refresh: 7 days';
    };
  };
}
```

### 2. User Profile Module

```typescript
@Module({
  imports: [
    TypeOrmModule.forFeature([
      User, 
      UserMembership, 
      UserPreferences, 
      UsageMetrics
    ])
  ],
  controllers: [UserController, ProfileController],
  providers: [UserService, ProfileService, PreferencesService],
  exports: [UserService, ProfileService]
})
export class UserProfileModule {
  // Comprehensive user data management
  // Profile customization and preferences
  // Privacy settings and data control
  // User activity tracking and analytics
}

interface UserProfileArchitecture {
  userEntity: {
    core: 'id, email, names, status, role';
    security: 'password_hash, failed_attempts, locked_until';
    verification: 'email_verified_at, verification_token';
    audit: 'created_at, updated_at, last_login_at';
  };
  
  preferences: {
    ui: 'theme, language, timezone, layout';
    notifications: 'email, push, in_app settings';
    privacy: 'profile_visibility, data_sharing';
    content: 'favorite_categories, default_settings';
  };
  
  relationships: {
    membership: 'one-to-one with subscription data';
    sessions: 'one-to-many with session tracking';
    usage: 'one-to-one with metrics tracking';
  };
}
```

### 3. Subscription Management Module

```typescript
@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserMembership, 
      UserSubscription, 
      UsageMetrics
    ]),
    HttpModule
  ],
  controllers: [SubscriptionController, BillingController],
  providers: [
    SubscriptionService, 
    StripeService, 
    PayPalService,
    UsageTrackingService
  ],
  exports: [SubscriptionService, UsageTrackingService]
})
export class SubscriptionModule {
  // Multi-tier membership management
  // Payment provider integration
  // Usage tracking and limit enforcement
  // Billing and invoice management
}

interface SubscriptionArchitecture {
  membershipTiers: {
    Free: {
      limits: 'images: 5/month, sessions: 1, storage: 0.1GB';
      features: 'basic templates, standard resolution';
    };
    Starter: {
      limits: 'images: 50/month, sessions: 2, storage: 1GB';
      features: 'premium templates, HD resolution';
    };
    Professional: {
      limits: 'images: 500/month, sessions: 5, storage: 10GB';
      features: 'advanced editing, batch processing';
    };
    Business: {
      limits: 'images: 2000/month, sessions: 10, storage: 50GB';
      features: 'team collaboration, API access';
    };
    Enterprise: {
      limits: 'unlimited images, sessions, storage';
      features: 'custom integrations, priority support';
    };
  };
  
  usageTracking: {
    realTime: 'concurrent_generations, api_calls_today';
    periodic: 'monthly_images, storage_used';
    historical: 'daily_usage, monthly_trends';
  };
}
```

### 4. Session Management Module

```typescript
@Module({
  imports: [
    TypeOrmModule.forFeature([UserSession]),
    CacheModule.register({
      store: redisStore,
      host: configService.get('REDIS_HOST'),
      port: configService.get('REDIS_PORT')
    })
  ],
  controllers: [SessionController],
  providers: [SessionService, SessionCleanupService],
  exports: [SessionService]
})
export class SessionModule {
  // Multi-session support with tier limits
  // Session security and validation
  // Automatic cleanup and timeout management
  // Device tracking and management
}

interface SessionArchitecture {
  sessionLimits: {
    Free: 1;           // Single session only
    Starter: 2;        // Up to 2 concurrent sessions
    Professional: 5;   // Up to 5 concurrent sessions
    Business: 10;      // Up to 10 concurrent sessions
    Enterprise: -1;    // Unlimited sessions
  };
  
  sessionData: {
    core: 'id, user_id, refresh_token, expires_at';
    device: 'device_id, user_agent, ip_address';
    activity: 'last_activity_at, is_active';
    metadata: 'login_method, client_version';
  };
  
  security: {
    tokenRotation: 'refresh tokens rotated on use';
    deviceTracking: 'device fingerprinting enabled';
    timeoutEnforcement: 'tier-based session timeouts';
    cleanupSchedule: 'expired sessions cleaned hourly';
  };
}
```

### 5. Permissions Engine Module

```typescript
@Module({
  imports: [
    TypeOrmModule.forFeature([User, UserMembership]),
    CacheModule
  ],
  controllers: [PermissionsController],
  providers: [
    PermissionsService, 
    RoleService, 
    AccessControlService,
    PermissionsCacheService
  ],
  exports: [PermissionsService, AccessControlService]
})
export class PermissionsModule {
  // Role-based access control (RBAC)
  // Resource-level permissions
  // Membership tier enforcement
  // Permission caching for performance
}

interface PermissionsArchitecture {
  roleHierarchy: {
    SuperAdmin: 'full system access, all permissions';
    Admin: 'system management, user administration';
    Moderator: 'content moderation, user support';
    User: 'standard user operations';
  };
  
  permissionTypes: {
    system: 'MANAGE_SYSTEM, VIEW_SYSTEM_LOGS, CONFIG_SYSTEM';
    user: 'CREATE_USER, UPDATE_USER, DELETE_USER, MANAGE_ROLES';
    content: 'CREATE_TEMPLATE, MODERATE_CONTENT, PUBLISH_TEMPLATE';
    generation: 'GENERATE_IMAGE, BULK_GENERATE, PRIORITY_QUEUE';
    analytics: 'VIEW_OWN_ANALYTICS, VIEW_ALL_ANALYTICS, EXPORT_DATA';
  };
  
  tierPermissions: {
    resourceAccess: 'based on subscription tier';
    featureFlags: 'premium features per tier';
    apiLimits: 'rate limits per tier';
    storageQuotas: 'storage limits per tier';
  };
}
```

### 6. Integration Gateway Module

```typescript
@Module({
  imports: [
    HttpModule,
    KafkaModule.register({
      clientId: 'user-service',
      brokers: [configService.get('KAFKA_BROKERS')]
    })
  ],
  controllers: [IntegrationController],
  providers: [
    KafkaService, 
    EventPublisher, 
    ServiceDiscoveryService,
    HealthCheckService
  ],
  exports: [KafkaService, EventPublisher]
})
export class IntegrationModule {
  // Service-to-service communication
  // Event publishing for user updates
  // Health monitoring and service discovery
  // API versioning and backward compatibility
}

interface IntegrationArchitecture {
  eventPublishing: {
    userEvents: [
      'user.created',
      'user.updated', 
      'user.status_changed',
      'user.deleted'
    ];
    sessionEvents: [
      'session.created',
      'session.expired',
      'session.invalidated'
    ];
    membershipEvents: [
      'membership.upgraded',
      'membership.downgraded',
      'membership.renewed',
      'membership.cancelled'
    ];
  };
  
  serviceIntegration: {
    apiGateway: 'authentication and user context';
    aiAgent: 'user permissions and subscription limits';
    template: 'user roles and template ownership';
    generation: 'usage quotas and priority access';
    analytics: 'user data for analytics and reporting';
    storage: 'file ownership and storage quotas';
    notification: 'user preferences and contact info';
  };
}
```

## Data Architecture

### 1. Database Schema Design

```sql
-- Core user management tables optimized for high performance

-- Users table with comprehensive indexing
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    avatar VARCHAR(500),
    status user_status_enum DEFAULT 'PENDING',
    role user_role_enum DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP,
    email_verified_at TIMESTAMP,
    email_verification_token VARCHAR(255),
    email_verification_expires TIMESTAMP,
    password_reset_token VARCHAR(255), 
    password_reset_expires TIMESTAMP,
    failed_login_attempts INTEGER DEFAULT 0,
    locked_until TIMESTAMP
);

-- Performance indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at);
CREATE INDEX idx_users_last_login ON users(last_login_at);

-- User sessions with device tracking
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    refresh_token VARCHAR(255) UNIQUE NOT NULL,
    device_id VARCHAR(255),
    user_agent VARCHAR(500),
    ip_address INET,
    location VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMP NOT NULL,
    last_activity_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB DEFAULT '{}'
);

CREATE INDEX idx_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_sessions_expires_at ON user_sessions(expires_at);
CREATE INDEX idx_sessions_active ON user_sessions(is_active);
CREATE INDEX idx_sessions_refresh_token ON user_sessions(refresh_token);

-- Membership and subscription management
CREATE TABLE user_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tier membership_tier_enum DEFAULT 'FREE',
    tier_start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    tier_end_date TIMESTAMP,
    custom_limits JSONB DEFAULT '{}',
    auto_renew BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_memberships_user_id ON user_memberships(user_id);
CREATE INDEX idx_memberships_tier ON user_memberships(tier);
CREATE INDEX idx_memberships_end_date ON user_memberships(tier_end_date);
```

### 2. Caching Strategy

```typescript
interface CachingArchitecture {
  userAuthentication: {
    key: 'auth:user:{userId}';
    data: 'user status, role, membership tier';
    ttl: '15 minutes (matches JWT expiry)';
    invalidation: 'on user status change';
  };
  
  sessionValidation: {
    key: 'session:{sessionId}';
    data: 'session validity, user context';
    ttl: '5 minutes';
    invalidation: 'on session update/logout';
  };
  
  permissionCache: {
    key: 'perms:user:{userId}';
    data: 'effective permissions, role data';
    ttl: '30 minutes';
    invalidation: 'on role/membership change';
  };
  
  usageLimits: {
    key: 'limits:user:{userId}';
    data: 'current usage, tier limits';
    ttl: '1 minute (high frequency updates)';
    invalidation: 'on usage increment';
  };
}
```

### 3. Event-Driven Architecture

```typescript
interface EventArchitecture {
  publishedEvents: {
    // Critical events that other services depend on
    'user.created': {
      payload: 'userId, email, role, membershipTier';
      consumers: 'analytics, notification services';
    };
    'user.membership.changed': {
      payload: 'userId, oldTier, newTier, effectiveDate';
      consumers: 'all services for quota updates';
    };
    'user.status.changed': {
      payload: 'userId, oldStatus, newStatus';
      consumers: 'api-gateway, all services';
    };
    'user.session.invalidated': {
      payload: 'userId, sessionId, reason';
      consumers: 'api-gateway for immediate logout';
    };
  };
  
  consumedEvents: {
    // Events from other services that affect user data
    'billing.subscription.updated': {
      source: 'payment providers';
      action: 'update membership tier';
    };
    'analytics.usage.reported': {
      source: 'analytics service';
      action: 'update usage metrics';
    };
  };
}
```

## Security Architecture

### 1. Authentication Security

```typescript
interface AuthenticationSecurity {
  jwtImplementation: {
    algorithm: 'RS256 with key rotation';
    accessTokenExpiry: '15 minutes';
    refreshTokenExpiry: '7 days';
    tokenRotation: 'refresh tokens rotated on use';
    keyManagement: 'external secret management';
  };
  
  passwordSecurity: {
    hashing: 'bcrypt with adaptive cost (12 rounds minimum)';
    requirements: 'min 8 chars, mixed case, numbers, symbols';
    breachProtection: 'integration with HaveIBeenPwned API';
    historyPrevention: 'last 12 passwords stored';
  };
  
  accountProtection: {
    rateLimiting: '5 failed attempts = 15min lockout';
    progressiveLockout: 'exponential backoff for repeat offenders';
    bruteForceProtection: 'IP-based blocking after multiple account attempts';
    deviceFingerprinting: 'suspicious device detection';
  };
}
```

### 2. Data Protection

```typescript
interface DataProtectionSecurity {
  dataEncryption: {
    atRest: 'AES-256 for sensitive user data';
    inTransit: 'TLS 1.3 for all communications';
    keyManagement: 'external HSM integration';
    fieldLevel: 'PII fields encrypted individually';
  };
  
  accessControl: {
    principleOfLeastPrivilege: 'minimum required permissions only';
    resourceLevelSecurity: 'user can only access own data';
    adminAccess: 'separate admin interface with enhanced security';
    auditLogging: 'all data access logged with user attribution';
  };
  
  privacyCompliance: {
    gdprCompliance: 'right to access, rectify, erase, portability';
    dataRetention: 'automated cleanup of expired data';
    consentManagement: 'granular consent tracking';
    anonymization: 'personal data anonymization for analytics';
  };
}
```

## Performance Architecture

### 1. Scalability Design

```typescript
interface ScalabilityArchitecture {
  horizontalScaling: {
    statelessDesign: 'no server-side session state';
    loadBalancing: 'round-robin with health checks';
    autoScaling: 'CPU and memory-based scaling rules';
    maxInstances: '20 instances for high availability';
  };
  
  databaseOptimization: {
    readReplicas: 'separate read replicas for analytics';
    connectionPooling: 'optimized connection pool sizes';
    queryOptimization: 'comprehensive indexing strategy';
    partitioning: 'user data partitioned by creation date';
  };
  
  cacheStrategy: {
    distributedCache: 'Redis cluster for session data';
    applicationCache: 'in-memory caching for frequently accessed data';
    cacheWarming: 'proactive cache population';
    coherence: 'cache invalidation on data updates';
  };
}
```

### 2. Performance Metrics

```typescript
interface PerformanceTargets {
  responseTime: {
    authentication: '<100ms for login/token validation';
    userProfile: '<50ms for profile data retrieval';
    permissions: '<25ms for permission checks';
    sessionValidation: '<10ms with caching';
  };
  
  throughput: {
    authentication: '1000+ login requests/second';
    tokenValidation: '10000+ validations/second';
    profileQueries: '5000+ queries/second';
    concurrentSessions: '100000+ active sessions';
  };
  
  availability: {
    uptime: '99.9% availability (8.77 hours/year downtime)';
    failover: 'automatic failover within 30 seconds';
    dataConsistency: 'eventual consistency for non-critical data';
    backupRecovery: '< 4 hour RTO, < 1 hour RPO';
  };
}
```

## Monitoring and Observability

### 1. Metrics Collection

```typescript
interface MonitoringArchitecture {
  businessMetrics: {
    userGrowth: 'new registrations, activations, churn';
    authentication: 'login success/failure rates, session metrics';
    subscriptions: 'tier distribution, upgrade/downgrade rates';
    usage: 'feature utilization, API usage patterns';
  };
  
  technicalMetrics: {
    performance: 'response times, throughput, error rates';
    infrastructure: 'CPU, memory, disk, network utilization';
    database: 'query performance, connection pool health';
    cache: 'hit/miss ratios, memory utilization';
  };
  
  securityMetrics: {
    authentication: 'failed login attempts, locked accounts';
    access: 'permission denials, suspicious activity';
    compliance: 'data access patterns, privacy violations';
    incidents: 'security event detection and response';
  };
}
```

### 2. Health Monitoring

```typescript
interface HealthMonitoring {
  healthChecks: {
    basic: '/health - service availability';
    detailed: '/health/detailed - dependency status';
    readiness: '/health/ready - ready to accept traffic';
    liveness: '/health/live - service is running correctly';
  };
  
  dependencies: {
    database: 'PostgreSQL connection and query performance';
    cache: 'Redis connectivity and response time';
    external: 'payment providers, email service availability';
    messaging: 'Kafka broker connectivity and lag';
  };
  
  alerting: {
    critical: 'service down, database unreachable';
    warning: 'high error rates, slow response times';
    info: 'deployment notifications, scheduled maintenance';
    escalation: 'automated escalation for unresolved critical alerts';
  };
}
```

This comprehensive architecture provides the foundation for a robust, scalable, and secure User Service that can effectively support all microservice dependencies while maintaining high performance and availability standards. The modular design ensures maintainability and allows for future enhancements and integrations.