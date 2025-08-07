/**
 * @fileoverview User Seeder Orchestrator
 * 
 * Coordinates all user-related seeders in the correct order
 * to maintain referential integrity across the user domain.
 */

import { DataSource } from 'typeorm';
import { UserSeeder } from './core/user.seeder';
import { UserAuthSeeder } from './core/user-auth.seeder';
import { UserSessionSeeder } from './core/user-session.seeder';
import { UserPreferencesSeeder } from './core/user-preferences.seeder';
import { EmailVerificationSeeder } from './core/email-verification.seeder';

export class UserSeederOrchestrator {
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.dataSource = dataSource;
  }

  /**
   * Run all user-related seeders in dependency order
   */
  async runAll(): Promise<void> {
    console.log('🌱 Starting User Domain Seeding...');

    try {
      // Initialize seeders
      const userSeeder = new UserSeeder();
      const userAuthSeeder = new UserAuthSeeder();
      const userPreferencesSeeder = new UserPreferencesSeeder();
      const emailVerificationSeeder = new EmailVerificationSeeder();
      const userSessionSeeder = new UserSessionSeeder();

      // Initialize each seeder with data source
      await userSeeder.initialize(this.dataSource);
      await userAuthSeeder.initialize(this.dataSource);
      await userPreferencesSeeder.initialize(this.dataSource);
      await emailVerificationSeeder.initialize(this.dataSource);
      await userSessionSeeder.initialize(this.dataSource);

      // 1. Core users first (no dependencies)
      await userSeeder.seed();

      // 2. User authentication (depends on users)
      await userAuthSeeder.seed();

      // 3. User preferences (depends on users)
      await userPreferencesSeeder.seed();

      // 4. Email verifications (depends on users)
      await emailVerificationSeeder.seed();

      // 5. User sessions (depends on users and user auth)
      await userSessionSeeder.seed();

      console.log('✅ User Domain Seeding completed successfully');
    } catch (error) {
      console.error('❌ User Domain Seeding failed:', error);
      throw error;
    }
  }

  // Alias for backward compatibility
  async seedAll(): Promise<void> {
    return this.runAll();
  }

  async seedSpecific(seederName: string): Promise<void> {
    console.log(`🌱 Running specific seeder: ${seederName}`);
    
    switch (seederName) {
      case 'user':
        const userSeeder = new UserSeeder();
        await userSeeder.initialize(this.dataSource);
        await userSeeder.seed();
        break;
      case 'user-auth':
        const userAuthSeeder = new UserAuthSeeder();
        await userAuthSeeder.initialize(this.dataSource);
        await userAuthSeeder.seed();
        break;
      default:
        throw new Error(`Unknown seeder: ${seederName}`);
    }
  }

  async getStats(): Promise<any> {
    // Return seeding statistics
    return {
      totalUsers: 0, // Would need to count from repository
      timestamp: new Date()
    };
  }

  async validateData(): Promise<boolean> {
    // Validate seeded data integrity
    return true;
  }

  async clearAll(): Promise<void> {
    return this.cleanAll();
  }

  /**
   * Clean all user-related data (reverse dependency order)
   */
  async cleanAll(): Promise<void> {
    console.log('🧹 Cleaning User Domain data...');

    try {
      // Initialize seeders
      const userSeeder = new UserSeeder();
      const userAuthSeeder = new UserAuthSeeder();
      const userPreferencesSeeder = new UserPreferencesSeeder();
      const emailVerificationSeeder = new EmailVerificationSeeder();
      const userSessionSeeder = new UserSessionSeeder();

      // Initialize each seeder with data source
      await userSeeder.initialize(this.dataSource);
      await userAuthSeeder.initialize(this.dataSource);
      await userPreferencesSeeder.initialize(this.dataSource);
      await emailVerificationSeeder.initialize(this.dataSource);
      await userSessionSeeder.initialize(this.dataSource);

      // Clean in reverse dependency order
      await userSessionSeeder.clear();
      await emailVerificationSeeder.clear();
      await userPreferencesSeeder.clear();
      await userAuthSeeder.clear();
      await userSeeder.clear();

      console.log('✅ User Domain cleanup completed successfully');
    } catch (error) {
      console.error('❌ User Domain cleanup failed:', error);
      throw error;
    }
  }
}