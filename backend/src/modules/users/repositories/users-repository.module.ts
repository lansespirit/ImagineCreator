import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  User,
  UserAuth,
  UserSecurity,
  UserCompliance,
  UserSession,
  UserPreferences,
  EmailVerification,
  UserMembership,
  UserSubscription,
  PaymentMethod,
  Invoice,
  UsageMetrics,
  AuditLog,
  SecurityAuditEvent,
} from '../../../database/entities';

// Repository implementations
import { UserRepository } from './user.repository';
import { UserAuthRepository } from './user-auth.repository';

/**
 * Users repository module providing data access layer
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      // Core user entities
      User,
      UserAuth,
      UserSecurity,
      UserCompliance,
      UserSession,
      UserPreferences,
      EmailVerification,
      
      // Subscription related entities
      UserMembership,
      UserSubscription,
      PaymentMethod,
      Invoice,
      UsageMetrics,
      
      // Security and audit entities
      AuditLog,
      SecurityAuditEvent,
    ]),
  ],
  providers: [
    // Repository implementations
    UserRepository,
    UserAuthRepository,
    
    // TODO: Add more repositories as needed
    // UserSecurityRepository,
    // UserSessionRepository,
    // UserPreferencesRepository,
    // EmailVerificationRepository,
    // UserMembershipRepository,
    // UserSubscriptionRepository,
    // PaymentMethodRepository,
    // InvoiceRepository,
    // UsageMetricsRepository,
    // AuditLogRepository,
    // SecurityAuditEventRepository,
  ],
  exports: [
    // Export repositories for use in services
    UserRepository,
    UserAuthRepository,
    
    // TODO: Export additional repositories as implemented
  ],
})
export class UsersRepositoryModule {}