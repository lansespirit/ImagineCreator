import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import {
  AuthResponseDto,
  CreateUserDto,
  InvalidCredentialsException,
  JwtPayload,
  LoginDto,
  UpdateUserDto,
  UserAlreadyExistsException,
  UserNotActiveException,
  UserNotFoundException,
  UserResponseDto,
  UserStatus,
} from '@imagine-creator/shared';
import { User } from '@imagine-creator/database';
import { AppConfig } from './config/app.config';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<AppConfig>
  ) {}

  async createUser(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new UserAlreadyExistsException(createUserDto.email);
    }

    const user = this.userRepository.create(createUserDto);
    const savedUser = await this.userRepository.save(user);

    return this.toResponseDto(savedUser);
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.userRepository.findOne({
      where: { email: loginDto.email },
    });

    if (!user) {
      throw new InvalidCredentialsException();
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UserNotActiveException();
    }

    const isPasswordValid = await user.validatePassword(loginDto.password);
    if (!isPasswordValid) {
      throw new InvalidCredentialsException();
    }

    // Update last login
    user.lastLoginAt = new Date();
    await this.userRepository.save(user);

    const tokens = await this.generateTokens(user);

    return {
      user: this.toResponseDto(user),
      ...tokens,
    };
  }

  async findById(id: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new UserNotFoundException(`ID: ${id}`);
    }

    return this.toResponseDto(user);
  }

  async findByEmail(email: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new UserNotFoundException(`email: ${email}`);
    }

    return this.toResponseDto(user);
  }

  async updateUser(
    id: string,
    updateUserDto: UpdateUserDto
  ): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new UserNotFoundException(`ID: ${id}`);
    }

    Object.assign(user, updateUserDto);
    const updatedUser = await this.userRepository.save(user);

    return this.toResponseDto(updatedUser);
  }

  async validateUser(
    email: string,
    password: string
  ): Promise<UserResponseDto | null> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user || user.status !== UserStatus.ACTIVE) {
      return null;
    }

    const isPasswordValid = await user.validatePassword(password);
    if (!isPasswordValid) {
      return null;
    }

    return this.toResponseDto(user);
  }

  async refreshToken(refreshToken: string): Promise<AuthResponseDto> {
    try {
      const jwtConfig = this.configService.get('jwt', { infer: true });
      if (!jwtConfig) {
        throw new Error('JWT configuration is required');
      }
      
      const payload = this.jwtService.verify(refreshToken, {
        secret: jwtConfig.refreshSecret,
      });

      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
      });

      if (!user || user.status !== UserStatus.ACTIVE) {
        throw new InvalidCredentialsException();
      }

      const tokens = await this.generateTokens(user);

      return {
        user: this.toResponseDto(user),
        ...tokens,
      };
    } catch {
      throw new InvalidCredentialsException();
    }
  }

  private async generateTokens(
    user: User
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const jwtConfig = this.configService.get('jwt', { infer: true });
    if (!jwtConfig) {
      throw new Error('JWT configuration is required');
    }

    const accessToken = this.jwtService.sign(payload, {
      secret: jwtConfig.secret,
      expiresIn: jwtConfig.expiresIn,
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: jwtConfig.refreshSecret,
      expiresIn: jwtConfig.refreshExpiresIn,
    });

    return { accessToken, refreshToken };
  }

  private toResponseDto(user: User): UserResponseDto {
    const response: UserResponseDto = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      role: user.role,
      status: user.status,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    // 只有当值存在时才添加可选属性
    if (user.avatar) {
      response.avatar = user.avatar;
    }
    if (user.lastLoginAt) {
      response.lastLoginAt = user.lastLoginAt;
    }

    return response;
  }
}
