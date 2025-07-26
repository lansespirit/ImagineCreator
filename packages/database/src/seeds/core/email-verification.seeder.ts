/**
 * @fileoverview 现代化EmailVerification实体Seeder
 * 
 * 负责邮箱验证数据的生成，包括各种验证类型、状态和安全追踪
 */

import { EmailVerification } from '../../entities/core/email-verification.entity';
import { User } from '../../entities/core/user.entity';
import { BaseSeeder } from '../base/base.seeder';
import { IDataFactory } from '../base/interfaces';
import { BaseDataFactory } from '../factories/data.factory';
import { 
  UserVerificationType as VerificationType,
  UserRole,
  MembershipTier,
  UserStatus
} from '@imagine-creator/shared/src/enums';
import * as crypto from 'crypto';

/**
 * EmailVerification数据工厂
 */
class EmailVerificationDataFactory extends BaseDataFactory<EmailVerification> {
  private users: User[] = [];

  setUsers(users: User[]): void {
    this.users = users;
  }

  createOne(overrides: Partial<EmailVerification> = {}): Partial<EmailVerification> {
    if (this.users.length === 0) {
      throw new Error('No users available for EmailVerification creation');
    }

    const user = overrides.userId ? 
      this.users.find(u => u.id === overrides.userId) || this.randomChoice(this.users) :
      this.randomChoice(this.users);

    const verificationType = overrides.type || this.generateVerificationType(user);
    const email = overrides.email || this.generateEmailForType(user, verificationType);
    
    // 生成验证状态和时间线
    const verificationState = this.generateVerificationState(verificationType, user);
    const timeline = this.generateVerificationTimeline(verificationType, verificationState);
    
    // 生成追踪信息
    const trackingInfo = this.generateTrackingInfo();
    
    return {
      userId: user.id,
      email,
      token: this.generateToken(verificationType),
      type: verificationType,
      expiresAt: timeline.expiresAt,
      verifiedAt: timeline.verifiedAt,
      attempts: verificationState.attempts,
      maxAttempts: this.getMaxAttempts(verificationType),
      ipAddress: trackingInfo.ipAddress,
      userAgent: trackingInfo.userAgent,
      createdAt: timeline.createdAt,
      ...overrides
    };
  }

  /**
   * 为所有用户创建邮箱验证记录
   */
  createVerificationsForUsers(users: User[]): Partial<EmailVerification>[] {
    this.setUsers(users);
    const verifications: Partial<EmailVerification>[] = [];
    
    users.forEach(user => {
      // 根据用户状态决定验证记录数量和类型
      const verificationCount = this.getVerificationCountForUser(user);
      
      for (let i = 0; i < verificationCount; i++) {
        verifications.push(this.createOne({ userId: user.id }));
      }
    });
    
    return verifications;
  }

  /**
   * 创建特定类型的验证记录
   */
  createSpecificVerifications(): Partial<EmailVerification>[] {
    const verifications: Partial<EmailVerification>[] = [];
    
    // 为一些新用户创建待验证的邮箱验证
    const unverifiedUsers = this.users.filter(u => 
      u.status === UserStatus.PENDING || this.randomBoolean(0.3) // 30%的用户需要验证
    );
    unverifiedUsers.forEach(user => {
      verifications.push(this.createOne({
        userId: user.id,
        email: user.email,
        type: VerificationType.EMAIL_VERIFICATION,
        verifiedAt: undefined // 未验证
      }));
    });
    
    // 为一些用户创建密码重置记录
    const resetCandidates = this.users.filter(u => 
      u.role !== UserRole.SUPER_ADMIN && this.randomBoolean(0.1)
    );
    resetCandidates.forEach(user => {
      verifications.push(this.createOne({
        userId: user.id,
        email: user.email,
        type: VerificationType.PASSWORD_RESET
      }));
    });
    
    // 为高级用户创建邮箱更改记录
    const changeCandidates = this.users.filter(u => 
      (u.membershipTier === MembershipTier.BUSINESS || 
       u.membershipTier === MembershipTier.ENTERPRISE) && 
      this.randomBoolean(0.05)
    );
    changeCandidates.forEach(user => {
      verifications.push(this.createOne({
        userId: user.id,
        email: this.generateAlternativeEmail(user.email),
        type: VerificationType.EMAIL_CHANGE
      }));
    });
    
    return verifications;
  }

  /**
   * 生成验证类型
   */
  private generateVerificationType(user: User): VerificationType {
    // 根据用户状态和随机性决定验证类型
    const typeDistribution = [
      { type: VerificationType.EMAIL_VERIFICATION, weight: 0.5 },
      { type: VerificationType.PASSWORD_RESET, weight: 0.3 },
      { type: VerificationType.EMAIL_CHANGE, weight: 0.15 },
      { type: VerificationType.TWO_FACTOR_SETUP, weight: 0.05 }
    ];
    
    // PENDING状态的用户更可能需要邮箱验证
    if (user.status === UserStatus.PENDING) {
      return VerificationType.EMAIL_VERIFICATION;
    }
    
    // 高级用户更可能有2FA设置
    if (user.membershipTier === MembershipTier.ENTERPRISE || user.role === UserRole.ADMIN) {
      typeDistribution[3].weight = 0.1; // 增加2FA权重
    }
    
    return this.randomWeightedChoice(typeDistribution).type;
  }

  /**
   * 根据验证类型生成邮箱
   */
  private generateEmailForType(user: User, type: VerificationType): string {
    switch (type) {
      case VerificationType.EMAIL_CHANGE:
        return this.generateAlternativeEmail(user.email);
      case VerificationType.EMAIL_VERIFICATION:
      case VerificationType.PASSWORD_RESET:
      case VerificationType.TWO_FACTOR_SETUP:
      default:
        return user.email;
    }
  }

  /**
   * 生成替代邮箱（用于邮箱更改）
   */
  private generateAlternativeEmail(originalEmail: string): string {
    const [localPart, domain] = originalEmail.split('@');
    const alternatives = [
      `${localPart}.new@${domain}`,
      `${localPart}+updated@${domain}`,
      `${localPart}.${this.randomNumber(100, 999)}@${domain}`,
      `new.${localPart}@${domain}`
    ];
    return this.randomChoice(alternatives);
  }

  /**
   * 生成验证状态
   */
  private generateVerificationState(type: VerificationType, user: User): {
    attempts: number;
    isVerified: boolean;
    isExpired: boolean;
  } {
    // 根据验证类型和用户特征决定状态
    const baseVerificationRate = {
      [VerificationType.EMAIL_VERIFICATION]: 0.8,
      [VerificationType.PASSWORD_RESET]: 0.6,
      [VerificationType.EMAIL_CHANGE]: 0.7,
      [VerificationType.TWO_FACTOR_SETUP]: 0.9
    }[type];
    
    // 活跃用户更可能完成验证
    const verificationRate = user.status === UserStatus.ACTIVE ? 
      baseVerificationRate : 
      baseVerificationRate * 0.5;
    
    const isVerified = this.randomBoolean(verificationRate);
    const isExpired = !isVerified && this.randomBoolean(0.2); // 20%未验证的已过期
    
    // 生成尝试次数
    let attempts = 0;
    if (isVerified) {
      attempts = this.randomNumber(1, 2); // 成功验证的通常1-2次尝试
    } else if (isExpired) {
      attempts = this.randomNumber(0, 5); // 过期的可能有多次尝试
    } else {
      attempts = this.randomNumber(0, 3); // 未完成的少量尝试
    }
    
    return { attempts, isVerified, isExpired };
  }

  /**
   * 生成验证时间线
   */
  private generateVerificationTimeline(
    type: VerificationType, 
    state: { attempts: number; isVerified: boolean; isExpired: boolean }
  ) {
    const now = new Date();
    
    // 生成创建时间（过去几天内）
    const maxDaysAgo = this.getMaxDaysAgo(type);
    const daysAgo = this.randomNumber(0, maxDaysAgo);
    const createdAt = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
    
    // 生成过期时间
    const expirationHours = this.getExpirationHours(type);
    const expiresAt = new Date(createdAt.getTime() + expirationHours * 60 * 60 * 1000);
    
    // 生成验证时间（如果已验证）
    let verifiedAt: Date | undefined;
    if (state.isVerified) {
      const maxVerificationDelay = Math.min(
        expirationHours * 60 * 60 * 1000, 
        24 * 60 * 60 * 1000 // 最多24小时内验证
      );
      const verificationDelay = this.randomNumber(0, maxVerificationDelay);
      verifiedAt = new Date(createdAt.getTime() + verificationDelay);
    }
    
    return { createdAt, expiresAt, verifiedAt };
  }

  /**
   * 生成追踪信息
   */
  private generateTrackingInfo(): { ipAddress?: string; userAgent?: string } {
    // 70%的记录有追踪信息
    if (!this.randomBoolean(0.7)) {
      return {};
    }
    
    const ipAddresses = [
      '192.168.1.100',
      '10.0.0.50',
      '203.0.113.25',
      '198.51.100.42',
      '172.16.0.75'
    ];
    
    const userAgents = [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (Linux; Android 13; SM-G998B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
    ];
    
    return {
      ipAddress: this.randomChoice(ipAddresses),
      userAgent: this.randomChoice(userAgents)
    };
  }

  /**
   * 根据用户决定验证记录数量
   */
  private getVerificationCountForUser(user: User): number {
    // 大多数用户有1-2个验证记录
    let baseCount = 1;
    
    // PENDING状态的用户肯定有邮箱验证记录
    if (user.status === UserStatus.PENDING) {
      baseCount = 1;
    }
    
    // 活跃的高级用户可能有更多记录
    if (user.status === UserStatus.ACTIVE && 
        (user.membershipTier === MembershipTier.BUSINESS || 
         user.membershipTier === MembershipTier.ENTERPRISE)) {
      baseCount = this.randomNumber(1, 3);
    }
    
    // 管理员可能有更多安全相关的验证
    if (user.role === UserRole.ADMIN || user.role === UserRole.SUPER_ADMIN) {
      baseCount = this.randomNumber(1, 4);
    }
    
    return baseCount;
  }

  /**
   * 生成安全令牌
   */
  private generateToken(type: VerificationType): string {
    const tokenLength = this.getTokenLength(type);
    return crypto.randomBytes(tokenLength).toString('hex');
  }

  /**
   * 获取令牌长度
   */
  private getTokenLength(type: VerificationType): number {
    switch (type) {
      case VerificationType.EMAIL_VERIFICATION:
        return 32; // 64 character hex string
      case VerificationType.PASSWORD_RESET:
        return 32; // 64 character hex string
      case VerificationType.EMAIL_CHANGE:
        return 24; // 48 character hex string
      case VerificationType.TWO_FACTOR_SETUP:
        return 16; // 32 character hex string
      default:
        return 32;
    }
  }

  /**
   * 获取过期小时数
   */
  private getExpirationHours(type: VerificationType): number {
    switch (type) {
      case VerificationType.EMAIL_VERIFICATION:
        return 24; // 24 hours
      case VerificationType.PASSWORD_RESET:
        return 1; // 1 hour
      case VerificationType.EMAIL_CHANGE:
        return 4; // 4 hours
      case VerificationType.TWO_FACTOR_SETUP:
        return 0.5; // 30 minutes
      default:
        return 24;
    }
  }

  /**
   * 获取最大创建天数前
   */
  private getMaxDaysAgo(type: VerificationType): number {
    switch (type) {
      case VerificationType.EMAIL_VERIFICATION:
        return 7; // 过去一周
      case VerificationType.PASSWORD_RESET:
        return 1; // 过去一天
      case VerificationType.EMAIL_CHANGE:
        return 3; // 过去三天
      case VerificationType.TWO_FACTOR_SETUP:
        return 1; // 过去一天
      default:
        return 7;
    }
  }

  /**
   * 获取最大尝试次数
   */
  private getMaxAttempts(type: VerificationType): number {
    switch (type) {
      case VerificationType.EMAIL_VERIFICATION:
        return 5;
      case VerificationType.PASSWORD_RESET:
        return 3;
      case VerificationType.EMAIL_CHANGE:
        return 3;
      case VerificationType.TWO_FACTOR_SETUP:
        return 5;
      default:
        return 3;
    }
  }
}

/**
 * EmailVerification实体Seeder
 */
export class EmailVerificationSeeder extends BaseSeeder<EmailVerification> {
  public readonly entityName = 'EmailVerification';
  public readonly dependencies = ['User']; // 依赖User
  public readonly priority = 5; // 在User、UserAuth、UserPreferences、UserSession之后

  private userRepository: any;
  private userEntity = User; // 用于验证查询

  constructor() {
    super(EmailVerification);
  }

  /**
   * 初始化时设置user repository
   */
  async initialize(dataSource: any, config: any): Promise<void> {
    await super.initialize(dataSource, config);
    this.userRepository = dataSource.getRepository(User);
  }

  /**
   * 创建数据工厂
   */
  protected createDataFactory(): IDataFactory<EmailVerification> {
    return new EmailVerificationDataFactory();
  }

  /**
   * 生成种子数据
   */
  protected async generateSeedData(count: number): Promise<EmailVerification[]> {
    // 获取所有用户
    const users = await this.userRepository.find();
    if (users.length === 0) {
      throw new Error('No users found. Please seed users first.');
    }

    const factory = this.dataFactory as EmailVerificationDataFactory;
    
    // 为用户创建邮箱验证记录
    const verificationData = factory.createVerificationsForUsers(users);
    
    // 添加特定类型的验证记录
    const specificVerifications = factory.createSpecificVerifications();
    verificationData.push(...specificVerifications);
    
    console.log(`📧 Creating email verifications for ${users.length} users (${verificationData.length} total verifications)`);
    
    return verificationData as EmailVerification[];
  }

  /**
   * 自定义验证逻辑
   */
  protected async customValidation(): Promise<string[]> {
    const issues: string[] = [];
    
    try {
      // 验证令牌唯一性
      const totalVerifications = await this.repository.count();
      const uniqueTokens = await this.repository
        .createQueryBuilder('verification')
        .select('COUNT(DISTINCT verification.token)', 'count')
        .getRawOne();

      if (parseInt(uniqueTokens.count) !== totalVerifications) {
        issues.push('Token uniqueness constraint violated');
      }

      // 验证所有PENDING状态的用户都有邮箱验证记录 - 使用事务管理器
      const pendingUsers = await this.queryRunner.manager.find(this.userEntity, { 
        where: { status: UserStatus.PENDING } 
      });

      for (const user of pendingUsers) {
        const hasEmailVerification = await this.queryRunner.manager.findOne(EmailVerification, {
          where: { 
            userId: user.id, 
            type: VerificationType.EMAIL_VERIFICATION 
          }
        });
        
        if (!hasEmailVerification) {
          issues.push(`Unverified user ${user.email} doesn't have email verification record`);
        }
      }

      // 验证已验证的记录有verifiedAt时间
      const verifiedWithoutDate = await this.repository
        .createQueryBuilder('verification')
        .where('verification.verifiedAt IS NOT NULL')
        .andWhere('verification.verifiedAt > verification.expiresAt')
        .getCount();

      if (verifiedWithoutDate > 0) {
        issues.push(`Found ${verifiedWithoutDate} verifications with verification date after expiry`);
      }

      // 验证尝试次数不超过最大值
      const exceedsMaxAttempts = await this.repository
        .createQueryBuilder('verification')
        .where('verification.attempts > verification.maxAttempts')
        .getCount();

      if (exceedsMaxAttempts > 0) {
        issues.push(`Found ${exceedsMaxAttempts} verifications exceeding max attempts`);
      }

      // 验证过期时间逻辑正确
      const invalidExpiry = await this.repository
        .createQueryBuilder('verification')
        .where('verification.expiresAt <= verification.createdAt')
        .getCount();

      if (invalidExpiry > 0) {
        issues.push(`Found ${invalidExpiry} verifications with invalid expiry dates`);
      }

    } catch (error) {
      issues.push(`Validation query failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return issues;
  }

  /**
   * 数据后处理
   */
  protected async postprocessData(data: EmailVerification[]): Promise<void> {
    // 统计生成的邮箱验证数据
    const stats = {
      total: data.length,
      byType: {} as Record<VerificationType, number>,
      verified: data.filter(v => v.verifiedAt).length,
      expired: data.filter(v => v.expiresAt && v.expiresAt < new Date()).length,
      pending: data.filter(v => !v.verifiedAt && (!v.expiresAt || v.expiresAt > new Date())).length,
      withTracking: data.filter(v => v.ipAddress || v.userAgent).length,
      maxAttemptsReached: data.filter(v => v.attempts >= v.maxAttempts).length,
      averageAttempts: data.reduce((sum, v) => sum + v.attempts, 0) / data.length
    };

    // 统计类型分布
    Object.values(VerificationType).forEach(type => {
      stats.byType[type] = data.filter(v => v.type === type).length;
    });

    console.log('📧 EmailVerification Creation Statistics:');
    console.log(`   Total Verifications: ${stats.total}`);
    console.log(`   Type Distribution: ${JSON.stringify(stats.byType, null, 6)}`);
    console.log(`   Verified: ${stats.verified} (${(stats.verified/stats.total*100).toFixed(1)}%)`);
    console.log(`   Expired: ${stats.expired} (${(stats.expired/stats.total*100).toFixed(1)}%)`);
    console.log(`   Pending: ${stats.pending} (${(stats.pending/stats.total*100).toFixed(1)}%)`);
    console.log(`   With Tracking Info: ${stats.withTracking} (${(stats.withTracking/stats.total*100).toFixed(1)}%)`);
    console.log(`   Max Attempts Reached: ${stats.maxAttemptsReached} (${(stats.maxAttemptsReached/stats.total*100).toFixed(1)}%)`);
    console.log(`   Average Attempts: ${stats.averageAttempts.toFixed(1)}`);
  }
}