/**
 * @fileoverview 现代化UserAuth实体Seeder
 * 
 * 负责用户认证数据的生成，包括密码、2FA设置等安全相关信息
 */

import { UserAuth } from '../../entities/core/user-auth.entity';
import { User } from '../../entities/core/user.entity';
import { BaseSeeder } from '../base/base.seeder';
import { IDataFactory } from '../base/interfaces';
import { BaseDataFactory } from '../factories/data.factory';
import { UserRole, MembershipTier } from '@imagine-creator/shared/src/enums';

/**
 * UserAuth数据工厂
 */
class UserAuthDataFactory extends BaseDataFactory<UserAuth> {
  private users: User[] = [];

  setUsers(users: User[]): void {
    this.users = users;
  }

  createOne(overrides: Partial<UserAuth> = {}): Partial<UserAuth> {
    // 必须有用户数据才能创建认证信息
    if (this.users.length === 0) {
      throw new Error('No users available for UserAuth creation');
    }

    const user = overrides.userId ? 
      this.users.find(u => u.id === overrides.userId) || this.randomChoice(this.users) :
      this.randomChoice(this.users);

    const now = new Date();
    
    // 根据用户类型决定安全策略
    const securityLevel = this.getSecurityLevel(user);
    
    // 生成密码相关信息
    const passwordInfo = this.generatePasswordInfo(securityLevel, now);
    
    // 生成2FA信息
    const twoFactorInfo = this.generate2FAInfo(securityLevel, user);

    return {
      userId: user.id,
      passwordHash: overrides.passwordHash || this.generateDefaultPassword(),
      passwordLastChanged: passwordInfo.lastChanged,
      passwordExpiresAt: passwordInfo.expiresAt,
      twoFactorEnabled: twoFactorInfo.enabled,
      twoFactorSecret: twoFactorInfo.secret,
      backupCodes: twoFactorInfo.backupCodes,
      lastTwoFactorUsed: twoFactorInfo.lastUsed,
      ...overrides
    };
  }

  /**
   * 为所有用户创建认证信息
   */
  createForAllUsers(users: User[]): Partial<UserAuth>[] {
    this.setUsers(users);
    return users.map(user => this.createOne({ userId: user.id }));
  }

  /**
   * 创建特殊的认证配置
   */
  createSpecialConfigs(): Partial<UserAuth>[] {
    const configs: Partial<UserAuth>[] = [];
    
    // 查找管理员用户
    const adminUsers = this.users.filter(u => 
      u.role === UserRole.ADMIN || u.role === UserRole.SUPER_ADMIN
    );

    // 为管理员强制启用2FA
    adminUsers.forEach(user => {
      const config = this.createOne({
        userId: user.id,
        twoFactorEnabled: true,
        twoFactorSecret: this.generate2FASecret(),
        backupCodes: UserAuth.generateBackupCodes(8),
        lastTwoFactorUsed: this.randomDate(
          new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 最近7天
          new Date()
        )
      });
      configs.push(config);
    });

    return configs;
  }

  /**
   * 根据用户确定安全级别
   */
  private getSecurityLevel(user: User): 'high' | 'medium' | 'low' {
    if (user.role === UserRole.SUPER_ADMIN || user.role === UserRole.ADMIN) {
      return 'high';
    }
    if (user.role === UserRole.MODERATOR || user.membershipTier === MembershipTier.ENTERPRISE) {
      return 'medium';
    }
    return 'low';
  }

  /**
   * 生成密码相关信息
   */
  private generatePasswordInfo(securityLevel: 'high' | 'medium' | 'low', baseDate: Date) {
    const lastChangedDaysAgo = {
      high: this.randomNumber(1, 30),    // 高安全级别：1-30天前
      medium: this.randomNumber(1, 60),  // 中等安全级别：1-60天前
      low: this.randomNumber(1, 180)     // 低安全级别：1-180天前
    }[securityLevel];

    const passwordExpiryDays = {
      high: this.randomNumber(30, 90),    // 高安全级别：30-90天后过期
      medium: this.randomNumber(60, 180), // 中等安全级别：60-180天后过期
      low: null                           // 低安全级别：不过期
    }[securityLevel];

    const lastChanged = new Date(baseDate.getTime() - lastChangedDaysAgo * 24 * 60 * 60 * 1000);
    const expiresAt = passwordExpiryDays ? 
      new Date(lastChanged.getTime() + passwordExpiryDays * 24 * 60 * 60 * 1000) : 
      undefined;

    return {
      lastChanged,
      expiresAt
    };
  }

  /**
   * 生成2FA信息
   */
  private generate2FAInfo(securityLevel: 'high' | 'medium' | 'low', user: User) {
    // 管理员必须启用2FA，其他用户按安全级别概率启用
    const isAdmin = user.role === UserRole.ADMIN || user.role === UserRole.SUPER_ADMIN;
    const enable2FARate = {
      high: 0.95,   // 95%的高安全级别用户启用2FA
      medium: 0.60, // 60%的中等安全级别用户启用2FA
      low: 0.20     // 20%的低安全级别用户启用2FA
    }[securityLevel];

    const enabled = isAdmin ? true : this.randomBoolean(enable2FARate);
    
    if (!enabled) {
      return {
        enabled: false,
        secret: undefined,
        backupCodes: undefined,
        lastUsed: undefined
      };
    }

    // 生成2FA使用历史
    const hasUsedRecently = this.randomBoolean(0.7); // 70%的启用2FA用户最近使用过
    const lastUsed = hasUsedRecently ? 
      this.randomDate(
        new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 最近30天
        new Date()
      ) : undefined;

    return {
      enabled: true,
      secret: this.generate2FASecret(),
      backupCodes: UserAuth.generateBackupCodes(8),
      lastUsed
    };
  }

  /**
   * 生成默认密码（将被自动hash）
   */
  private generateDefaultPassword(): string {
    // 生成符合安全要求的密码
    const passwords = [
      'SecurePass123!',
      'StrongPassword456#',
      'ComplexPass789$',
      'SafePassword012%',
      'TestPassword345&'
    ];
    return this.randomChoice(passwords);
  }

  /**
   * 生成2FA密钥
   */
  private generate2FASecret(): string {
    // 生成32字符的base32格式密钥
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let secret = '';
    for (let i = 0; i < 32; i++) {
      secret += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return secret;
  }
}

/**
 * UserAuth实体Seeder
 */
export class UserAuthSeeder extends BaseSeeder<UserAuth> {
  public readonly entityName = 'UserAuth';
  public readonly dependencies = ['User']; // 依赖User
  public readonly priority = 2; // 在User之后

  private userRepository: any;
  private userEntity = User; // 用于验证查询

  constructor() {
    super(UserAuth);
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
  protected createDataFactory(): IDataFactory<UserAuth> {
    return new UserAuthDataFactory();
  }

  /**
   * 生成种子数据
   */
  protected async generateSeedData(count: number): Promise<UserAuth[]> {
    // 获取所有用户
    const users = await this.userRepository.find();
    if (users.length === 0) {
      throw new Error('No users found. Please seed users first.');
    }

    const factory = this.dataFactory as UserAuthDataFactory;
    
    // 为所有用户创建认证信息（1:1关系）
    const authData = factory.createForAllUsers(users);
    
    // 确保管理员用户有强制2FA - 覆盖之前的配置
    const adminUsers = users.filter(u => 
      u.role === UserRole.ADMIN || u.role === UserRole.SUPER_ADMIN
    );
    
    adminUsers.forEach(admin => {
      const authIndex = authData.findIndex(auth => auth.userId === admin.id);
      if (authIndex !== -1) {
        // 强制管理员启用2FA
        authData[authIndex] = {
          ...authData[authIndex],
          twoFactorEnabled: true,
          twoFactorSecret: this.generate2FASecret(),
          backupCodes: UserAuth.generateBackupCodes(8),
          lastTwoFactorUsed: this.randomDate(
            new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 最近7天
            new Date()
          )
        };
      }
    });
    
    console.log(`🔐 Creating auth records for ${users.length} users (${adminUsers.length} admins with enforced 2FA)`);
    
    return authData as UserAuth[];
  }

  /**
   * 生成2FA密钥
   */
  private generate2FASecret(): string {
    // 生成32字符的base32格式密钥
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let secret = '';
    for (let i = 0; i < 32; i++) {
      secret += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return secret;
  }

  /**
   * 自定义验证逻辑
   */
  protected async customValidation(): Promise<string[]> {
    const issues: string[] = [];
    
    try {
      // 验证每个用户都有认证记录 - 使用事务管理器
      const userCount = await this.queryRunner.manager.count(this.userEntity);
      const authCount = await this.queryRunner.manager.count(UserAuth);
      
      if (authCount !== userCount) {
        issues.push(`Auth count (${authCount}) doesn't match user count (${userCount})`);
      }

      // 验证管理员都启用了2FA - 使用事务管理器
      const adminUsers = await this.queryRunner.manager.find(this.userEntity, {
        where: [
          { role: UserRole.ADMIN },
          { role: UserRole.SUPER_ADMIN }
        ]
      });

      for (const admin of adminUsers) {
        const auth = await this.queryRunner.manager.findOne(UserAuth, { where: { userId: admin.id } });
        if (!auth?.twoFactorEnabled) {
          issues.push(`Admin user ${admin.email} doesn't have 2FA enabled`);
        }
      }

      // 验证2FA数据完整性 - 使用事务管理器
      const enabledAuth = await this.queryRunner.manager.find(UserAuth, { where: { twoFactorEnabled: true } });
      for (const auth of enabledAuth) {
        if (!auth.twoFactorSecret || !auth.backupCodes) {
          issues.push(`UserAuth ${auth.id} has 2FA enabled but missing secret or backup codes`);
        }
      }

    } catch (error) {
      issues.push(`Validation query failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return issues;
  }

  /**
   * 数据后处理
   */
  protected async postprocessData(data: UserAuth[]): Promise<void> {
    // 统计生成的认证数据
    const stats = {
      total: data.length,
      twoFactorEnabled: data.filter(auth => auth.twoFactorEnabled).length,
      withBackupCodes: data.filter(auth => auth.backupCodes && auth.backupCodes.length > 0).length,
      recentlyUsed2FA: data.filter(auth => 
        auth.lastTwoFactorUsed && 
        auth.lastTwoFactorUsed > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      ).length,
      withPasswordExpiry: data.filter(auth => auth.passwordExpiresAt).length
    };

    console.log('🔐 UserAuth Creation Statistics:');
    console.log(`   Total Auth Records: ${stats.total}`);
    console.log(`   2FA Enabled: ${stats.twoFactorEnabled} (${(stats.twoFactorEnabled/stats.total*100).toFixed(1)}%)`);
    console.log(`   With Backup Codes: ${stats.withBackupCodes}`);
    console.log(`   Recently Used 2FA: ${stats.recentlyUsed2FA}`);
    console.log(`   With Password Expiry: ${stats.withPasswordExpiry}`);
  }
}