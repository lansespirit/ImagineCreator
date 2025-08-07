import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserAuth, UserPreferences, Category } from '../entities';
import { BaseSeeder } from './base.seeder';
import { DATABASE_SCHEMAS } from '../../common/constants/database.constants';
import * as bcrypt from 'bcrypt';

/**
 * Development seeder for creating sample data
 */
@Injectable()
export class DevelopmentSeeder extends BaseSeeder {
  private readonly logger = new Logger(DevelopmentSeeder.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserAuth)
    private readonly userAuthRepository: Repository<UserAuth>,
    @InjectRepository(UserPreferences)
    private readonly userPreferencesRepository: Repository<UserPreferences>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {
    super(null); // BaseSeeder will inject dataSource
  }

  async seed(): Promise<void> {
    if (!(await this.shouldSeed())) {
      return;
    }

    this.logger.log('🌱 Starting development data seeding...');

    try {
      // Set search path for multi-schema operations
      await this.setSearchPath([
        DATABASE_SCHEMAS.USER_SERVICE,
        DATABASE_SCHEMAS.TEMPLATE_SERVICE,
        'public'
      ]);

      // Seed in order of dependencies
      await this.seedCategories();
      await this.seedUsers();
      
      this.logger.log('✅ Development seeding completed successfully');
    } catch (error) {
      this.logger.error('❌ Development seeding failed:', error);
      throw error;
    }
  }

  /**
   * Seed template categories
   */
  private async seedCategories(): Promise<void> {
    this.logger.log('📁 Seeding categories...');

    const existingCount = await this.countRecords('categories', DATABASE_SCHEMAS.TEMPLATE_SERVICE);
    if (existingCount > 0) {
      this.logger.log(`Categories already exist (${existingCount}), skipping...`);
      return;
    }

    const categories = [
      {
        name: 'Art & Design',
        description: 'Creative art and design templates',
        slug: 'art-design',
        icon: '🎨',
        isActive: true,
        sortOrder: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Photography',
        description: 'Photography and photo editing templates',
        slug: 'photography',
        icon: '📸',
        isActive: true,
        sortOrder: 2,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Illustration',
        description: 'Digital illustration and artwork templates',
        slug: 'illustration',
        icon: '✏️',
        isActive: true,
        sortOrder: 3,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Concept Art',
        description: 'Concept art and character design templates',
        slug: 'concept-art',
        icon: '🖼️',
        isActive: true,
        sortOrder: 4,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Landscapes',
        description: 'Natural and urban landscape templates',
        slug: 'landscapes',
        icon: '🏞️',
        isActive: true,
        sortOrder: 5,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Portraits',
        description: 'Portrait and character photography templates',
        slug: 'portraits',
        icon: '👤',
        isActive: true,
        sortOrder: 6,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Abstract',
        description: 'Abstract and experimental art templates',
        slug: 'abstract',
        icon: '🔮',
        isActive: true,
        sortOrder: 7,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Architecture',
        description: 'Architectural visualization templates',
        slug: 'architecture',
        icon: '🏛️',
        isActive: true,
        sortOrder: 8,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    await this.categoryRepository.save(categories);
    this.logger.log(`✅ Created ${categories.length} categories`);
  }

  /**
   * Seed development users
   */
  private async seedUsers(): Promise<void> {
    this.logger.log('👥 Seeding users...');

    const existingCount = await this.countRecords('users', DATABASE_SCHEMAS.USER_SERVICE);
    if (existingCount > 0) {
      this.logger.log(`Users already exist (${existingCount}), skipping...`);
      return;
    }

    const users = [
      // Admin user
      {
        email: 'admin@imaginecreator.com',
        firstName: 'Admin',
        lastName: 'User',
        displayName: 'Admin',
        role: 'admin',
        status: 'active',
        emailVerified: true,
        emailVerifiedAt: new Date(),
        password: 'Admin123!@#',
      },
      // Test users
      {
        email: 'user1@example.com',
        firstName: 'John',
        lastName: 'Doe',
        displayName: 'John Doe',
        role: 'premium',
        status: 'active',
        emailVerified: true,
        emailVerifiedAt: new Date(),
        password: 'User123!@#',
      },
      {
        email: 'user2@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        displayName: 'Jane Smith',
        role: 'user',
        status: 'active',
        emailVerified: true,
        emailVerifiedAt: new Date(),
        password: 'User123!@#',
      },
      {
        email: 'moderator@imaginecreator.com',
        firstName: 'Moderator',
        lastName: 'User',
        displayName: 'Moderator',
        role: 'moderator',
        status: 'active',
        emailVerified: true,
        emailVerifiedAt: new Date(),
        password: 'Mod123!@#',
      },
    ];

    for (const userData of users) {
      await this.createUserWithAuth(userData);
    }

    this.logger.log(`✅ Created ${users.length} users with authentication`);
  }

  /**
   * Create user with authentication and preferences
   */
  private async createUserWithAuth(userData: any): Promise<void> {
    const { password, ...userInfo } = userData;

    // Create user
    const user = this.userRepository.create({
      ...userInfo,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    
    const savedUser = await this.userRepository.save(user);

    // Create user authentication
    const hashedPassword = await bcrypt.hash(password, 12);
    const userAuth = this.userAuthRepository.create({
      userId: savedUser.id,
      passwordHash: hashedPassword,
      passwordCreatedAt: new Date(),
      lastPasswordChange: new Date(),
      failedLoginAttempts: 0,
      twoFactorEnabled: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    
    await this.userAuthRepository.save(userAuth);

    // Create user preferences
    const userPreferences = this.userPreferencesRepository.create({
      userId: savedUser.id,
      language: 'en',
      timezone: 'UTC',
      theme: 'system',
      emailNotifications: true,
      pushNotifications: true,
      marketingEmails: false,
      weeklyDigest: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    
    await this.userPreferencesRepository.save(userPreferences);

    this.logger.debug(`Created user: ${userData.email}`);
  }

  /**
   * Clear all development data
   */
  async clearDevelopmentData(): Promise<void> {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Cannot clear data in production environment');
    }

    this.logger.log('🧹 Clearing development data...');

    // Clear in reverse dependency order
    await this.clearTable('user_preferences', DATABASE_SCHEMAS.USER_SERVICE);
    await this.clearTable('user_auth', DATABASE_SCHEMAS.USER_SERVICE);
    await this.clearTable('users', DATABASE_SCHEMAS.USER_SERVICE);
    await this.clearTable('categories', DATABASE_SCHEMAS.TEMPLATE_SERVICE);

    this.logger.log('✅ Development data cleared');
  }
}