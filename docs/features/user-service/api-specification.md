# User Service - API Specification

## Overview

The User Service provides comprehensive REST and GraphQL APIs for user lifecycle management, authentication, authorization, and subscription services. Operating on port 8091, it serves as the foundational authentication and user context provider for all microservices in the ImagineCreator platform.

**Service Port**: 8091 (Reserved to avoid conflicts with other projects on shared servers)

## OpenAPI Specification

```yaml
openapi: 3.0.3
info:
  title: User Service API
  description: Comprehensive user management, authentication, and subscription APIs
  version: 1.0.0
  contact:
    name: ImagineCreator Development Team
    email: dev@imaginecreator.com
servers:
  - url: http://localhost:8091/api/v1
    description: Development server
  - url: https://api.imaginecreator.com/v1/users
    description: Production server via API Gateway

security:
  - bearerAuth: []
  - apiKey: []
```

## Authentication Endpoints

### POST /auth/register
Create a new user account with email verification.

```typescript
// Request
interface RegisterRequest {
  email: string;                    // Valid email address (unique)
  password: string;                 // Min 8 chars, mixed case, numbers, symbols
  firstName: string;                // 1-100 characters
  lastName: string;                 // 1-100 characters
  acceptTerms: boolean;             // Must be true
  marketingConsent?: boolean;       // Optional marketing emails consent
  initialTier?: MembershipTier;     // Optional initial membership tier
}

// Response (201 Created)
interface RegisterResponse {
  user: UserResponseDto;
  requiresEmailVerification: boolean;
  verificationEmailSent: boolean;
  message: string;
}

// Error Responses
// 400 Bad Request - Validation errors
// 409 Conflict - Email already exists
// 429 Too Many Requests - Rate limit exceeded
```

**Business Rules:**
- Maximum 3 registration attempts per email per hour
- Email verification required before account activation
- Default Free tier assigned unless otherwise specified
- Marketing consent tracked for GDPR compliance

**Validation:**
```typescript
email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
firstName: 1-100 characters, no special chars
lastName: 1-100 characters, no special chars
```

### POST /auth/login
Authenticate user and create session with JWT tokens.

```typescript
// Request
interface LoginRequest {
  email: string;                    // User email address
  password: string;                 // User password
  rememberMe?: boolean;             // Extended session duration
  clientId?: string;                // Client application identifier
  deviceId?: string;                // Device identifier for tracking
}

// Response (200 OK)
interface LoginResponse {
  user: UserResponseDto;
  tokens: AuthTokensDto;
  sessionInfo: SessionInfoDto;
  requiresTwoFactor?: boolean;      // If 2FA enabled (future)
}

interface AuthTokensDto {
  accessToken: string;              // JWT access token (15min expiry)
  refreshToken: string;             // Refresh token (7 days expiry)
  expiresIn: number;                // Seconds until access token expires
  tokenType: string;                // "Bearer"
}

interface SessionInfoDto {
  sessionId: string;                // Unique session identifier
  deviceInfo: string;               // Parsed device information
  ipAddress: string;                // Client IP address
  location?: string;                // Geolocation if available
  expiresAt: Date;                  // Session expiration time
}

// Error Responses
// 400 Bad Request - Invalid credentials
// 401 Unauthorized - Account locked or unverified
// 423 Locked - Account temporarily locked
// 429 Too Many Requests - Rate limit exceeded
```

**Session Management:**
- Concurrent session limits based on membership tier:
  - Free: 1 session
  - Starter: 2 sessions
  - Professional: 5 sessions
  - Business: 10 sessions
  - Enterprise: Unlimited

**Security Features:**
- Failed login tracking (5 attempts = 15min lockout)
- Device fingerprinting for security monitoring
- IP-based rate limiting
- Automatic session cleanup for expired sessions

### POST /auth/refresh
Refresh access token using valid refresh token.

```typescript
// Request
interface RefreshRequest {
  refreshToken: string;             // Valid refresh token
}

// Response (200 OK)
interface RefreshResponse {
  accessToken: string;              // New JWT access token
  refreshToken: string;             // New refresh token (rotated)
  expiresIn: number;                // Seconds until expiration
}

// Error Responses
// 401 Unauthorized - Invalid or expired refresh token
// 403 Forbidden - Session invalidated
```

**Token Rotation:**
- Refresh tokens are rotated on each use
- Old refresh tokens immediately invalidated
- Access tokens expire after 15 minutes
- Refresh tokens expire after 7 days

### POST /auth/logout
Terminate current user session.

```typescript
// Request Headers
Authorization: Bearer <access_token>

// Request (Optional body for specific session)
interface LogoutRequest {
  sessionId?: string;               // Specific session to terminate
  logoutAllSessions?: boolean;      // Terminate all user sessions
}

// Response (204 No Content)
// No response body

// Error Responses
// 401 Unauthorized - Invalid token
```

**Session Cleanup:**
- Current session immediately invalidated
- Refresh token blacklisted
- Optional bulk session termination
- Audit log entry created

### POST /auth/verify-email
Verify user email address using verification token.

```typescript
// Request
interface VerifyEmailRequest {
  token: string;                    // Email verification token
  email: string;                    // User email for validation
}

// Response (200 OK)
interface VerifyEmailResponse {
  success: boolean;
  message: string;
  user: UserResponseDto;
  autoLogin?: boolean;              // If user automatically logged in
}

// Error Responses
// 400 Bad Request - Invalid or expired token
// 404 Not Found - Token not found
// 409 Conflict - Email already verified
```

### POST /auth/resend-verification
Resend email verification token.

```typescript
// Request
interface ResendVerificationRequest {
  email: string;                    // User email address
}

// Response (200 OK)
interface ResendVerificationResponse {
  success: boolean;
  message: string;
  rateLimitRemaining: number;       // Remaining resend attempts
}

// Error Responses
// 400 Bad Request - Email already verified
// 404 Not Found - User not found
// 429 Too Many Requests - Rate limit exceeded (3/hour)
```

### POST /auth/forgot-password
Initiate password reset flow.

```typescript
// Request
interface ForgotPasswordRequest {
  email: string;                    // User email address
}

// Response (200 OK) - Always returns success for security
interface ForgotPasswordResponse {
  success: boolean;
  message: string;
}
```

### POST /auth/reset-password
Reset password using reset token.

```typescript
// Request
interface ResetPasswordRequest {
  token: string;                    // Password reset token
  newPassword: string;              // New password (meets requirements)
  confirmPassword: string;          // Password confirmation
}

// Response (200 OK)
interface ResetPasswordResponse {
  success: boolean;
  message: string;
  autoLogin?: boolean;
}

// Error Responses
// 400 Bad Request - Invalid token or password mismatch
// 404 Not Found - Token not found or expired
```

## User Management Endpoints

### GET /users/profile
Get current user profile information.

```typescript
// Request Headers
Authorization: Bearer <access_token>

// Response (200 OK)
interface UserProfileResponse {
  user: UserResponseDto;
  membership: UserMembershipResponseDto;
  preferences: UserPreferencesResponseDto;
  sessions: UserSessionSummary[];
}

interface UserResponseDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  avatar?: string;
  status: UserStatus;
  role: UserRole;
  isEmailVerified: boolean;
  createdAt: Date;
  lastLoginAt?: Date;
}

interface UserMembershipResponseDto {
  tier: MembershipTier;
  tierStartDate: Date;
  tierEndDate?: Date;
  limits: ResourceLimits;
  usage: UsageMetrics;
  subscription?: UserSubscriptionResponseDto;
}

interface UserSessionSummary {
  sessionId: string;
  deviceInfo: string;
  location?: string;
  lastActivityAt: Date;
  isCurrentSession: boolean;
}
```

### PUT /users/profile
Update user profile information.

```typescript
// Request
interface UpdateProfileRequest {
  firstName?: string;               // 1-100 characters
  lastName?: string;                // 1-100 characters
  avatar?: string;                  // Valid URL
  preferences?: UpdatePreferencesRequest;
}

interface UpdatePreferencesRequest {
  language?: string;                // ISO language code
  timezone?: string;                // IANA timezone
  theme?: Theme;                    // UI theme preference
  notifications?: NotificationSettings;
  privacy?: PrivacySettings;
  currency?: string;                // ISO currency code
}

// Response (200 OK)
interface UpdateProfileResponse {
  user: UserResponseDto;
  message: string;
}

// Error Responses
// 400 Bad Request - Validation errors
// 401 Unauthorized - Invalid token
```

### POST /users/change-password
Change user password.

```typescript
// Request
interface ChangePasswordRequest {
  currentPassword: string;          // Current password for verification
  newPassword: string;              // New password (meets requirements)
  confirmPassword: string;          // Password confirmation
  logoutOtherSessions?: boolean;    // Terminate other sessions
}

// Response (200 OK)
interface ChangePasswordResponse {
  success: boolean;
  message: string;
  sessionsTerminated?: number;      // Number of other sessions terminated
}

// Error Responses
// 400 Bad Request - Current password incorrect
// 401 Unauthorized - Invalid token
```

### GET /users/sessions
Get all active user sessions.

```typescript
// Response (200 OK)
interface SessionsResponse {
  sessions: UserSessionDetailDto[];
  currentSessionId: string;
  sessionLimits: {
    current: number;
    maximum: number;
    tier: MembershipTier;
  };
}

interface UserSessionDetailDto {
  id: string;
  deviceId?: string;
  deviceInfo: string;
  userAgent?: string;
  ipAddress: string;
  location?: string;
  isActive: boolean;
  lastActivityAt: Date;
  createdAt: Date;
  expiresAt: Date;
  isCurrentSession: boolean;
}
```

### DELETE /users/sessions/{sessionId}
Terminate specific user session.

```typescript
// Path Parameters
sessionId: string                   // Session ID to terminate

// Response (204 No Content)
// No response body

// Error Responses
// 401 Unauthorized - Invalid token
// 404 Not Found - Session not found
// 403 Forbidden - Cannot terminate current session
```

### DELETE /users/sessions
Terminate all user sessions except current.

```typescript
// Response (200 OK)
interface TerminateSessionsResponse {
  sessionsTerminated: number;
  message: string;
}
```

## Subscription Management Endpoints

### GET /users/subscription
Get current user subscription details.

```typescript
// Response (200 OK)
interface SubscriptionResponse {
  membership: UserMembershipResponseDto;
  subscription?: UserSubscriptionResponseDto;
  usage: UsageMetricsResponseDto;
  availableUpgrades: SubscriptionPlan[];
}

interface UserSubscriptionResponseDto {
  id: string;
  planId: string;
  status: SubscriptionStatus;
  provider: PaymentProvider;
  amount: number;
  currency: string;
  interval: BillingInterval;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  daysUntilRenewal: number;
  paymentMethod?: PaymentMethodDetails;
  nextInvoicePreview?: InvoicePreview;
}

interface UsageMetricsResponseDto {
  current: {
    imagesGenerated: number;
    templatesCreated: number;
    storageUsedGB: number;
    apiCallsToday: number;
    concurrentGenerations: number;
  };
  limits: ResourceLimits;
  resetDate: Date;
  utilizationPercentage: Record<string, number>;
}

// Error Responses
// 401 Unauthorized - Invalid token
// 404 Not Found - No subscription found
```

### POST /users/subscription/upgrade
Upgrade user subscription tier.

```typescript
// Request
interface UpgradeSubscriptionRequest {
  planId: string;                   // Target subscription plan
  paymentProvider: PaymentProvider; // Stripe or PayPal
  paymentMethodId?: string;         // Existing payment method
  billingInterval: BillingInterval; // Monthly or Annual
  promoCode?: string;               // Optional promotional code
}

// Response (200 OK)
interface UpgradeResponse {
  subscription: UserSubscriptionResponseDto;
  paymentIntent?: PaymentIntentDto; // If payment required
  effectiveDate: Date;
  message: string;
}

interface PaymentIntentDto {
  clientSecret: string;             // For Stripe integration
  paymentIntentId: string;
  amount: number;
  currency: string;
  requiresAction: boolean;
}

// Error Responses
// 400 Bad Request - Invalid plan or payment method
// 402 Payment Required - Payment failed
// 409 Conflict - Already on target tier
```

### POST /users/subscription/cancel
Cancel user subscription.

```typescript
// Request
interface CancelSubscriptionRequest {
  reason?: string;                  // Cancellation reason
  feedback?: string;                // User feedback
  cancelImmediately?: boolean;      // Cancel now vs. end of period
}

// Response (200 OK)
interface CancelResponse {
  subscription: UserSubscriptionResponseDto;
  effectiveDate: Date;
  refundAmount?: number;            // If applicable
  message: string;
}

// Error Responses
// 400 Bad Request - No active subscription
// 409 Conflict - Already canceled
```

### GET /users/billing/history
Get user billing history and invoices.

```typescript
// Query Parameters
interface BillingHistoryQuery {
  limit?: number;                   // Max 100, default 20
  offset?: number;                  // For pagination
  startDate?: string;               // ISO date
  endDate?: string;                 // ISO date
}

// Response (200 OK)
interface BillingHistoryResponse {
  invoices: InvoiceDto[];
  payments: PaymentDto[];
  totalCount: number;
  pagination: PaginationDto;
}

interface InvoiceDto {
  id: string;
  invoiceNumber: string;
  amount: number;
  currency: string;
  status: InvoiceStatus;
  periodStart: Date;
  periodEnd: Date;
  dueDate: Date;
  paidDate?: Date;
  downloadUrl: string;
  lineItems: LineItemDto[];
}

interface PaymentDto {
  id: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  provider: PaymentProvider;
  providerId: string;
  paidDate: Date;
  paymentMethod: PaymentMethodSummary;
  refunded: boolean;
  refundAmount?: number;
}
```

### POST /users/billing/payment-methods
Add new payment method.

```typescript
// Request
interface AddPaymentMethodRequest {
  provider: PaymentProvider;
  providerPaymentMethodId: string;  // From Stripe/PayPal
  setAsDefault?: boolean;
}

// Response (201 Created)
interface PaymentMethodResponse {
  id: string;
  type: PaymentMethodType;
  details: PaymentMethodDetails;
  isDefault: boolean;
  createdAt: Date;
}

// Error Responses
// 400 Bad Request - Invalid payment method
// 409 Conflict - Payment method already exists
```

### GET /users/usage
Get detailed usage metrics and analytics.

```typescript
// Query Parameters
interface UsageQuery {
  period?: 'current' | 'last_month' | 'last_3_months' | 'last_year';
  granularity?: 'daily' | 'weekly' | 'monthly';
  metrics?: string[];               // Specific metrics to include
}

// Response (200 OK)
interface UsageResponse {
  currentPeriod: UsageMetricsResponseDto;
  historicalData: HistoricalUsageDto[];
  trends: UsageTrendsDto;
  recommendations: UsageRecommendationDto[];
}

interface HistoricalUsageDto {
  period: string;                   // Date or month
  imagesGenerated: number;
  templatesCreated: number;
  storageUsed: number;
  apiCalls: number;
  cost?: number;                    // If applicable
}

interface UsageTrendsDto {
  imagesPerMonth: TrendData;
  storageGrowth: TrendData;
  apiUsage: TrendData;
}

interface TrendData {
  current: number;
  previousPeriod: number;
  percentageChange: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}
```

## Admin Endpoints

### GET /admin/users
Get paginated list of users (Admin/SuperAdmin only).

```typescript
// Query Parameters
interface AdminUserQuery {
  page?: number;                    // Default 1
  limit?: number;                   // Max 100, default 20
  search?: string;                  // Email or name search
  status?: UserStatus;              // Filter by status
  role?: UserRole;                  // Filter by role
  tier?: MembershipTier;            // Filter by membership
  sortBy?: 'created_at' | 'last_login_at' | 'email';
  sortOrder?: 'asc' | 'desc';
  registeredAfter?: string;         // ISO date
  registeredBefore?: string;        // ISO date
}

// Response (200 OK)
interface AdminUsersResponse {
  users: AdminUserDto[];
  totalCount: number;
  pagination: PaginationDto;
  filters: ActiveFilters;
}

interface AdminUserDto {
  id: string;
  email: string;
  fullName: string;
  status: UserStatus;
  role: UserRole;
  tier: MembershipTier;
  isEmailVerified: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  sessionsCount: number;
  subscriptionStatus?: SubscriptionStatus;
  totalSpent?: number;
}

// Error Responses
// 401 Unauthorized - Invalid token
// 403 Forbidden - Insufficient permissions
```

### PUT /admin/users/{userId}/role
Update user role (Admin/SuperAdmin only).

```typescript
// Path Parameters
userId: string

// Request
interface UpdateUserRoleRequest {
  role: UserRole;
  reason: string;                   // Required for audit trail
  notifyUser?: boolean;             // Send notification
}

// Response (200 OK)
interface UpdateRoleResponse {
  user: AdminUserDto;
  previousRole: UserRole;
  auditLogId: string;
  message: string;
}

// Error Responses
// 400 Bad Request - Invalid role transition
// 403 Forbidden - Insufficient permissions
// 404 Not Found - User not found
```

### PUT /admin/users/{userId}/status
Update user account status.

```typescript
// Request
interface UpdateUserStatusRequest {
  status: UserStatus;
  reason: string;                   // Required for audit
  notifyUser?: boolean;
  temporaryUntil?: Date;            // For temporary suspensions
}

// Response (200 OK)
interface UpdateStatusResponse {
  user: AdminUserDto;
  previousStatus: UserStatus;
  auditLogId: string;
  affectedSessions: number;         // Sessions terminated if suspended
}
```

### GET /admin/analytics/users
Get user analytics and metrics.

```typescript
// Query Parameters
interface UserAnalyticsQuery {
  period: 'last_7_days' | 'last_30_days' | 'last_3_months' | 'last_year';
  metrics?: string[];               // Specific metrics
  groupBy?: 'day' | 'week' | 'month';
}

// Response (200 OK)
interface UserAnalyticsResponse {
  summary: {
    totalUsers: number;
    activeUsers: number;
    newRegistrations: number;
    churnRate: number;
    conversionRate: number;
  };
  registrationTrends: AnalyticsDataPoint[];
  loginActivity: AnalyticsDataPoint[];
  tierDistribution: TierDistributionDto[];
  topMetrics: TopMetricsDto;
}
```

## WebSocket Events

### Real-time User Updates
The service publishes real-time events via WebSocket for immediate UI updates.

```typescript
// Connection
const socket = io('ws://localhost:8091/users', {
  auth: {
    token: accessToken
  }
});

// Event Types
interface UserUpdateEvent {
  type: 'user.updated';
  userId: string;
  changes: Partial<UserResponseDto>;
  timestamp: Date;
}

interface SessionEvent {
  type: 'session.created' | 'session.terminated';
  sessionId: string;
  deviceInfo: string;
  timestamp: Date;
}

interface SubscriptionEvent {
  type: 'subscription.updated' | 'subscription.canceled';
  subscriptionId: string;
  newStatus: SubscriptionStatus;
  effectiveDate: Date;
}

interface UsageEvent {
  type: 'usage.updated';
  metric: keyof ResourceLimits;
  currentValue: number;
  limitValue: number;
  percentageUsed: number;
}

// Subscribe to events
socket.on('user:update', (event: UserUpdateEvent) => {
  // Handle user profile updates
});

socket.on('session:change', (event: SessionEvent) => {
  // Handle session changes
});

socket.on('subscription:change', (event: SubscriptionEvent) => {
  // Handle subscription updates
});

socket.on('usage:alert', (event: UsageEvent) => {
  // Handle usage limit warnings
});
```

## Error Handling

### Standard Error Response Format

```typescript
interface ErrorResponse {
  error: {
    code: string;                   // Machine-readable error code
    message: string;                // Human-readable error message
    details?: any;                  // Additional error details
    field?: string;                 // Field name for validation errors
    timestamp: Date;                // Error timestamp
    requestId: string;              // Request tracking ID
  };
}

// Error Codes
enum ErrorCodes {
  // Authentication Errors
  INVALID_CREDENTIALS = 'AUTH_001',
  ACCOUNT_LOCKED = 'AUTH_002',
  EMAIL_NOT_VERIFIED = 'AUTH_003',
  TOKEN_EXPIRED = 'AUTH_004',
  SESSION_LIMIT_EXCEEDED = 'AUTH_005',

  // Validation Errors
  INVALID_EMAIL = 'VAL_001',
  WEAK_PASSWORD = 'VAL_002',
  REQUIRED_FIELD = 'VAL_003',
  INVALID_FORMAT = 'VAL_004',

  // Business Logic Errors
  EMAIL_ALREADY_EXISTS = 'BIZ_001',
  SUBSCRIPTION_CONFLICT = 'BIZ_002',
  USAGE_LIMIT_EXCEEDED = 'BIZ_003',
  INVALID_TIER_CHANGE = 'BIZ_004',

  // System Errors
  DATABASE_ERROR = 'SYS_001',
  EXTERNAL_SERVICE_ERROR = 'SYS_002',
  RATE_LIMIT_EXCEEDED = 'SYS_003',
  MAINTENANCE_MODE = 'SYS_004'
}
```

### HTTP Status Codes

| Status Code | Description | Usage |
|-------------|-------------|-------|
| 200 | OK | Successful operation |
| 201 | Created | Resource created successfully |
| 204 | No Content | Successful operation with no response body |
| 400 | Bad Request | Invalid request data or business rule violation |
| 401 | Unauthorized | Invalid or missing authentication |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Requested resource not found |
| 409 | Conflict | Resource conflict (e.g., email already exists) |
| 422 | Unprocessable Entity | Validation errors |
| 423 | Locked | Account temporarily locked |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected server error |
| 502 | Bad Gateway | External service error |
| 503 | Service Unavailable | Service temporarily unavailable |

## Rate Limiting

### Default Rate Limits

| Endpoint Category | Limit | Window | Scope |
|-------------------|-------|---------|-------|
| Authentication | 10 requests | 1 minute | IP address |
| Registration | 3 requests | 1 hour | Email |
| Password Reset | 5 requests | 1 hour | Email |
| Profile Updates | 20 requests | 1 minute | User |
| Admin Operations | 100 requests | 1 minute | User |
| General API | 1000 requests | 1 hour | User |

### Rate Limit Headers

```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1640995200
X-RateLimit-Scope: user
```

## Data Models Summary

### Core Enumerations

```typescript
enum UserStatus {
  Pending = 'PENDING',
  Active = 'ACTIVE',
  Inactive = 'INACTIVE',
  Suspended = 'SUSPENDED',
  Deleted = 'DELETED'
}

enum UserRole {
  User = 'USER',
  Moderator = 'MODERATOR',
  Admin = 'ADMIN',
  SuperAdmin = 'SUPER_ADMIN'
}

enum MembershipTier {
  Free = 'FREE',
  Starter = 'STARTER',
  Professional = 'PROFESSIONAL',
  Business = 'BUSINESS',
  Enterprise = 'ENTERPRISE'
}

enum SubscriptionStatus {
  Active = 'ACTIVE',
  PastDue = 'PAST_DUE',
  Canceled = 'CANCELED',
  Unpaid = 'UNPAID',
  Trialing = 'TRIALING'
}

enum PaymentProvider {
  Stripe = 'STRIPE',
  PayPal = 'PAYPAL'
}
```

This comprehensive API specification provides all endpoints and data structures needed for complete user lifecycle management, authentication, and subscription services within the ImagineCreator platform.