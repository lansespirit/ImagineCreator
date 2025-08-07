import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from '../../../src/modules/users/controllers/auth.controller';
import { UsersService } from '../../../src/modules/users/services/users.service';
import { JwtService } from '@nestjs/jwt';
import { TestUtils } from '../../setup';
import { UnauthorizedException, ConflictException } from '@nestjs/common';

describe('AuthController', () => {
  let controller: AuthController;
  let usersService: UsersService;
  let jwtService: JwtService;

  const mockUsersService = {
    findByEmail: jest.fn(),
    register: jest.fn(),
    validatePassword: jest.fn(),
    createSession: jest.fn(),
    destroySession: jest.fn(),
    refreshTokens: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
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
      const mockUser = TestUtils.createMockUser({
        email: registerDto.email,
        firstName: registerDto.firstName,
        lastName: registerDto.lastName,
      });

      mockUsersService.findByEmail.mockResolvedValue(null);
      mockUsersService.register.mockResolvedValue(mockUser);

      const result = await controller.register(registerDto);

      expect(result).toMatchApiResponse();
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockUser);
      expect(mockUsersService.register).toHaveBeenCalledWith(registerDto);
    });

    it('should throw ConflictException if user already exists', async () => {
      const existingUser = TestUtils.createMockUser({ email: registerDto.email });
      mockUsersService.findByEmail.mockResolvedValue(existingUser);

      await expect(controller.register(registerDto)).rejects.toThrow(ConflictException);
      expect(mockUsersService.register).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    const loginDto = {
      email: 'test@example.com',
      password: 'password123',
    };

    it('should successfully login with valid credentials', async () => {
      const mockUser = TestUtils.createMockUser({ email: loginDto.email });
      const mockSession = {
        sessionId: 'test-session-id',
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        expiresAt: new Date(Date.now() + 3600000),
      };

      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      mockUsersService.validatePassword.mockResolvedValue(true);
      mockUsersService.createSession.mockResolvedValue(mockSession);

      const result = await controller.login(loginDto);

      expect(result).toMatchApiResponse();
      expect(result.success).toBe(true);
      expect(result.data).toEqual({
        user: mockUser,
        tokens: {
          accessToken: mockSession.accessToken,
          refreshToken: mockSession.refreshToken,
          expiresAt: mockSession.expiresAt,
        },
      });
    });

    it('should throw UnauthorizedException with invalid email', async () => {
      mockUsersService.findByEmail.mockResolvedValue(null);

      await expect(controller.login(loginDto)).rejects.toThrow(UnauthorizedException);
      expect(mockUsersService.validatePassword).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException with invalid password', async () => {
      const mockUser = TestUtils.createMockUser({ email: loginDto.email });
      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      mockUsersService.validatePassword.mockResolvedValue(false);

      await expect(controller.login(loginDto)).rejects.toThrow(UnauthorizedException);
      expect(mockUsersService.createSession).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should successfully logout user', async () => {
      const req = TestUtils.createMockRequest({
        user: { sessionId: 'test-session-id' },
      });

      mockUsersService.destroySession.mockResolvedValue(undefined);

      const result = await controller.logout(req);

      expect(result).toMatchApiResponse();
      expect(result.success).toBe(true);
      expect(result.data).toEqual({ message: 'Logged out successfully' });
      expect(mockUsersService.destroySession).toHaveBeenCalledWith('test-session-id');
    });
  });

  describe('refresh', () => {
    const refreshDto = {
      refreshToken: 'test-refresh-token',
    };

    it('should successfully refresh tokens', async () => {
      const mockTokens = {
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
        expiresAt: new Date(Date.now() + 3600000),
      };

      mockUsersService.refreshTokens.mockResolvedValue(mockTokens);

      const result = await controller.refresh(refreshDto);

      expect(result).toMatchApiResponse();
      expect(result.success).toBe(true);
      expect(result.data).toEqual({ tokens: mockTokens });
      expect(mockUsersService.refreshTokens).toHaveBeenCalledWith(refreshDto.refreshToken);
    });

    it('should throw UnauthorizedException with invalid refresh token', async () => {
      mockUsersService.refreshTokens.mockRejectedValue(new UnauthorizedException('Invalid refresh token'));

      await expect(controller.refresh(refreshDto)).rejects.toThrow(UnauthorizedException);
    });
  });
});