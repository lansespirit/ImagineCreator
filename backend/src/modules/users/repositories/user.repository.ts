import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOneOptions } from 'typeorm';
import { User } from '../../../database/entities';
import { BaseRepository } from '../../common/repositories/base.repository';

/**
 * User repository interface with domain-specific methods
 */
export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;
  findByEmailOrFail(email: string): Promise<User>;
  findActiveUsers(): Promise<User[]>;
  findByStatus(status: string): Promise<User[]>;
  updateLastLogin(userId: string): Promise<void>;
  findUsersWithPreferences(): Promise<User[]>;
  countByStatus(status: string): Promise<number>;
  findUserWithSessions(userId: string): Promise<User | null>;
  findUserWithSubscription(userId: string): Promise<User | null>;
  searchUsersByName(searchTerm: string): Promise<User[]>;
  findUsersCreatedBetween(startDate: Date, endDate: Date): Promise<User[]>;
  findUsersByRole(role: string): Promise<User[]>;
  deactivateUser(userId: string): Promise<User>;
  activateUser(userId: string): Promise<User>;
  updateEmailVerificationStatus(userId: string, verified: boolean): Promise<User>;
}

/**
 * User repository implementation
 */
@Injectable()
export class UserRepository extends BaseRepository<User> implements IUserRepository {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {
    super(userRepository, User);
  }

  /**
   * Find user by email address
   */
  async findByEmail(email: string): Promise<User | null> {
    this.logger.debug(`Finding user by email: ${email}`);
    
    return this.findOne({
      where: { email: email.toLowerCase() },
    });
  }

  /**
   * Find user by email address or throw error
   */
  async findByEmailOrFail(email: string): Promise<User> {
    const user = await this.findByEmail(email);
    
    if (!user) {
      throw new Error(`User with email ${email} not found`);
    }
    
    return user;
  }

  /**
   * Find all active users
   */
  async findActiveUsers(): Promise<User[]> {
    this.logger.debug('Finding active users');
    
    return this.findMany({
      where: { 
        status: 'active',
        isDeleted: false,
      },
    });
  }

  /**
   * Find users by status
   */
  async findByStatus(status: string): Promise<User[]> {
    this.logger.debug(`Finding users by status: ${status}`);
    
    return this.findMany({
      where: { status },
    });
  }

  /**
   * Update user's last login timestamp
   */
  async updateLastLogin(userId: string): Promise<void> {
    this.logger.debug(`Updating last login for user: ${userId}`);
    
    await this.updateById(userId, {
      lastLoginAt: new Date(),
    });
  }

  /**
   * Find users with their preferences loaded
   */
  async findUsersWithPreferences(): Promise<User[]> {
    this.logger.debug('Finding users with preferences');
    
    return this.findMany({
      relations: ['preferences'],
    });
  }

  /**
   * Count users by status
   */
  async countByStatus(status: string): Promise<number> {
    this.logger.debug(`Counting users by status: ${status}`);
    
    return this.count({
      where: { status },
    });
  }

  /**
   * Find user with active sessions
   */
  async findUserWithSessions(userId: string): Promise<User | null> {
    this.logger.debug(`Finding user with sessions: ${userId}`);
    
    return this.findOne({
      where: { id: userId },
      relations: ['sessions'],
    });
  }

  /**
   * Find user with subscription information
   */
  async findUserWithSubscription(userId: string): Promise<User | null> {
    this.logger.debug(`Finding user with subscription: ${userId}`);
    
    return this.findOne({
      where: { id: userId },
      relations: ['subscription', 'membership'],
    });
  }

  /**
   * Search users by name (first name, last name, or display name)
   */
  async searchUsersByName(searchTerm: string): Promise<User[]> {
    this.logger.debug(`Searching users by name: ${searchTerm}`);
    
    const queryBuilder = this.createQueryBuilder('user');
    
    queryBuilder
      .where('user.firstName ILIKE :searchTerm', { searchTerm: `%${searchTerm}%` })
      .orWhere('user.lastName ILIKE :searchTerm', { searchTerm: `%${searchTerm}%` })
      .orWhere('user.displayName ILIKE :searchTerm', { searchTerm: `%${searchTerm}%` })
      .andWhere('user.isDeleted = :isDeleted', { isDeleted: false });
    
    return queryBuilder.getMany();
  }

  /**
   * Find users created between specific dates
   */
  async findUsersCreatedBetween(startDate: Date, endDate: Date): Promise<User[]> {
    this.logger.debug(`Finding users created between ${startDate} and ${endDate}`);
    
    const queryBuilder = this.createQueryBuilder('user');
    
    queryBuilder
      .where('user.createdAt >= :startDate', { startDate })
      .andWhere('user.createdAt <= :endDate', { endDate })
      .orderBy('user.createdAt', 'DESC');
    
    return queryBuilder.getMany();
  }

  /**
   * Find users by role
   */
  async findUsersByRole(role: string): Promise<User[]> {
    this.logger.debug(`Finding users by role: ${role}`);
    
    return this.findMany({
      where: { role },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Deactivate user account
   */
  async deactivateUser(userId: string): Promise<User> {
    this.logger.debug(`Deactivating user: ${userId}`);
    
    return this.updateById(userId, {
      status: 'inactive',
      updatedAt: new Date(),
    });
  }

  /**
   * Activate user account
   */
  async activateUser(userId: string): Promise<User> {
    this.logger.debug(`Activating user: ${userId}`);
    
    return this.updateById(userId, {
      status: 'active',
      updatedAt: new Date(),
    });
  }

  /**
   * Update email verification status
   */
  async updateEmailVerificationStatus(userId: string, verified: boolean): Promise<User> {
    this.logger.debug(`Updating email verification status for user ${userId}: ${verified}`);
    
    return this.updateById(userId, {
      emailVerified: verified,
      emailVerifiedAt: verified ? new Date() : null,
      updatedAt: new Date(),
    });
  }

  /**
   * Find user with complete profile (all relations)
   */
  async findCompleteProfile(userId: string): Promise<User | null> {
    this.logger.debug(`Finding complete profile for user: ${userId}`);
    
    return this.findOne({
      where: { id: userId },
      relations: [
        'auth',
        'security',
        'compliance',
        'preferences',
        'sessions',
        'membership',
        'subscription',
        'paymentMethods',
        'generatedImages',
        'auditLogs',
      ],
    });
  }

  /**
   * Find users requiring email verification
   */
  async findUsersRequiringVerification(): Promise<User[]> {
    this.logger.debug('Finding users requiring email verification');
    
    const queryBuilder = this.createQueryBuilder('user');
    
    queryBuilder
      .where('user.emailVerified = :emailVerified', { emailVerified: false })
      .andWhere('user.status = :status', { status: 'pending' })
      .andWhere('user.createdAt < :cutoffDate', { 
        cutoffDate: new Date(Date.now() - 24 * 60 * 60 * 1000), // 24 hours ago
      });
    
    return queryBuilder.getMany();
  }

  /**
   * Find users by subscription tier
   */
  async findUsersBySubscriptionTier(tier: string): Promise<User[]> {
    this.logger.debug(`Finding users by subscription tier: ${tier}`);
    
    const queryBuilder = this.createQueryBuilder('user');
    
    queryBuilder
      .leftJoinAndSelect('user.membership', 'membership')
      .where('membership.membershipTier = :tier', { tier })
      .andWhere('membership.status = :membershipStatus', { membershipStatus: 'active' });
    
    return queryBuilder.getMany();
  }
}