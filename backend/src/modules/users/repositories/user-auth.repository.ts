import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserAuth } from '../../../database/entities';
import { BaseRepository } from '../../common/repositories/base.repository';

/**
 * User authentication repository interface
 */
export interface IUserAuthRepository {
  findByUserId(userId: string): Promise<UserAuth | null>;
  findByUserIdOrFail(userId: string): Promise<UserAuth>;
  updatePassword(userId: string, hashedPassword: string): Promise<UserAuth>;
  updateLastPasswordChange(userId: string): Promise<UserAuth>;
  incrementFailedAttempts(userId: string): Promise<UserAuth>;
  resetFailedAttempts(userId: string): Promise<UserAuth>;
  lockAccount(userId: string, lockUntil: Date): Promise<UserAuth>;
  unlockAccount(userId: string): Promise<UserAuth>;
  updateTwoFactorSecret(userId: string, secret: string): Promise<UserAuth>;
  enableTwoFactor(userId: string): Promise<UserAuth>;
  disableTwoFactor(userId: string): Promise<UserAuth>;
  addBackupCode(userId: string, code: string): Promise<UserAuth>;
  removeBackupCode(userId: string, code: string): Promise<UserAuth>;
  findUsersWithExpiredPasswords(): Promise<UserAuth[]>;
  findLockedAccounts(): Promise<UserAuth[]>;
}

/**
 * User authentication repository implementation
 */
@Injectable()
export class UserAuthRepository extends BaseRepository<UserAuth> implements IUserAuthRepository {
  constructor(
    @InjectRepository(UserAuth)
    private readonly userAuthRepository: Repository<UserAuth>,
  ) {
    super(userAuthRepository, UserAuth);
  }

  /**
   * Find user authentication record by user ID
   */
  async findByUserId(userId: string): Promise<UserAuth | null> {
    this.logger.debug(`Finding user auth by user ID: ${userId}`);
    
    return this.findOne({
      where: { userId },
    });
  }

  /**
   * Find user authentication record by user ID or throw error
   */
  async findByUserIdOrFail(userId: string): Promise<UserAuth> {
    const userAuth = await this.findByUserId(userId);
    
    if (!userAuth) {
      throw new Error(`User authentication record for user ${userId} not found`);
    }
    
    return userAuth;
  }

  /**
   * Update user password hash
   */
  async updatePassword(userId: string, hashedPassword: string): Promise<UserAuth> {
    this.logger.debug(`Updating password for user: ${userId}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    
    return this.updateById(userAuth.id, {
      passwordHash: hashedPassword,
      lastPasswordChange: new Date(),
      failedLoginAttempts: 0,
      accountLockedUntil: null,
      updatedAt: new Date(),
    });
  }

  /**
   * Update last password change timestamp
   */
  async updateLastPasswordChange(userId: string): Promise<UserAuth> {
    this.logger.debug(`Updating last password change for user: ${userId}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    
    return this.updateById(userAuth.id, {
      lastPasswordChange: new Date(),
      updatedAt: new Date(),
    });
  }

  /**
   * Increment failed login attempts
   */
  async incrementFailedAttempts(userId: string): Promise<UserAuth> {
    this.logger.debug(`Incrementing failed attempts for user: ${userId}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    
    return this.updateById(userAuth.id, {
      failedLoginAttempts: (userAuth.failedLoginAttempts || 0) + 1,
      lastFailedLogin: new Date(),
      updatedAt: new Date(),
    });
  }

  /**
   * Reset failed login attempts
   */
  async resetFailedAttempts(userId: string): Promise<UserAuth> {
    this.logger.debug(`Resetting failed attempts for user: ${userId}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    
    return this.updateById(userAuth.id, {
      failedLoginAttempts: 0,
      accountLockedUntil: null,
      lastFailedLogin: null,
      updatedAt: new Date(),
    });
  }

  /**
   * Lock user account until specified date
   */
  async lockAccount(userId: string, lockUntil: Date): Promise<UserAuth> {
    this.logger.debug(`Locking account for user: ${userId} until ${lockUntil}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    
    return this.updateById(userAuth.id, {
      accountLockedUntil: lockUntil,
      updatedAt: new Date(),
    });
  }

  /**
   * Unlock user account
   */
  async unlockAccount(userId: string): Promise<UserAuth> {
    this.logger.debug(`Unlocking account for user: ${userId}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    
    return this.updateById(userAuth.id, {
      accountLockedUntil: null,
      failedLoginAttempts: 0,
      updatedAt: new Date(),
    });
  }

  /**
   * Update two-factor authentication secret
   */
  async updateTwoFactorSecret(userId: string, secret: string): Promise<UserAuth> {
    this.logger.debug(`Updating 2FA secret for user: ${userId}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    
    return this.updateById(userAuth.id, {
      twoFactorSecret: secret,
      updatedAt: new Date(),
    });
  }

  /**
   * Enable two-factor authentication
   */
  async enableTwoFactor(userId: string): Promise<UserAuth> {
    this.logger.debug(`Enabling 2FA for user: ${userId}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    
    return this.updateById(userAuth.id, {
      twoFactorEnabled: true,
      twoFactorEnabledAt: new Date(),
      updatedAt: new Date(),
    });
  }

  /**
   * Disable two-factor authentication
   */
  async disableTwoFactor(userId: string): Promise<UserAuth> {
    this.logger.debug(`Disabling 2FA for user: ${userId}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    
    return this.updateById(userAuth.id, {
      twoFactorEnabled: false,
      twoFactorSecret: null,
      twoFactorBackupCodes: [],
      updatedAt: new Date(),
    });
  }

  /**
   * Add backup code for two-factor authentication
   */
  async addBackupCode(userId: string, code: string): Promise<UserAuth> {
    this.logger.debug(`Adding backup code for user: ${userId}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    const backupCodes = userAuth.twoFactorBackupCodes || [];
    
    if (!backupCodes.includes(code)) {
      backupCodes.push(code);
    }
    
    return this.updateById(userAuth.id, {
      twoFactorBackupCodes: backupCodes,
      updatedAt: new Date(),
    });
  }

  /**
   * Remove used backup code
   */
  async removeBackupCode(userId: string, code: string): Promise<UserAuth> {
    this.logger.debug(`Removing backup code for user: ${userId}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    const backupCodes = userAuth.twoFactorBackupCodes || [];
    
    const filteredCodes = backupCodes.filter(backupCode => backupCode !== code);
    
    return this.updateById(userAuth.id, {
      twoFactorBackupCodes: filteredCodes,
      updatedAt: new Date(),
    });
  }

  /**
   * Find users with expired passwords
   */
  async findUsersWithExpiredPasswords(): Promise<UserAuth[]> {
    this.logger.debug('Finding users with expired passwords');
    
    const queryBuilder = this.createQueryBuilder('userAuth');
    
    queryBuilder
      .leftJoinAndSelect('userAuth.user', 'user')
      .where('userAuth.passwordExpiresAt < :now', { now: new Date() })
      .andWhere('user.status = :status', { status: 'active' });
    
    return queryBuilder.getMany();
  }

  /**
   * Find currently locked accounts
   */
  async findLockedAccounts(): Promise<UserAuth[]> {
    this.logger.debug('Finding locked accounts');
    
    const queryBuilder = this.createQueryBuilder('userAuth');
    
    queryBuilder
      .leftJoinAndSelect('userAuth.user', 'user')
      .where('userAuth.accountLockedUntil > :now', { now: new Date() })
      .orderBy('userAuth.accountLockedUntil', 'ASC');
    
    return queryBuilder.getMany();
  }

  /**
   * Find users with two-factor authentication enabled
   */
  async findUsersWithTwoFactorEnabled(): Promise<UserAuth[]> {
    this.logger.debug('Finding users with 2FA enabled');
    
    return this.findMany({
      where: { twoFactorEnabled: true },
      relations: ['user'],
    });
  }

  /**
   * Find users requiring password reset
   */
  async findUsersRequiringPasswordReset(maxDaysSinceChange: number): Promise<UserAuth[]> {
    this.logger.debug(`Finding users requiring password reset after ${maxDaysSinceChange} days`);
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - maxDaysSinceChange);
    
    const queryBuilder = this.createQueryBuilder('userAuth');
    
    queryBuilder
      .leftJoinAndSelect('userAuth.user', 'user')
      .where('userAuth.lastPasswordChange < :cutoffDate', { cutoffDate })
      .andWhere('user.status = :status', { status: 'active' })
      .orderBy('userAuth.lastPasswordChange', 'ASC');
    
    return queryBuilder.getMany();
  }

  /**
   * Update password expiration date
   */
  async updatePasswordExpiration(userId: string, expiresAt: Date): Promise<UserAuth> {
    this.logger.debug(`Updating password expiration for user: ${userId}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    
    return this.updateById(userAuth.id, {
      passwordExpiresAt: expiresAt,
      updatedAt: new Date(),
    });
  }
}