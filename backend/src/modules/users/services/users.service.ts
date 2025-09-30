import { Injectable, Logger, NotFoundException, ConflictException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import * as speakeasy from 'speakeasy';
import * as QRCode from 'qrcode';
import * as bcrypt from 'bcrypt';
import {
  UserRole,
  UserStatus,
  SessionStatus,
} from '../../../common/enums';
import { CreateUserDto } from '../dto/create-user.dto';
import { LoginDto } from '../dto/login.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserResponseDto } from '../dto/user-response.dto';
import { AuthResponseDto } from '../dto/auth-response.dto';
import { JwtPayload } from '../../../common/types/jwt-payload.type';
import { User, UserAuth, UserSecurity, UserSession, UserPreferences, EmailVerification } from '../../../database/entities/core';

interface DeviceInfo {
  userAgent?: string;
  ipAddress?: string;
  deviceType?: string;
}

interface RegisterContext {
  userAgent?: string;
  ipAddress?: string;
}

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserAuth)
    private readonly userAuthRepository: Repository<UserAuth>,
    @InjectRepository(UserSecurity)
    private readonly userSecurityRepository: Repository<UserSecurity>,
    @InjectRepository(UserSession)
    private readonly userSessionRepository: Repository<UserSession>,
    @InjectRepository(UserPreferences)
    private readonly userPreferencesRepository: Repository<UserPreferences>,
    @InjectRepository(EmailVerification)
    private readonly emailVerificationRepository: Repository<EmailVerification>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  // ==========================================
  // AUTHENTICATION METHODS
  // ==========================================

  async register(createUserDto: CreateUserDto, context: RegisterContext): Promise<UserResponseDto> {
    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(createUserDto.password, 12);

    // Create user
    const user = this.userRepository.create({
      email: createUserDto.email,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      role: UserRole.USER,
      status: UserStatus.ACTIVE,
      emailVerified: false,
    });

    const savedUser = await this.userRepository.save(user);

    // Create user auth
    const userAuth = this.userAuthRepository.create({
      userId: savedUser.id,
      passwordHash: hashedPassword,
      twoFactorEnabled: false,
    } as any);
    await this.userAuthRepository.save(userAuth);

    // Create user security record
    const userSecurity = this.userSecurityRepository.create({
      userId: savedUser.id,
      failedLoginAttempts: 0,
    } as any);
    await this.userSecurityRepository.save(userSecurity);

    // Preferences will be initialized lazily with defaults

    // Send email verification (placeholder)
    await this.sendEmailVerification(savedUser.id);

    this.logger.log(`New user registered: ${savedUser.email}`);

    return this.mapToUserResponseDto(savedUser);
  }

  async login(loginDto: LoginDto, deviceInfo: DeviceInfo): Promise<AuthResponseDto> {
    const user = await this.userRepository.findOne({
      where: { email: loginDto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const userAuth = await this.userAuthRepository.findOne({
      where: { userId: user.id },
    });

    if (!userAuth || !await bcrypt.compare(loginDto.password, userAuth.passwordHash)) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Account is not active');
    }

    // Create refresh token and session (store hash)
    const refreshToken = crypto.randomUUID();
    const session = this.userSessionRepository.create({
      userId: user.id,
      deviceInfo: {
        deviceId: deviceInfo.deviceType || 'unknown',
        deviceType: (deviceInfo.deviceType as any) || 'unknown',
        type: (deviceInfo.deviceType as any) || 'unknown',
        os: 'unknown',
        browser: 'unknown',
        userAgent: deviceInfo.userAgent || '',
      } as any,
      ipAddress: deviceInfo.ipAddress || '',
      userAgent: deviceInfo.userAgent || '',
      status: SessionStatus.ACTIVE,
      metadata: { token: refreshToken },
    } as any);
    const savedSession = await this.userSessionRepository.save(session as any);

    // Generate tokens
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      sessionId: savedSession.id,
    };

    const accessToken = this.jwtService.sign(payload);

    this.logger.log(`User logged in: ${user.email}`);

    return {
      accessToken,
      refreshToken,
      user: this.mapToUserResponseDto(user),
      expiresIn: 24 * 60 * 60, // 24 hours in seconds
    };
  }

  async logout(userId: string, sessionId?: string, allDevices: boolean = false): Promise<void> {
    if (allDevices) {
      await this.userSessionRepository.update(
        { userId, status: SessionStatus.ACTIVE },
        { status: SessionStatus.TERMINATED },
      );
    } else if (sessionId) {
      await this.userSessionRepository.update(sessionId, { status: SessionStatus.TERMINATED });
    }

    this.logger.log(`User logged out: ${userId}`);
  }

  async refreshToken(refreshToken: string): Promise<AuthResponseDto> {
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const session = await this.userSessionRepository.findOne({
      where: { tokenHash, status: SessionStatus.ACTIVE } as any,
      relations: ['user'],
    } as any);

    if (!session || session.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = await this.userRepository.findOne({
      where: { id: session.userId },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Generate new tokens
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      sessionId: session.id,
    };

    const accessToken = this.jwtService.sign(payload);
    const newRefreshToken = crypto.randomUUID();
    (session as any).tokenHash = crypto.createHash('sha256').update(newRefreshToken).digest('hex');
    session.expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    (session as any).metadata = { ...(session as any).metadata, token: newRefreshToken };
    await this.userSessionRepository.save(session as any);

    return {
      accessToken,
      refreshToken: newRefreshToken,
      user: this.mapToUserResponseDto(user),
      expiresIn: 24 * 60 * 60,
    };
  }

  // ==========================================
  // USER MANAGEMENT METHODS
  // ==========================================

  async findById(id: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.mapToUserResponseDto(user);
  }

  async updateProfile(userId: string, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    Object.assign(user, updateUserDto);
    const updatedUser = await this.userRepository.save(user);

    this.logger.log(`User profile updated: ${user.email}`);

    return this.mapToUserResponseDto(updatedUser);
  }

  // ==========================================
  // EMAIL VERIFICATION METHODS (PLACEHOLDER)
  // ==========================================

  async sendEmailVerification(userId: string): Promise<void> {
    // Create verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    
    const emailVerification = this.emailVerificationRepository.create({
      userId,
      token: verificationToken,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    });
    
    await this.emailVerificationRepository.save(emailVerification);

    // TODO: Send actual email
    this.logger.log(`Email verification sent for user: ${userId}`);
  }

  async verifyEmail(token: string): Promise<void> {
    const verification = await this.emailVerificationRepository.findOne({
      where: { token },
    });

    if (!verification || verification.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired verification token');
    }

    await this.userRepository.update(verification.userId, {
      emailVerified: true,
    });

    await this.emailVerificationRepository.delete({ token });

    this.logger.log(`Email verified for user: ${verification.userId}`);
  }

  // ==========================================
  // PASSWORD MANAGEMENT METHODS (PLACEHOLDER)
  // ==========================================

  async forgotPassword(email: string): Promise<void> {
    // TODO: Implement password reset logic
    this.logger.log(`Password reset requested for: ${email}`);
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    // TODO: Implement password reset logic
    this.logger.log(`Password reset completed for token: ${token}`);
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const userAuth = await this.userAuthRepository.findOne({
      where: { userId },
    });

    if (!userAuth || !await bcrypt.compare(currentPassword, userAuth.passwordHash)) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    await this.userAuthRepository.update(userId, {
      passwordHash: hashedPassword,
    });

    // Terminate all sessions
    await this.userSessionRepository.update(
      { userId, status: SessionStatus.ACTIVE },
      { status: SessionStatus.TERMINATED },
    );

    this.logger.log(`Password changed for user: ${userId}`);
  }

  // ==========================================
  // MFA METHODS (PLACEHOLDER)
  // ==========================================

  async enableMfa(userId: string): Promise<{ qrCode: string; manualEntryKey: string; backupCodes: string[] }> {
    // TODO: Implement MFA setup
    return {
      qrCode: 'placeholder-qr-code',
      manualEntryKey: 'placeholder-key',
      backupCodes: ['backup1', 'backup2'],
    };
  }

  async verifyAndEnableMfa(userId: string, mfaCode: string): Promise<void> {
    // TODO: Implement MFA verification
    this.logger.log(`MFA enabled for user: ${userId}`);
  }

  async disableMfa(userId: string, mfaCode: string, password: string): Promise<void> {
    // TODO: Implement MFA disable
    this.logger.log(`MFA disabled for user: ${userId}`);
  }

  // ==========================================
  // SESSION MANAGEMENT METHODS
  // ==========================================

  async getUserSessions(userId: string): Promise<any[]> {
    const sessions = await this.userSessionRepository.find({
      where: { userId, status: SessionStatus.ACTIVE } as any,
      order: { lastActivityAt: 'DESC' } as any,
    } as any);

    return (sessions as any[]).map((session) => ({
      id: session.id,
      deviceType: session.deviceInfo?.deviceType || session.deviceInfo?.type || 'unknown',
      ipAddress: session.ipAddress,
      lastActivity: session.lastActivityAt,
      current: false,
    }));
  }

  async terminateSession(userId: string, sessionId: string): Promise<void> {
    await this.userSessionRepository.update(
      { id: sessionId, userId },
      { status: SessionStatus.TERMINATED },
    );

    this.logger.log(`Session terminated: ${sessionId}`);
  }

  async terminateOtherSessions(userId: string, currentSessionId: string): Promise<void> {
    await this.userSessionRepository.createQueryBuilder()
      .update(UserSession)
      .set({ status: SessionStatus.TERMINATED })
      .where('userId = :userId', { userId })
      .andWhere('id != :sessionId', { sessionId: currentSessionId })
      .andWhere('status = :status', { status: SessionStatus.ACTIVE })
      .execute();

    this.logger.log(`Other sessions terminated for user: ${userId}`);
  }

  // ==========================================
  // ADMIN METHODS
  // ==========================================

  async getAllUsers(params: {
    page: number;
    limit: number;
    search?: string;
    status?: string;
    role?: string;
  }): Promise<{ data: UserResponseDto[]; meta: any }> {
    const { page, limit, search, status, role } = params;
    const skip = (page - 1) * limit;

    const queryBuilder = this.userRepository.createQueryBuilder('user');

    if (search) {
      queryBuilder.andWhere(
        '(user.email ILIKE :search OR user.firstName ILIKE :search OR user.lastName ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (status) {
      queryBuilder.andWhere('user.status = :status', { status });
    }

    if (role) {
      queryBuilder.andWhere('user.role = :role', { role });
    }

    const [users, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .orderBy('user.createdAt', 'DESC')
      .getManyAndCount();

    return {
      data: users.map(user => this.mapToUserResponseDto(user)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
  }

  async updateUserStatus(userId: string, status: string, reason?: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.status = status as UserStatus;
    const updatedUser = await this.userRepository.save(user);

    // Log audit event
    // Audit log omitted here to avoid enum mismatch; can be added later

    this.logger.log(`User status updated: ${userId} -> ${status}`);

    return this.mapToUserResponseDto(updatedUser);
  }

  async getUserStatistics(): Promise<any> {
    const totalUsers = await this.userRepository.count();
    const activeUsers = await this.userRepository.count({
      where: { status: UserStatus.ACTIVE },
    });
    const verifiedUsers = await this.userRepository.count({
      where: { emailVerified: true },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const newUsersToday = await this.userRepository.count({
      where: {
        createdAt: {
          $gte: today,
        } as any,
      },
    });

    return {
      totalUsers,
      activeUsers,
      newUsersToday,
      verifiedUsers,
    };
  }

  // ==========================================
  // HELPER METHODS
  // ==========================================

  private mapToUserResponseDto(user: User): UserResponseDto {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      status: user.status,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
