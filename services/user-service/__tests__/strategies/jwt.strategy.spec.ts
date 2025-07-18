import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from '../../src/strategies/jwt.strategy';
import { UserService } from '../../src/user.service';
import {
  JwtPayload,
  UnauthorizedException,
  UserResponseDto,
  UserRole,
  UserStatus,
} from '@imagine-creator/shared';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let userService: jest.Mocked<UserService>;

  const mockUserResponse: UserResponseDto = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    email: 'test@example.com',
    firstName: 'John',
    lastName: 'Doe',
    fullName: 'John Doe',
    role: UserRole.USER,
    status: UserStatus.ACTIVE,
    emailVerified: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockJwtPayload: JwtPayload = {
    sub: '123e4567-e89b-12d3-a456-426614174000',
    email: 'test@example.com',
    role: UserRole.USER,
  };

  beforeEach(async () => {
    // Set up environment variables for testing
    process.env['JWT_SECRET'] = 'test-secret';

    const mockUserService = {
      findById: jest.fn(),
    };

    // 创建模拟的ConfigService
    const mockConfigService = {
      get: jest.fn().mockImplementation((key: string) => {
        if (key === 'jwt') {
          return {
            secret: 'test-secret',
            refreshSecret: 'test-refresh-secret',
            expiresIn: '15m',
            refreshExpiresIn: '7d',
          };
        }
        if (key === 'serviceName') {
          return 'user-service';
        }
        return null;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: UserService,
          useValue: mockUserService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
    userService = module.get(UserService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('validate', () => {
    it('should validate JWT payload and return user', async () => {
      // Arrange
      userService.findById.mockResolvedValue(mockUserResponse);

      // Act
      const result = await strategy.validate(mockJwtPayload);

      // Assert
      expect(userService.findById).toHaveBeenCalledWith(mockJwtPayload.sub);
      expect(result).toEqual(mockUserResponse);
    });

    it('should throw UnauthorizedException when user not found', async () => {
      // Arrange
      userService.findById.mockRejectedValue(new Error('User not found'));

      // Act & Assert
      await expect(strategy.validate(mockJwtPayload)).rejects.toThrow(
        UnauthorizedException
      );

      expect(userService.findById).toHaveBeenCalledWith(mockJwtPayload.sub);
    });

    it('should throw UnauthorizedException when user service throws error', async () => {
      // Arrange
      userService.findById.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(strategy.validate(mockJwtPayload)).rejects.toThrow(
        UnauthorizedException
      );
    });
  });

  describe('Strategy Configuration', () => {
    it('should be properly configured', () => {
      expect(strategy).toBeDefined();
      expect(strategy.validate).toBeDefined();
    });
  });
});
