/**
 * @fileoverview User Seeders Integration Test
 *
 * Tests the user database seeders to ensure they create valid data
 * with proper relationships and business logic.
 */

import { DataSource } from 'typeorm';
import { UserSeederOrchestrator } from '../seeds/user-seeder-orchestrator';
import { User } from '../entities/core/user.entity';
import { UserAuth } from '../entities/core/user-auth.entity';
import { UserSession } from '../entities/core/user-session.entity';
import { UserPreferences } from '../entities/core/user-preferences.entity';
import { EmailVerification } from '../entities/core/email-verification.entity';

describe('User Seeders Integration', () => {
  let dataSource: DataSource;
  let orchestrator: UserSeederOrchestrator;

  beforeAll(async () => {
    // Create test database connection
    dataSource = new DataSource({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5442'),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
      database: process.env.DB_TEST_DATABASE || 'imaginecreator_test',
      entities: [User, UserAuth, UserSession, UserPreferences, EmailVerification],
      synchronize: true, // For testing, create tables automatically
      dropSchema: true, // Clean start for each test run
      logging: false,
    });

    await dataSource.initialize();
    orchestrator = new UserSeederOrchestrator(dataSource);
  });

  afterAll(async () => {
    if (dataSource?.isInitialized) {
      await dataSource.destroy();
    }
  });

  beforeEach(async () => {
    // Clear all data before each test
    await orchestrator.clearAll();
  });

  describe('UserSeederOrchestrator', () => {
    test('should seed all user entities successfully', async () => {
      // Run all seeders
      await orchestrator.seedAll();

      // Get statistics
      const stats = await orchestrator.getStats();

      // Verify that data was created
      expect(stats.users).toBeGreaterThan(0);
      expect(stats.userAuth).toBeGreaterThan(0);
      expect(stats.userPreferences).toBeGreaterThan(0);
      expect(stats.userSessions).toBeGreaterThan(0);
      expect(stats.emailVerifications).toBeGreaterThan(0);

      // Verify one-to-one relationships
      expect(stats.users).toBe(stats.userAuth);
      expect(stats.users).toBe(stats.userPreferences);

      console.log('📊 Seeding stats:', stats);
    }, 30000); // 30 second timeout for seeding

    test('should validate data integrity after seeding', async () => {
      await orchestrator.seedAll();

      const validation = await orchestrator.validateData();

      expect(validation.isValid).toBe(true);
      expect(validation.issues).toHaveLength(0);

      if (validation.issues.length > 0) {
        console.log('❌ Validation issues:', validation.issues);
      }
    });

    test('should create admin users with correct roles', async () => {
      await orchestrator.seedAll();

      const adminUsers = await dataSource.getRepository(User).find({
        where: { role: 'ADMIN' },
      });

      expect(adminUsers).toHaveLength(1);
      expect(adminUsers[0].email).toBe('admin@imaginecreator.com');
      expect(adminUsers[0].status).toBe('ACTIVE');
      expect(adminUsers[0].emailVerified).toBe(true);
    });

    test('should create user authentication data with proper security', async () => {
      await orchestrator.seedAll();

      const userAuths = await dataSource.getRepository(UserAuth).find();

      // All users should have auth records
      expect(userAuths.length).toBeGreaterThan(0);

      // Check that passwords are hashed
      for (const auth of userAuths) {
        expect(auth.passwordHash).toBeDefined();
        expect(auth.passwordHash.length).toBeGreaterThan(50); // bcrypt hashes are long
        expect(auth.passwordHash).not.toBe('TestPassword123!'); // Should be hashed, not plain

        // Security settings should be present
        expect(auth.maxFailedAttempts).toBeGreaterThan(0);
        expect(auth.lockoutDuration).toBeGreaterThan(0);
        expect(auth.passwordPolicy).toBeDefined();
      }
    });

    test('should create user preferences with valid notification settings', async () => {
      await orchestrator.seedAll();

      const preferences = await dataSource.getRepository(UserPreferences).find();

      expect(preferences.length).toBeGreaterThan(0);

      for (const pref of preferences) {
        // Validate notification settings structure
        expect(pref.emailNotifications).toBeDefined();
        expect(pref.pushNotifications).toBeDefined();
        expect(pref.inAppNotifications).toBeDefined();

        // Check that all notification types are present
        const emailTypes = pref.emailNotifications.types;
        expect(Object.keys(emailTypes).length).toBeGreaterThan(30); // We have 34 notification types

        // Privacy settings should be present
        expect(pref.privacySettings).toBeDefined();
        expect(pref.privacySettings.dataProcessingConsent).toBeDefined();
        expect(pref.privacySettings.cookieConsent).toBeDefined();

        // Essential consent should always be true
        expect(pref.privacySettings.dataProcessingConsent.essential).toBe(true);
        expect(pref.privacySettings.cookieConsent.essential).toBe(true);
      }
    });

    test('should create user sessions with proper device and location data', async () => {
      await orchestrator.seedAll();

      const sessions = await dataSource.getRepository(UserSession).find();

      expect(sessions.length).toBeGreaterThan(0);

      for (const session of sessions) {
        // Device info should be complete
        expect(session.deviceInfo).toBeDefined();
        expect(session.deviceInfo.type).toMatch(/^(desktop|mobile|tablet)$/);
        expect(session.deviceInfo.os).toBeDefined();
        expect(session.deviceInfo.browser).toBeDefined();

        // Location should be present
        expect(session.location).toBeDefined();
        expect(session.ipAddress).toMatch(/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/); // IP format

        // Risk score should be between 0 and 1
        expect(session.riskScore).toBeGreaterThanOrEqual(0);
        expect(session.riskScore).toBeLessThanOrEqual(1);

        // Security flags should be an array
        expect(Array.isArray(session.securityFlags)).toBe(true);
      }
    });

    test('should create email verifications with proper token generation', async () => {
      await orchestrator.seedAll();

      const verifications = await dataSource.getRepository(EmailVerification).find();

      expect(verifications.length).toBeGreaterThan(0);

      for (const verification of verifications) {
        // Token should be present and properly formatted
        expect(verification.token).toBeDefined();
        expect(verification.token.length).toBeGreaterThan(16);
        expect(/^[a-f0-9]+$/i.test(verification.token)).toBe(true); // Hex format

        // Expiration should be in the future for pending verifications
        if (!verification.verifiedAt) {
          expect(verification.expiresAt).toBeDefined();
        }

        // Attempts should not exceed max attempts
        expect(verification.attempts).toBeLessThanOrEqual(verification.maxAttempts);

        // Type should be valid
        expect([
          'EMAIL_VERIFICATION',
          'PASSWORD_RESET',
          'EMAIL_CHANGE',
          'TWO_FACTOR_SETUP',
        ]).toContain(verification.type);
      }
    });

    test('should handle partial seeding correctly', async () => {
      // Seed only users and auth
      await orchestrator.seedSpecific(['users', 'auth']);

      const userCount = await dataSource.getRepository(User).count();
      const authCount = await dataSource.getRepository(UserAuth).count();
      const preferencesCount = await dataSource.getRepository(UserPreferences).count();

      expect(userCount).toBeGreaterThan(0);
      expect(authCount).toBe(userCount);
      expect(preferencesCount).toBe(0); // Should not be seeded
    });

    test('should clear all data correctly', async () => {
      // First seed data
      await orchestrator.seedAll();

      const statsBefore = await orchestrator.getStats();
      expect(statsBefore.total).toBeGreaterThan(0);

      // Then clear it
      await orchestrator.clearAll();

      const statsAfter = await orchestrator.getStats();
      expect(statsAfter.users).toBe(0);
      expect(statsAfter.userAuth).toBe(0);
      expect(statsAfter.userPreferences).toBe(0);
      expect(statsAfter.userSessions).toBe(0);
      expect(statsAfter.emailVerifications).toBe(0);
    });
  });

  describe('Data Quality Validation', () => {
    beforeEach(async () => {
      await orchestrator.seedAll();
    });

    test('should create users with valid membership tier distribution', async () => {
      const users = await dataSource.getRepository(User).find();

      const tierCounts = users.reduce(
        (acc, user) => {
          acc[user.membershipTier] = (acc[user.membershipTier] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>
      );

      // Should have users in all tiers
      expect(tierCounts.FREE).toBeGreaterThan(0);
      expect(tierCounts.PROFESSIONAL).toBeGreaterThan(0);
      expect(tierCounts.BUSINESS).toBeGreaterThan(0);
      expect(tierCounts.ENTERPRISE).toBeGreaterThan(0);

      console.log('📊 Membership tier distribution:', tierCounts);
    });

    test('should create realistic email verification patterns', async () => {
      const verifications = await dataSource.getRepository(EmailVerification).find();
      const users = await dataSource.getRepository(User).find();

      const verifiedUsers = users.filter(u => u.emailVerified);
      const unverifiedUsers = users.filter(u => !u.emailVerified);

      // Verified users should have completed verification records
      const completedVerifications = verifications.filter(v => v.verifiedAt !== null);
      expect(completedVerifications.length).toBeGreaterThanOrEqual(verifiedUsers.length);

      // Unverified users should have pending verification records
      const pendingVerifications = verifications.filter(
        v => v.verifiedAt === null && v.type === 'EMAIL_VERIFICATION'
      );
      expect(pendingVerifications.length).toBeGreaterThanOrEqual(unverifiedUsers.length);
    });

    test('should create appropriate session patterns for user activity', async () => {
      const sessions = await dataSource.getRepository(UserSession).find();
      const activeUsers = await dataSource.getRepository(User).find({
        where: { status: 'ACTIVE' },
      });

      // Active users should have sessions
      const usersWithSessions = new Set(sessions.map(s => s.userId));
      const activeUserIds = new Set(activeUsers.map(u => u.id));

      // Most active users should have at least one session
      const activeUsersWithSessions = Array.from(activeUserIds).filter(id =>
        usersWithSessions.has(id)
      );

      expect(activeUsersWithSessions.length).toBeGreaterThan(activeUsers.length * 0.8);
    });
  });
});
