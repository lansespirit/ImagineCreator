import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from '../../../src/modules/users/services/users.service';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { User } from '../../../src/database/entities/core/user.entity';
import { UserSession } from '../../../src/database/entities/core/user-session.entity';
import { TestUtils } from '../../setup';
import { ConflictException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

// Mock bcrypt
jest.mock('bcrypt');
const bcryptMock = bcrypt as jest.Mocked<typeof bcrypt>;

describe('UsersService', () => {
  let service: UsersService;
  let userRepository: Repository<User>;
  let sessionRepository: Repository<UserSession>;
  let jwtService: JwtService;
  let configService: ConfigService;

  const mockUserRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const mockSessionRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: getRepositoryToken(UserSession),
          useValue: mockSessionRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    sessionRepository = module.get<Repository<UserSession>>(getRepositoryToken(UserSession));
    jwtService = module.get<JwtService>(JwtService);
    configService = module.get<ConfigService>(ConfigService);

    // Setup default config mocks
    mockConfigService.get.mockImplementation((key: string) => {
      const config: Record<string, any> = {
        'jwt.secret': 'test-secret',
        'jwt.expiresIn': '1h',
        'jwt.refreshExpiresIn': '7d',
      };
      return config[key];
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    const registerDto = {
      email: 'test@example.com',
      password: 'password123',
      firstName: 'Test',
      lastName: 'User',
    };

    it('should successfully register a new user', async () => {
      const hashedPassword = 'hashed-password';
      const mockUser = TestUtils.createMockUser({
        email: registerDto.email,
        firstName: registerDto.firstName,
        lastName: registerDto.lastName,
      });

      bcryptMock.hash.mockResolvedValue(hashedPassword);
      mockUserRepository.findOne.mockResolvedValue(null);
      mockUserRepository.create.mockReturnValue({ ...mockUser, password: hashedPassword });
      mockUserRepository.save.mockResolvedValue(mockUser);

      const result = await service.register(registerDto);

      expect(result).toEqual(expect.objectContaining({
        email: registerDto.email,
        firstName: registerDto.firstName,
        lastName: registerDto.lastName,
      }));
      expect(bcryptMock.hash).toHaveBeenCalledWith(registerDto.password, 12);
      expect(mockUserRepository.save).toHaveBeenCalled();
    });

    it('should throw ConflictException if user already exists', async () => {
      const existingUser = TestUtils.createMockUser({ email: registerDto.email });
      mockUserRepository.findOne.mockResolvedValue(existingUser);

      await expect(service.register(registerDto)).rejects.toThrow(ConflictException);
      expect(mockUserRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('findByEmail', () => {
    it('should return user if found', async () => {
      const email = 'test@example.com';
      const mockUser = TestUtils.createMockUser({ email });

      mockUserRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.findByEmail(email);

      expect(result).toEqual(mockUser);
      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { email },
      });
    });

    it('should return null if user not found', async () => {
      const email = 'notfound@example.com';
      mockUserRepository.findOne.mockResolvedValue(null);

      const result = await service.findByEmail(email);

      expect(result).toBeNull();
    });
  });

  describe('findById', () => {
    it('should return user if found', async () => {
      const id = 'test-user-id';
      const mockUser = TestUtils.createMockUser({ id });

      mockUserRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.findById(id);

      expect(result).toEqual(mockUser);
      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { id },
      });
    });

    it('should throw NotFoundException if user not found', async () => {
      const id = 'non-existent-id';
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(service.findById(id)).rejects.toThrow(NotFoundException);
    });
  });

  describe('validatePassword', () => {
    it('should return true for valid password', async () => {
      const userId = 'test-user-id';
      const password = 'password123';
      const hashedPassword = 'hashed-password';
      const mockUser = TestUtils.createMockUser({ id: userId, password: hashedPassword });

      mockUserRepository.findOne.mockResolvedValue(mockUser);
      bcryptMock.compare.mockResolvedValue(true);

      const result = await service.validatePassword(userId, password);

      expect(result).toBe(true);
      expect(bcryptMock.compare).toHaveBeenCalledWith(password, hashedPassword);
    });

    it('should return false for invalid password', async () => {
      const userId = 'test-user-id';
      const password = 'wrongpassword';
      const hashedPassword = 'hashed-password';
      const mockUser = TestUtils.createMockUser({ id: userId, password: hashedPassword });

      mockUserRepository.findOne.mockResolvedValue(mockUser);
      bcryptMock.compare.mockResolvedValue(false);

      const result = await service.validatePassword(userId, password);

      expect(result).toBe(false);
    });

    it('should throw NotFoundException if user not found', async () => {
      const userId = 'non-existent-id';
      const password = 'password123';

      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(service.validatePassword(userId, password)).rejects.toThrow(NotFoundException);
      expect(bcryptMock.compare).not.toHaveBeenCalled();
    });
  });

  describe('createSession', () => {
    it('should create session with tokens', async () => {
      const userId = 'test-user-id';
      const mockUser = TestUtils.createMockUser({ id: userId });
      const accessToken = 'access-token';
      const refreshToken = 'refresh-token';
      const sessionId = 'session-id';

      mockJwtService.sign
        .mockReturnValueOnce(accessToken)
        .mockReturnValueOnce(refreshToken);

      const mockSession = {
        id: sessionId,
        userId,
        accessToken,
        refreshToken,
        expiresAt: new Date(Date.now() + 3600000),
        isActive: true,
        createdAt: new Date(),
      };

      mockSessionRepository.create.mockReturnValue(mockSession);
      mockSessionRepository.save.mockResolvedValue(mockSession);

      const result = await service.createSession(mockUser);

      expect(result).toEqual({
        sessionId,
        accessToken,
        refreshToken,
        expiresAt: expect.any(Date),
      });
      expect(mockJwtService.sign).toHaveBeenCalledTimes(2);
      expect(mockSessionRepository.save).toHaveBeenCalled();
    });
  });

  describe('destroySession', () => {
    it('should successfully destroy session', async () => {
      const sessionId = 'test-session-id';
      mockSessionRepository.update.mockResolvedValue({ affected: 1 });

      await service.destroySession(sessionId);

      expect(mockSessionRepository.update).toHaveBeenCalledWith(
        { id: sessionId },
        { isActive: false }
      );
    });

    it('should throw NotFoundException if session not found', async () => {
      const sessionId = 'non-existent-session';
      mockSessionRepository.update.mockResolvedValue({ affected: 0 });

      await expect(service.destroySession(sessionId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('refreshTokens', () => {
    it('should successfully refresh tokens', async () => {
      const oldRefreshToken = 'old-refresh-token';
      const userId = 'test-user-id';
      const sessionId = 'test-session-id';
      const newAccessToken = 'new-access-token';
      const newRefreshToken = 'new-refresh-token';

      const mockSession = {
        id: sessionId,
        userId,
        refreshToken: oldRefreshToken,
        isActive: true,
        expiresAt: new Date(Date.now() + 86400000), // 24 hours from now
      };

      const mockUser = TestUtils.createMockUser({ id: userId });

      mockSessionRepository.findOne.mockResolvedValue(mockSession);
      mockUserRepository.findOne.mockResolvedValue(mockUser);
      mockJwtService.sign
        .mockReturnValueOnce(newAccessToken)
        .mockReturnValueOnce(newRefreshToken);
      mockSessionRepository.save.mockResolvedValue({
        ...mockSession,
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      });

      const result = await service.refreshTokens(oldRefreshToken);

      expect(result).toEqual({
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        expiresAt: expect.any(Date),
      });
    });

    it('should throw UnauthorizedException for invalid refresh token', async () => {
      const invalidRefreshToken = 'invalid-token';
      mockSessionRepository.findOne.mockResolvedValue(null);

      await expect(service.refreshTokens(invalidRefreshToken)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for expired session', async () => {
      const expiredRefreshToken = 'expired-token';
      const mockSession = {
        id: 'session-id',
        refreshToken: expiredRefreshToken,
        isActive: true,
        expiresAt: new Date(Date.now() - 1000), // Expired 1 second ago
      };

      mockSessionRepository.findOne.mockResolvedValue(mockSession);

      await expect(service.refreshTokens(expiredRefreshToken)).rejects.toThrow(UnauthorizedException);
    });
  });
});