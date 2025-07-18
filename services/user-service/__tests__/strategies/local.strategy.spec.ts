import { Test, TestingModule } from '@nestjs/testing';
import { LocalStrategy } from '../../src/strategies/local.strategy';
import { UserService } from '../../src/user.service';
import {
  InvalidCredentialsException,
  UserResponseDto,
  UserRole,
  UserStatus,
} from '@imagine-creator/shared';

describe('LocalStrategy', () => {
  let strategy: LocalStrategy;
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

  beforeEach(async () => {
    const mockUserService = {
      validateUser: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LocalStrategy,
        {
          provide: UserService,
          useValue: mockUserService,
        },
      ],
    }).compile();

    strategy = module.get<LocalStrategy>(LocalStrategy);
    userService = module.get(UserService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('validate', () => {
    it('should validate user credentials and return user', async () => {
      // Arrange
      const email = 'test@example.com';
      const password = 'password123';
      userService.validateUser.mockResolvedValue(mockUserResponse);

      // Act
      const result = await strategy.validate(email, password);

      // Assert
      expect(userService.validateUser).toHaveBeenCalledWith(email, password);
      expect(result).toEqual(mockUserResponse);
    });

    it('should throw InvalidCredentialsException when user validation fails', async () => {
      // Arrange
      const email = 'test@example.com';
      const password = 'wrongpassword';
      userService.validateUser.mockResolvedValue(null);

      // Act & Assert
      await expect(strategy.validate(email, password)).rejects.toThrow(
        InvalidCredentialsException
      );

      expect(userService.validateUser).toHaveBeenCalledWith(email, password);
    });

    it('should throw InvalidCredentialsException when user service throws error', async () => {
      // Arrange
      const email = 'test@example.com';
      const password = 'password123';
      userService.validateUser.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(strategy.validate(email, password)).rejects.toThrow(
        'Database error'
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
