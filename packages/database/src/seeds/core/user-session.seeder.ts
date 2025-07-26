/**
 * @fileoverview 现代化UserSession实体Seeder
 * 
 * 负责用户会话数据的生成，包括设备追踪、安全监控和位置信息
 */

import { UserSession } from '../../entities/core/user-session.entity';
import { User } from '../../entities/core/user.entity';
import { BaseSeeder } from '../base/base.seeder';
import { IDataFactory } from '../base/interfaces';
import { BaseDataFactory } from '../factories/data.factory';
import { 
  SessionStatus, 
  SecurityLevel,
  UserRole,
  MembershipTier 
} from '@imagine-creator/shared/src/enums';
import { 
  DeviceInfo,
  SessionLocation,
  SecurityFlag,
  SessionLimits
} from '@imagine-creator/shared/src/types/security.types';
import * as crypto from 'crypto';

/**
 * UserSession数据工厂
 */
class UserSessionDataFactory extends BaseDataFactory<UserSession> {
  private users: User[] = [];

  setUsers(users: User[]): void {
    this.users = users;
  }

  createOne(overrides: Partial<UserSession> = {}): Partial<UserSession> {
    if (this.users.length === 0) {
      throw new Error('No users available for UserSession creation');
    }

    const user = overrides.userId ? 
      this.users.find(u => u.id === overrides.userId) || this.randomChoice(this.users) :
      this.randomChoice(this.users);

    const now = new Date();
    const sessionAge = this.generateSessionAge();
    const createdAt = new Date(now.getTime() - sessionAge);
    
    // 生成设备和位置信息
    const deviceInfo = this.generateDeviceInfo();
    const userAgent = this.generateUserAgent(deviceInfo);
    const ipAddress = this.generateIPAddress();
    const location = this.generateLocation(ipAddress);
    
    // 生成会话状态和安全信息
    const sessionStatus = this.generateSessionStatus(user, sessionAge);
    const securityFlags = this.generateSecurityFlags(deviceInfo, location, user);
    const riskScore = this.calculateRiskScore(securityFlags, location);
    
    // 生成会话时间线
    const timeline = this.generateSessionTimeline(createdAt, sessionStatus, sessionAge);
    
    return {
      userId: user.id,
      tokenHash: this.generateTokenHash(),
      status: sessionStatus,
      deviceId: deviceInfo.deviceId,
      deviceInfo,
      userAgent,
      ipAddress,
      location,
      createdAt,
      lastActivityAt: timeline.lastActivityAt,
      expiresAt: timeline.expiresAt,
      terminatedAt: timeline.terminatedAt,
      securityFlags,
      riskScore,
      metadata: this.generateMetadata(user, deviceInfo, sessionStatus),
      ...overrides
    };
  }

  /**
   * 为所有用户创建会话（可能多个会话每个用户）
   */
  createSessionsForUsers(users: User[]): Partial<UserSession>[] {
    this.setUsers(users);
    const sessions: Partial<UserSession>[] = [];
    
    users.forEach(user => {
      // 根据用户类型决定会话数量
      const sessionCount = this.getSessionCountForUser(user);
      
      for (let i = 0; i < sessionCount; i++) {
        sessions.push(this.createOne({ userId: user.id }));
      }
    });
    
    return sessions;
  }

  /**
   * 生成会话年龄（毫秒）
   */
  private generateSessionAge(): number {
    // 大部分会话是最近的，少数是较老的
    const ageDistribution = [
      { weight: 0.4, range: [0, 1] },           // 过去1天
      { weight: 0.3, range: [1, 7] },          // 过去7天
      { weight: 0.2, range: [7, 30] },         // 过去30天
      { weight: 0.1, range: [30, 90] }         // 过去90天
    ];
    
    const selected = this.randomWeightedChoice(ageDistribution);
    const days = this.randomNumber(selected.range[0], selected.range[1]);
    return days * 24 * 60 * 60 * 1000;
  }

  /**
   * 生成设备信息
   */
  private generateDeviceInfo(): DeviceInfo {
    const deviceTypes = [
      { type: 'desktop' as const, weight: 0.5 },
      { type: 'mobile' as const, weight: 0.4 },
      { type: 'tablet' as const, weight: 0.1 }
    ];

    const osDistribution = {
      desktop: ['Windows', 'macOS', 'Linux'],
      mobile: ['iOS', 'Android'],
      tablet: ['iOS', 'Android', 'Windows']
    };

    const browserDistribution = {
      desktop: ['Chrome', 'Firefox', 'Safari', 'Edge', 'Opera'],
      mobile: ['Chrome Mobile', 'Safari Mobile', 'Samsung Internet', 'Firefox Mobile'],
      tablet: ['Chrome', 'Safari', 'Firefox', 'Edge']
    };

    const deviceType = this.randomWeightedChoice(deviceTypes).type;
    const os = this.randomChoice(osDistribution[deviceType]);
    const browser = this.randomChoice(browserDistribution[deviceType]);
    const deviceId = this.generateDeviceId();

    return {
      deviceId,
      deviceType,
      type: deviceType, // For backward compatibility
      os,
      browser,
      userAgent: '', // Will be set by generateUserAgent
    };
  }

  /**
   * 生成用户代理字符串
   */
  private generateUserAgent(deviceInfo: DeviceInfo): string {
    const userAgents = {
      'Chrome-Windows': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Chrome-macOS': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Safari-macOS': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
      'Chrome Mobile-iOS': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.0.0 Mobile/15E148 Safari/604.1',
      'Safari Mobile-iOS': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      'Chrome Mobile-Android': 'Mozilla/5.0 (Linux; Android 13; SM-G998B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
      'Firefox-Windows': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101 Firefox/120.0',
      'Edge-Windows': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.2210.91'
    };

    const key = `${deviceInfo.browser}-${deviceInfo.os}` as keyof typeof userAgents;
    return userAgents[key] || userAgents['Chrome-Windows'];
  }

  /**
   * 生成IP地址
   */
  private generateIPAddress(): string {
    // 生成不同类型的IP地址
    const ipTypes = [
      { type: 'home', weight: 0.6 },       // 家庭网络
      { type: 'office', weight: 0.25 },    // 办公网络
      { type: 'public', weight: 0.1 },     // 公共WiFi
      { type: 'vpn', weight: 0.05 }        // VPN
    ];

    const ipType = this.randomWeightedChoice(ipTypes).type;
    
    // 生成常见的IP段
    const ipRanges = {
      home: ['192.168.', '10.0.', '172.16.'],
      office: ['10.0.', '172.16.', '172.20.'],
      public: ['203.0.', '8.8.', '1.1.'],
      vpn: ['185.', '91.', '46.']
    };

    const prefix = this.randomChoice(ipRanges[ipType]);
    const suffix = `${this.randomNumber(1, 254)}.${this.randomNumber(1, 254)}`;
    return prefix + suffix;
  }

  /**
   * 生成位置信息
   */
  private generateLocation(ipAddress: string): SessionLocation {
    // 基于IP类型生成位置
    const isVpn = ipAddress.startsWith('185.') || ipAddress.startsWith('91.');
    const isTor = this.randomBoolean(0.01); // 1%概率是Tor
    
    const locations = [
      { country: 'US', city: 'New York', timezone: 'America/New_York', coordinates: [40.7128, -74.0060] },
      { country: 'US', city: 'San Francisco', timezone: 'America/Los_Angeles', coordinates: [37.7749, -122.4194] },
      { country: 'GB', city: 'London', timezone: 'Europe/London', coordinates: [51.5074, -0.1278] },
      { country: 'DE', city: 'Berlin', timezone: 'Europe/Berlin', coordinates: [52.5200, 13.4050] },
      { country: 'FR', city: 'Paris', timezone: 'Europe/Paris', coordinates: [48.8566, 2.3522] },
      { country: 'JP', city: 'Tokyo', timezone: 'Asia/Tokyo', coordinates: [35.6762, 139.6503] },
      { country: 'AU', city: 'Sydney', timezone: 'Australia/Sydney', coordinates: [-33.8688, 151.2093] },
      { country: 'CA', city: 'Toronto', timezone: 'America/Toronto', coordinates: [43.6532, -79.3832] }
    ];

    const location = this.randomChoice(locations);
    
    return {
      country: location.country,
      city: location.city,
      region: location.city, // Simplified
      timezone: location.timezone,
      coordinates: location.coordinates as [number, number],
      accuracy: this.randomNumber(100, 10000), // meters
      isVpn,
      isTor,
      isp: isVpn ? 'VPN Provider' : this.randomChoice(['Comcast', 'Verizon', 'AT&T', 'Spectrum', 'Deutsche Telekom', 'BT Group'])
    };
  }

  /**
   * 生成会话状态
   */
  private generateSessionStatus(user: User, sessionAge: number): SessionStatus {
    const hoursAge = sessionAge / (60 * 60 * 1000);
    
    // 根据用户类型和会话年龄决定状态
    const isHighPrivilegeUser = user.role === UserRole.ADMIN || 
                               user.role === UserRole.SUPER_ADMIN ||
                               user.membershipTier === MembershipTier.ENTERPRISE;
    
    // 活跃会话的概率
    let activeRate = 0.7;
    if (hoursAge > 24) activeRate = 0.3;
    if (hoursAge > 168) activeRate = 0.1; // 一周以上
    
    // 高权限用户的会话更可能被主动终止
    if (isHighPrivilegeUser) {
      const suspiciousRate = 0.05;
      const terminatedRate = 0.1;
      
      if (this.randomBoolean(suspiciousRate)) return SessionStatus.SUSPICIOUS;
      if (this.randomBoolean(terminatedRate)) return SessionStatus.TERMINATED;
    }
    
    return this.randomBoolean(activeRate) ? SessionStatus.ACTIVE : SessionStatus.EXPIRED;
  }

  /**
   * 生成安全标记
   */
  private generateSecurityFlags(deviceInfo: DeviceInfo, location: SessionLocation, user: User): SecurityFlag[] {
    const flags: SecurityFlag[] = [];
    
    // 新设备检测
    if (this.randomBoolean(0.1)) {
      flags.push({
        type: 'NEW_DEVICE',
        severity: SecurityLevel.MEDIUM,
        timestamp: new Date(),
        description: `New ${deviceInfo.type} device detected`,
        autoResolved: false
      });
    }
    
    // 异常位置
    if (this.randomBoolean(0.05)) {
      flags.push({
        type: 'UNUSUAL_LOCATION',
        severity: SecurityLevel.MEDIUM,
        timestamp: new Date(),
        description: `Login from unusual location: ${location.city}, ${location.country}`,
        autoResolved: false
      });
    }
    
    // VPN检测
    if (location.isVpn) {
      flags.push({
        type: 'VPN_DETECTED',
        severity: SecurityLevel.LOW,
        timestamp: new Date(),
        description: 'VPN connection detected',
        autoResolved: false
      });
    }
    
    // Tor检测
    if (location.isTor) {
      flags.push({
        type: 'TOR_DETECTED',
        severity: SecurityLevel.HIGH,
        timestamp: new Date(),
        description: 'Tor network connection detected',
        autoResolved: false
      });
    }
    
    // 可疑活动
    if (this.randomBoolean(0.02)) {
      flags.push({
        type: 'SUSPICIOUS_ACTIVITY',
        severity: this.randomChoice([SecurityLevel.MEDIUM, SecurityLevel.HIGH]),
        timestamp: new Date(),
        description: 'Unusual activity pattern detected',
        autoResolved: false
      });
    }
    
    return flags;
  }

  /**
   * 计算风险评分
   */
  private calculateRiskScore(securityFlags: SecurityFlag[], location: SessionLocation): number {
    let score = 0;
    
    // 基础风险因素
    if (location.isVpn) score += 0.2;
    if (location.isTor) score += 0.6;
    
    // 安全标记影响
    securityFlags.forEach(flag => {
      switch (flag.severity) {
        case SecurityLevel.LOW: score += 0.1; break;
        case SecurityLevel.MEDIUM: score += 0.2; break;
        case SecurityLevel.HIGH: score += 0.4; break;
        case SecurityLevel.CRITICAL: score += 0.6; break;
      }
    });
    
    return Math.min(1.0, score);
  }

  /**
   * 生成会话时间线
   */
  private generateSessionTimeline(createdAt: Date, status: SessionStatus, sessionAge: number) {
    const now = new Date();
    const sessionEnd = status === SessionStatus.TERMINATED ? 
      new Date(createdAt.getTime() + sessionAge * 0.8) : // 提前终止
      undefined;
    
    // 最后活动时间
    const maxLastActivity = sessionEnd || now;
    const minLastActivity = new Date(createdAt.getTime() + sessionAge * 0.1);
    const lastActivityAt = this.randomDate(minLastActivity, maxLastActivity);
    
    // 过期时间
    const sessionDuration = status === SessionStatus.ACTIVE ? 
      this.randomNumber(1, 24) : // 1-24小时
      this.randomNumber(0.5, 8); // 0.5-8小时
    const expiresAt = new Date(createdAt.getTime() + sessionDuration * 60 * 60 * 1000);
    
    return {
      lastActivityAt,
      expiresAt,
      terminatedAt: sessionEnd
    };
  }

  /**
   * 生成会话元数据
   */
  private generateMetadata(user: User, deviceInfo: DeviceInfo, status: SessionStatus): Record<string, any> {
    const metadata: Record<string, any> = {
      loginMethod: this.randomChoice(['password', 'social', 'sso', '2fa']),
      sessionSource: this.randomChoice(['web', 'mobile_app', 'api']),
      rememberMe: this.randomBoolean(0.6),
      initialUserAgent: deviceInfo.userAgent,
    };
    
    if (status === SessionStatus.TERMINATED) {
      metadata.terminationReason = this.randomChoice([
        'user_logout',
        'admin_termination',
        'security_policy',
        'device_lost',
        'suspicious_activity'
      ]);
    }
    
    // 企业用户有额外的元数据
    if (user.membershipTier === MembershipTier.ENTERPRISE) {
      metadata.complianceFlags = {
        gdprCompliant: true,
        dataResidency: this.randomChoice(['US', 'EU', 'APAC']),
        auditRequired: this.randomBoolean(0.3)
      };
    }
    
    return metadata;
  }

  /**
   * 根据用户类型决定会话数量
   */
  private getSessionCountForUser(user: User): number {
    // 根据用户角色和会员等级决定会话数量
    const baseCount = {
      [UserRole.USER]: 1,
      [UserRole.MODERATOR]: 2,
      [UserRole.ADMIN]: 3,
      [UserRole.SUPER_ADMIN]: 4
    }[user.role] || 1;
    
    const membershipMultiplier = {
      [MembershipTier.FREE]: 1,
      [MembershipTier.BASIC]: 1,
      [MembershipTier.PROFESSIONAL]: 1.5,
      [MembershipTier.BUSINESS]: 2,
      [MembershipTier.ENTERPRISE]: 3
    }[user.membershipTier] || 1;
    
    const count = Math.ceil(baseCount * membershipMultiplier);
    
    // 添加随机变化
    return this.randomNumber(Math.max(1, count - 1), count + 2);
  }

  /**
   * 生成设备ID
   */
  private generateDeviceId(): string {
    return crypto.randomBytes(8).toString('hex');
  }

  /**
   * 生成令牌哈希
   */
  private generateTokenHash(): string {
    return crypto.randomBytes(32).toString('hex');
  }
}

/**
 * UserSession实体Seeder
 */
export class UserSessionSeeder extends BaseSeeder<UserSession> {
  public readonly entityName = 'UserSession';
  public readonly dependencies = ['User']; // 依赖User
  public readonly priority = 4; // 在User、UserAuth、UserPreferences之后

  private userRepository: any;
  private userEntity = User; // 用于验证查询

  constructor() {
    super(UserSession);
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
  protected createDataFactory(): IDataFactory<UserSession> {
    return new UserSessionDataFactory();
  }

  /**
   * 生成种子数据
   */
  protected async generateSeedData(count: number): Promise<UserSession[]> {
    // 获取所有用户
    const users = await this.userRepository.find();
    if (users.length === 0) {
      throw new Error('No users found. Please seed users first.');
    }

    const factory = this.dataFactory as UserSessionDataFactory;
    
    // 为用户创建会话（每个用户可能有多个会话）
    const sessionData = factory.createSessionsForUsers(users);
    
    console.log(`📱 Creating sessions for ${users.length} users (${sessionData.length} total sessions)`);
    
    return sessionData as UserSession[];
  }

  /**
   * 自定义验证逻辑
   */
  protected async customValidation(): Promise<string[]> {
    const issues: string[] = [];
    
    try {
      // 验证每个用户都有至少一个会话
      const userCount = await this.userRepository.count();
      const sessionsWithoutUser = await this.repository
        .createQueryBuilder('session')
        .leftJoin('session.user', 'user')
        .where('user.id IS NULL')
        .getCount();

      if (sessionsWithoutUser > 0) {
        issues.push(`Found ${sessionsWithoutUser} sessions without valid user references`);
      }

      // 验证tokenHash唯一性
      const totalSessions = await this.repository.count();
      const uniqueTokens = await this.repository
        .createQueryBuilder('session')
        .select('COUNT(DISTINCT session.tokenHash)', 'count')
        .getRawOne();

      if (parseInt(uniqueTokens.count) !== totalSessions) {
        issues.push('Token hash uniqueness constraint violated');
      }

      // 验证活跃会话没有过期
      const expiredActiveSessions = await this.repository
        .createQueryBuilder('session')
        .where('session.status = :status', { status: SessionStatus.ACTIVE })
        .andWhere('session.expiresAt < :now', { now: new Date() })
        .getCount();

      if (expiredActiveSessions > 0) {
        issues.push(`Found ${expiredActiveSessions} active sessions that are expired`);
      }

      // 验证已终止的会话有terminatedAt时间
      const terminatedWithoutDate = await this.repository
        .createQueryBuilder('session')
        .where('session.status = :status', { status: SessionStatus.TERMINATED })
        .andWhere('session.terminatedAt IS NULL')
        .getCount();

      if (terminatedWithoutDate > 0) {
        issues.push(`Found ${terminatedWithoutDate} terminated sessions without termination date`);
      }

    } catch (error) {
      issues.push(`Validation query failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return issues;
  }

  /**
   * 数据后处理
   */
  protected async postprocessData(data: UserSession[]): Promise<void> {
    // 统计生成的会话数据
    const stats = {
      total: data.length,
      byStatus: {} as Record<SessionStatus, number>,
      byDeviceType: {} as Record<string, number>,
      withSecurityFlags: data.filter(s => s.securityFlags && s.securityFlags.length > 0).length,
      highRiskSessions: data.filter(s => s.riskScore >= 0.5).length,
      vpnSessions: data.filter(s => s.location?.isVpn).length,
      torSessions: data.filter(s => s.location?.isTor).length,
      activeSessions: data.filter(s => s.status === SessionStatus.ACTIVE).length,
      suspiciousSessions: data.filter(s => s.status === SessionStatus.SUSPICIOUS).length
    };

    // 统计状态分布
    Object.values(SessionStatus).forEach(status => {
      stats.byStatus[status] = data.filter(s => s.status === status).length;
    });

    // 统计设备类型分布
    data.forEach(session => {
      const deviceType = session.deviceInfo?.type || 'unknown';
      stats.byDeviceType[deviceType] = (stats.byDeviceType[deviceType] || 0) + 1;
    });

    console.log('📱 UserSession Creation Statistics:');
    console.log(`   Total Sessions: ${stats.total}`);
    console.log(`   Status Distribution: ${JSON.stringify(stats.byStatus, null, 6)}`);
    console.log(`   Device Types: ${JSON.stringify(stats.byDeviceType, null, 6)}`);
    console.log(`   With Security Flags: ${stats.withSecurityFlags} (${(stats.withSecurityFlags/stats.total*100).toFixed(1)}%)`);
    console.log(`   High Risk (≥0.5): ${stats.highRiskSessions} (${(stats.highRiskSessions/stats.total*100).toFixed(1)}%)`);
    console.log(`   VPN Sessions: ${stats.vpnSessions} (${(stats.vpnSessions/stats.total*100).toFixed(1)}%)`);
    console.log(`   Tor Sessions: ${stats.torSessions} (${(stats.torSessions/stats.total*100).toFixed(1)}%)`);
    console.log(`   Currently Active: ${stats.activeSessions} (${(stats.activeSessions/stats.total*100).toFixed(1)}%)`);
    console.log(`   Suspicious: ${stats.suspiciousSessions} (${(stats.suspiciousSessions/stats.total*100).toFixed(1)}%)`);
  }
}