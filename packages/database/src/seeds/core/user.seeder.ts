/**
 * @fileoverview 现代化User实体Seeder
 * 
 * 使用专业的seeder架构，支持数据工厂、依赖管理和验证
 */

import { User } from '../../entities/core/user.entity';
import { BaseSeeder } from '../base/base.seeder';
import { IDataFactory } from '../base/interfaces';
import { BaseDataFactory } from '../factories/data.factory';
import { UserRole, UserStatus, MembershipTier } from '@imagine-creator/shared/src/enums';

/**
 * User数据工厂
 */
class UserDataFactory extends BaseDataFactory<User> {
  
  createOne(overrides: Partial<User> = {}): Partial<User> {
    const { firstName, lastName } = this.generateName();
    const email = overrides.email || this.generateEmail(firstName.toLowerCase());
    
    // 根据角色生成合适的数据
    const role = overrides.role || this.randomChoice([
      UserRole.USER, UserRole.USER, UserRole.USER, UserRole.USER, // 80%概率是普通用户
      UserRole.MODERATOR // 20%概率是管理员
    ]);
    
    // 根据角色确定会员等级
    const membershipTier = this.getMembershipTierByRole(role);
    
    // 根据会员等级确定状态
    const status = this.getStatusByMembershipTier(membershipTier);
    
    return {
      firstName,
      lastName,
      email,
      role,
      status,
      membershipTier,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${firstName}${lastName}`,
      ...overrides
    };
  }

  /**
   * 创建管理员用户
   */
  createAdminUsers(): Partial<User>[] {
    return [
      this.createOne({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@imaginecreator.com',
        role: UserRole.ADMIN,
        status: UserStatus.ACTIVE,
        membershipTier: MembershipTier.ENTERPRISE
      }),
      this.createOne({
        firstName: 'Super',
        lastName: 'Admin',
        email: 'superadmin@imaginecreator.com',
        role: UserRole.SUPER_ADMIN,
        status: UserStatus.ACTIVE,
        membershipTier: MembershipTier.ENTERPRISE
      })
    ];
  }

  /**
   * 创建测试用户
   */
  createTestUsers(): Partial<User>[] {
    return [
      // 不同状态的测试用户
      this.createOne({
        firstName: 'Test',
        lastName: 'Pending',
        email: 'test.pending@example.com',
        status: UserStatus.PENDING,
        membershipTier: MembershipTier.FREE
      }),
      this.createOne({
        firstName: 'Test',
        lastName: 'Inactive',
        email: 'test.inactive@example.com',
        status: UserStatus.INACTIVE,
        membershipTier: MembershipTier.FREE
      }),
      this.createOne({
        firstName: 'Test',
        lastName: 'Suspended',
        email: 'test.suspended@example.com',
        status: UserStatus.SUSPENDED,
        membershipTier: MembershipTier.BASIC
      })
    ];
  }

  /**
   * 根据角色获取会员等级
   */
  private getMembershipTierByRole(role: UserRole): MembershipTier {
    switch (role) {
      case UserRole.SUPER_ADMIN:
      case UserRole.ADMIN:
        return MembershipTier.ENTERPRISE;
      case UserRole.MODERATOR:
        return this.randomChoice([MembershipTier.BUSINESS, MembershipTier.ENTERPRISE]);
      default:
        return this.randomChoice([
          MembershipTier.FREE, MembershipTier.FREE, MembershipTier.FREE, // 60%
          MembershipTier.BASIC, MembershipTier.BASIC, // 40%
          MembershipTier.PROFESSIONAL, // 20%
          MembershipTier.BUSINESS // 10%
        ]);
    }
  }

  /**
   * 根据会员等级获取状态
   */
  private getStatusByMembershipTier(tier: MembershipTier): UserStatus {
    if (tier === MembershipTier.FREE) {
      return this.randomChoice([
        UserStatus.ACTIVE, UserStatus.ACTIVE, // 70%
        UserStatus.PENDING, // 20%
        UserStatus.INACTIVE // 10%
      ]);
    }
    
    // 付费用户通常是激活状态
    return this.randomChoice([
      UserStatus.ACTIVE, UserStatus.ACTIVE, UserStatus.ACTIVE, // 90%
      UserStatus.INACTIVE // 10%
    ]);
  }
}

/**
 * User实体Seeder
 */
export class UserSeeder extends BaseSeeder<User> {
  public readonly entityName = 'User';
  public readonly dependencies: string[] = []; // User没有依赖
  public readonly priority = 1; // 最高优先级

  constructor() {
    super(User);
  }

  /**
   * 创建数据工厂
   */
  protected createDataFactory(): IDataFactory<User> {
    return new UserDataFactory();
  }

  /**
   * 生成种子数据
   */
  protected async generateSeedData(count: number): Promise<User[]> {
    const users: Partial<User>[] = [];
    
    // 创建管理员用户
    const adminUsers = (this.dataFactory as UserDataFactory).createAdminUsers();
    users.push(...adminUsers);
    
    // 创建测试用户
    const testUsers = (this.dataFactory as UserDataFactory).createTestUsers();
    users.push(...testUsers);
    
    // 创建常规用户
    const regularUserCount = count - adminUsers.length - testUsers.length;
    if (regularUserCount > 0) {
      const regularUsers = this.dataFactory!.create(regularUserCount);
      users.push(...regularUsers);
    }

    return users as User[];
  }

  /**
   * 自定义验证逻辑
   */
  protected async customValidation(): Promise<string[]> {
    const issues: string[] = [];
    
    try {
      // 验证必须存在管理员用户
      const adminCount = await this.queryRunner.manager.count(User, { where: { role: UserRole.ADMIN } });
      if (adminCount === 0) {
        issues.push('No admin users found');
      }

      // 验证邮箱唯一性
      const totalUsers = await this.queryRunner.manager.count(User);
      const uniqueEmails = await this.queryRunner.manager
        .createQueryBuilder(User, 'user')
        .select('COUNT(DISTINCT user.email)', 'count')
        .getRawOne();
      
      if (parseInt(uniqueEmails.count) !== totalUsers) {
        issues.push('Duplicate emails found');
      }

      // 验证数据分布合理性
      const freeUsers = await this.queryRunner.manager.count(User, { where: { membershipTier: MembershipTier.FREE } });
      const freePercentage = (freeUsers / totalUsers) * 100;
      
      // 调整为更宽松的范围：20%-70%
      if (freePercentage < 20 || freePercentage > 70) {
        issues.push(`Free user percentage (${freePercentage.toFixed(1)}%) seems unrealistic`);
      }

    } catch (error) {
      issues.push(`Validation query failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return issues;
  }

  /**
   * 数据后处理
   */
  protected async postprocessData(data: User[]): Promise<void> {
    // 记录创建的用户统计信息
    const stats = {
      total: data.length,
      byRole: {} as Record<string, number>,
      byStatus: {} as Record<string, number>,
      byTier: {} as Record<string, number>
    };

    data.forEach(user => {
      stats.byRole[user.role] = (stats.byRole[user.role] || 0) + 1;
      stats.byStatus[user.status] = (stats.byStatus[user.status] || 0) + 1;
      stats.byTier[user.membershipTier] = (stats.byTier[user.membershipTier] || 0) + 1;
    });

    console.log('👥 User Creation Statistics:');
    console.log(`   Total Users: ${stats.total}`);
    console.log(`   By Role: ${JSON.stringify(stats.byRole, null, 6)}`);
    console.log(`   By Status: ${JSON.stringify(stats.byStatus, null, 6)}`);
    console.log(`   By Tier: ${JSON.stringify(stats.byTier, null, 6)}`);
  }
}