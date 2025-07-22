# User Service

**Complete user authentication, authorization, and subscription management service for the ImagineCreator platform.**

## Overview

The User Service provides comprehensive user lifecycle management, from registration and authentication to subscription management and role-based access control. It integrates with payment providers (Stripe, PayPal) and includes advanced features like email verification, guided tutorials, and session management.

**Service Port**: 8091 (Reserved to avoid conflicts with other projects on shared servers)

## Core Features

### Authentication & Security
- **JWT-based Authentication** with access and refresh tokens
- **Multi-session Support** with membership tier limitations
- **Email Verification** with automated workflows
- **Password Security** with bcrypt hashing and strength requirements
- **Rate Limiting** for authentication endpoints

### User Management
- **User Registration & Profile Management** with comprehensive validation
- **Role-Based Access Control (RBAC)** with granular permissions
- **User Status Management** with automated state transitions
- **Preference Management** for personalization

### Subscription & Billing
- **Hybrid Membership System** with tiers and flexible features
- **Multi-Provider Payment Integration** (Stripe, PayPal)
- **Usage Tracking & Limits** with real-time monitoring
- **Subscription Lifecycle Management** with automated billing

### Onboarding & Experience
- **Email Verification Workflow** with automated notifications
- **Guided Tutorial System** with progress tracking
- **Progressive Profile Completion** with incentives
- **Personalized Onboarding Experience** based on user preferences

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Auth Module   │    │  User Module    │    │ Billing Module  │
│                 │    │                 │    │                 │
│ ┌─────────────┐ │    │ ┌─────────────┐ │    │ ┌─────────────┐ │
│ │ JWT Strategy│ │    │ │ User Service│ │    │ │ Stripe API  │ │
│ │ Local Auth  │ │◄──►│ │ RBAC System │ │◄──►│ │ PayPal API  │ │
│ │ Refresh     │ │    │ │ Preferences │ │    │ │ Webhook     │ │
│ └─────────────┘ │    │ └─────────────┘ │    │ └─────────────┘ │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   Database      │
                    │                 │
                    │ ┌─────────────┐ │
                    │ │ User Entity │ │
                    │ │ Session     │ │
                    │ │ Subscription│ │
                    │ └─────────────┘ │
                    └─────────────────┘
```

## Documentation Structure

### Core Documentation
- **[Requirements](./requirements.md)** - Business requirements and user stories
- **[Architecture](./architecture.md)** - Technical architecture and design patterns
- **[Data Models](./data-models.md)** - Complete entity definitions and relationships
- **[API Specification](./api-specification.md)** - Complete REST API documentation

### Implementation Guides
- **[Implementation Guide](./implementation-guide.md)** - Step-by-step development guide
- **[Testing Strategy](./testing-strategy.md)** - Comprehensive testing approach
- **[Deployment Guide](./deployment-guide.md)** - Production deployment procedures

## Quick Start

### Prerequisites
- Node.js 22.17.0+
- PostgreSQL 17
- Redis 8 (for session management)
- Stripe and PayPal developer accounts

### Basic Setup
```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.user-service

# Start development server (Port 8091 - Reserved for user-service)
npm run dev:user-service
```

### Key Environment Variables
```env
# Database (Note: Use standard PostgreSQL port 5432, not 5442)
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=imagine_creator

# JWT Configuration
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Payment Providers
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...

# Email Service
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## Core Concepts

### Membership Tiers
```typescript
enum MembershipTier {
  Free = 'FREE',           // 5 images/month, basic templates
  Starter = 'STARTER',     // 50 images/month, premium templates
  Professional = 'PROFESSIONAL', // 500 images/month, all features
  Business = 'BUSINESS',   // 2000 images/month, team features
  Enterprise = 'ENTERPRISE' // Unlimited, custom integration
}
```

### User Roles & Permissions
```typescript
enum UserRole {
  User = 'USER',           // Basic user permissions
  Moderator = 'MODERATOR', // Content moderation permissions
  Admin = 'ADMIN',         // System administration
  SuperAdmin = 'SUPER_ADMIN' // Full system access
}
```

### Session Management
```typescript
interface SessionLimits {
  [MembershipTier.Free]: 1;        // Single session only
  [MembershipTier.Starter]: 2;     // Up to 2 concurrent sessions
  [MembershipTier.Professional]: 5; // Up to 5 concurrent sessions
  [MembershipTier.Business]: 10;   // Up to 10 concurrent sessions
  [MembershipTier.Enterprise]: -1; // Unlimited sessions
}
```

## API Overview

### Authentication Endpoints
- `POST /api/auth/register` - User registration with email verification
- `POST /api/auth/login` - User authentication with session creation
- `POST /api/auth/refresh` - JWT token refresh
- `POST /api/auth/logout` - Session termination
- `POST /api/auth/verify-email` - Email verification completion

### User Management Endpoints
- `GET /api/users/profile` - Get user profile with membership details
- `PUT /api/users/profile` - Update user profile and preferences
- `GET /api/users/usage` - Get current usage statistics
- `POST /api/users/change-password` - Change user password
- `DELETE /api/users/account` - Account deletion request

### Subscription Endpoints
- `GET /api/subscriptions/plans` - Available subscription plans
- `POST /api/subscriptions/subscribe` - Create new subscription
- `PUT /api/subscriptions/update` - Update existing subscription
- `POST /api/subscriptions/cancel` - Cancel subscription
- `GET /api/subscriptions/invoices` - Billing history

### Onboarding Endpoints
- `GET /api/onboarding/status` - Get onboarding progress
- `POST /api/onboarding/complete-step` - Mark tutorial step complete
- `GET /api/onboarding/tutorial` - Get guided tutorial content

## Integration Points

### Payment Providers
- **Stripe Integration** for credit card processing
- **PayPal Integration** for alternative payment methods
- **Webhook Handling** for real-time payment status updates
- **Subscription Synchronization** between providers and local database

### Email Services
- **Transactional Emails** for verification and notifications
- **Email Templates** for consistent branding
- **Email Delivery Tracking** with bounce and spam handling

### Frontend Integration
- **React Authentication Hooks** for seamless UI integration
- **Real-time User Status Updates** via WebSocket
- **Progressive Web App (PWA) Support** for mobile experiences

## Security Features

### Authentication Security
- **JWT Token Rotation** with secure refresh mechanism
- **Password Strength Validation** with customizable policies
- **Account Lockout Protection** after failed login attempts
- **Email Verification Required** for account activation

### Authorization Security
- **Role-Based Access Control** with granular permissions
- **Resource-Level Authorization** for user-owned content
- **API Rate Limiting** per user and membership tier
- **Session Security** with automatic timeout and cleanup

### Data Protection
- **Personal Data Encryption** for sensitive information
- **GDPR Compliance** with data export and deletion
- **Audit Logging** for all user actions and changes
- **Privacy Controls** with user-configurable settings

## Performance Considerations

### Scalability
- **Horizontal Scaling** support for multiple service instances
- **Database Optimization** with proper indexing strategies
- **Caching Layer** using Redis for session and user data
- **CDN Integration** for avatar and static content delivery

### Monitoring
- **Performance Metrics** for authentication and user operations
- **Error Tracking** with detailed logging and alerting
- **Usage Analytics** for subscription and feature utilization
- **Health Checks** for service availability monitoring

---

**Next Steps**: Review the detailed documentation in each section to understand the complete implementation approach.