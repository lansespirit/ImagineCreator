import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserAuth } from '../../../database/entities/core';
import { BaseRepository } from '../../../common/repositories/base.repository';

/**
 * User authentication repository interface
 */
export interface IUserAuthRepository {
  findByUserId(userId: string): Promise<UserAuth | null>;
  findByUserIdOrFail(userId: string): Promise<UserAuth>;
  updatePassword(userId: string, hashedPassword: string): Promise<UserAuth>;
  updateLastPasswordChange(userId: string): Promise<UserAuth>;
  updateTwoFactorSecret(userId: string, secret: string): Promise<UserAuth>;
  enableTwoFactor(userId: string): Promise<UserAuth>;
  disableTwoFactor(userId: string): Promise<UserAuth>;
  addBackupCode(userId: string, code: string): Promise<UserAuth>;
  removeBackupCode(userId: string, code: string): Promise<UserAuth>;
  findUsersWithExpiredPasswords(): Promise<UserAuth[]>;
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
      passwordLastChanged: new Date(),
    } as any);
  }

  /**
   * Update last password change timestamp
   */
  async updateLastPasswordChange(userId: string): Promise<UserAuth> {
    this.logger.debug(`Updating last password change for user: ${userId}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    
    return this.updateById(userAuth.id, { passwordLastChanged: new Date() } as any);
  }

  // Locking and failed-attempt tracking handled by UserSecurity entity; no-op methods removed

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
    
    return this.updateById(userAuth.id, { twoFactorEnabled: true } as any);
  }

  /**
   * Disable two-factor authentication
   */
  async disableTwoFactor(userId: string): Promise<UserAuth> {
    this.logger.debug(`Disabling 2FA for user: ${userId}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    
    return this.updateById(userAuth.id, { twoFactorEnabled: false, twoFactorSecret: null, backupCodes: [] } as any);
  }

  /**
   * Add backup code for two-factor authentication
   */
  async addBackupCode(userId: string, code: string): Promise<UserAuth> {
    this.logger.debug(`Adding backup code for user: ${userId}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    const backupCodes = userAuth.backupCodes || [];
    
    if (!backupCodes.includes(code)) {
      backupCodes.push(code);
    }
    
    return this.updateById(userAuth.id, { backupCodes } as any);
  }

  /**
   * Remove used backup code
   */
  async removeBackupCode(userId: string, code: string): Promise<UserAuth> {
    this.logger.debug(`Removing backup code for user: ${userId}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    const backupCodes = userAuth.backupCodes || [];
    
    const filteredCodes = backupCodes.filter(backupCode => backupCode !== code);
    
    return this.updateById(userAuth.id, { backupCodes: filteredCodes } as any);
  }

  /**
   * Find users with expired passwords
   */
  async findUsersWithExpiredPasswords(): Promise<UserAuth[]> {
    this.logger.debug('Finding users with expired passwords');
    
    const queryBuilder = this.createQueryBuilder('userAuth');
    
    queryBuilder
      .leftJoinAndSelect('userAuth.user', 'user')
      .where('userAuth.password_expires_at < :now', { now: new Date() })
      .andWhere('user.status = :status', { status: 'ACTIVE' });
    
    return queryBuilder.getMany();
  }

  /**
   * Find currently locked accounts
   */
  // Removed findLockedAccounts; lock status belongs to user-security entity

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
      .where('userAuth.password_last_changed < :cutoffDate', { cutoffDate })
      .andWhere('user.status = :status', { status: 'ACTIVE' })
      .orderBy('userAuth.password_last_changed', 'ASC');
    
    return queryBuilder.getMany();
  }

  /**
   * Update password expiration date
   */
  async updatePasswordExpiration(userId: string, expiresAt: Date): Promise<UserAuth> {
    this.logger.debug(`Updating password expiration for user: ${userId}`);
    
    const userAuth = await this.findByUserIdOrFail(userId);
    
    return this.updateById(userAuth.id, { passwordExpiresAt: expiresAt } as any);
  }
}
