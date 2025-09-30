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
} from '../../../database/entities/core';

// Repository implementations
import { UserRepository } from './user.repository';
import { UserAuthRepository } from './user-auth.repository';

/**
 * Users repository module providing data access layer
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      UserAuth,
      UserSecurity,
      UserCompliance,
      UserSession,
      UserPreferences,
      EmailVerification,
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
