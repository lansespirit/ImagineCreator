import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { UserService } from '../../src/user.service';
import {
  CreateUserDto,
  InvalidCredentialsException,
  LoginDto,
  UpdateUserDto,
  UserAlreadyExistsException,
  UserNotActiveException,
  UserNotFoundException,
  UserRole,
  UserStatus,
} from '@imagine-creator/shared';
import { User } from '@imagine-creator/database';

describe('UserService', () => {
  let service: UserService;
  let userRepository: jest.Mocked<Repository<User>>;
  let jwtService: jest.Mocked<JwtService>;

  // 测试数据
  const mockUser = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    email: 'test@example.com',
    password: 'hashedPassword',
    firstName: 'John',
    lastName: 'Doe',
    avatar: null,
    role: UserRole.USER,
    status: UserStatus.ACTIVE,
    emailVerified: false,
    lastLoginAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    get fullName() {
      return `${this.firstName} ${this.lastName}`;
    },
    validatePassword: jest.fn(),
    hashPassword: jest.fn(),
  } as any;

  const mockCreateUserDto: CreateUserDto = {
    email: 'test@example.com',
    password: 'password123',
    firstName: 'John',
    lastName: 'Doe',
  };

  const mockLoginDto: LoginDto = {
    email: 'test@example.com',
    password: 'password123',
  };

  const mockUpdateUserDto: UpdateUserDto = {
    firstName: 'Jane',
    lastName: 'Smith',
  };

  beforeEach(async () => {
    // 创建模拟的Repository
    const mockRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
    };

    // 创建模拟的JwtService
    const mockJwtService = {
      sign: jest.fn(),
      verify: jest.fn(),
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
        return null;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getRepositoryToken(User),
          useValue: mockRepository,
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

    service = module.get<UserService>(UserService);
    userRepository = module.get(getRepositoryToken(User));
    jwtService = module.get(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createUser', () => {
    it('should create a new user successfully', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(null);
      userRepository.create.mockReturnValue(mockUser);
      userRepository.save.mockResolvedValue(mockUser);

      // Act
      const result = await service.createUser(mockCreateUserDto);

      // Assert
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { email: mockCreateUserDto.email },
      });
      expect(userRepository.create).toHaveBeenCalledWith(mockCreateUserDto);
      expect(userRepository.save).toHaveBeenCalledWith(mockUser);
      expect(result).toEqual({
        id: mockUser.id,
        email: mockUser.email,
        firstName: mockUser.firstName,
        lastName: mockUser.lastName,
        fullName: mockUser.fullName,
        role: mockUser.role,
        status: mockUser.status,
        emailVerified: mockUser.emailVerified,
        createdAt: mockUser.createdAt,
        updatedAt: mockUser.updatedAt,
      });
    });

    it('should throw UserAlreadyExistsException when user already exists', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(service.createUser(mockCreateUserDto)).rejects.toThrow(
        UserAlreadyExistsException
      );

      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { email: mockCreateUserDto.email },
      });
      expect(userRepository.create).not.toHaveBeenCalled();
      expect(userRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should login user successfully and return auth response', async () => {
      // Arrange
      const mockUserWithValidPassword = {
        ...mockUser,
        validatePassword: jest.fn().mockResolvedValue(true),
      };
      userRepository.findOne.mockResolvedValue(mockUserWithValidPassword);
      userRepository.save.mockResolvedValue(mockUserWithValidPassword);
      jwtService.sign
        .mockReturnValueOnce('accessToken')
        .mockReturnValueOnce('refreshToken');

      // Act
      const result = await service.login(mockLoginDto);

      // Assert
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { email: mockLoginDto.email },
      });
      expect(mockUserWithValidPassword.validatePassword).toHaveBeenCalledWith(
        mockLoginDto.password
      );
      expect(userRepository.save).toHaveBeenCalledWith(
        mockUserWithValidPassword
      );
      expect(jwtService.sign).toHaveBeenCalledTimes(2);
      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
    });

    it('should throw InvalidCredentialsException when user not found', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.login(mockLoginDto)).rejects.toThrow(
        InvalidCredentialsException
      );
    });

    it('should throw UserNotActiveException when user is not active', async () => {
      // Arrange
      const inactiveUser = { ...mockUser, status: UserStatus.INACTIVE };
      userRepository.findOne.mockResolvedValue(inactiveUser);

      // Act & Assert
      await expect(service.login(mockLoginDto)).rejects.toThrow(
        UserNotActiveException
      );
    });

    it('should throw InvalidCredentialsException when password is invalid', async () => {
      // Arrange
      const mockUserWithInvalidPassword = {
        ...mockUser,
        validatePassword: jest.fn().mockResolvedValue(false),
      };
      userRepository.findOne.mockResolvedValue(mockUserWithInvalidPassword);

      // Act & Assert
      await expect(service.login(mockLoginDto)).rejects.toThrow(
        InvalidCredentialsException
      );
    });
  });

  describe('findById', () => {
    it('should find user by id successfully', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(mockUser);

      // Act
      const result = await service.findById(mockUser.id);

      // Assert
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockUser.id },
      });
      expect(result).toEqual({
        id: mockUser.id,
        email: mockUser.email,
        firstName: mockUser.firstName,
        lastName: mockUser.lastName,
        fullName: mockUser.fullName,
        role: mockUser.role,
        status: mockUser.status,
        emailVerified: mockUser.emailVerified,
        createdAt: mockUser.createdAt,
        updatedAt: mockUser.updatedAt,
      });
    });

    it('should throw UserNotFoundException when user not found', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.findById('non-existent-id')).rejects.toThrow(
        UserNotFoundException
      );
    });
  });

  describe('findByEmail', () => {
    it('should find user by email successfully', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(mockUser);

      // Act
      const result = await service.findByEmail(mockUser.email);

      // Assert
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { email: mockUser.email },
      });
      expect(result).toEqual({
        id: mockUser.id,
        email: mockUser.email,
        firstName: mockUser.firstName,
        lastName: mockUser.lastName,
        fullName: mockUser.fullName,
        role: mockUser.role,
        status: mockUser.status,
        emailVerified: mockUser.emailVerified,
        createdAt: mockUser.createdAt,
        updatedAt: mockUser.updatedAt,
      });
    });

    it('should throw UserNotFoundException when user not found', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.findByEmail('non-existent@example.com')
      ).rejects.toThrow(UserNotFoundException);
    });
  });

  describe('updateUser', () => {
    it('should update user successfully', async () => {
      // Arrange
      const updatedUser = { ...mockUser, ...mockUpdateUserDto };
      userRepository.findOne.mockResolvedValue(mockUser);
      userRepository.save.mockResolvedValue(updatedUser);

      // Act
      const result = await service.updateUser(mockUser.id, mockUpdateUserDto);

      // Assert
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockUser.id },
      });
      expect(userRepository.save).toHaveBeenCalledWith(
        expect.objectContaining(mockUpdateUserDto)
      );
      expect(result.firstName).toBe(mockUpdateUserDto.firstName);
      expect(result.lastName).toBe(mockUpdateUserDto.lastName);
    });

    it('should throw UserNotFoundException when user not found', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.updateUser('non-existent-id', mockUpdateUserDto)
      ).rejects.toThrow(UserNotFoundException);
    });
  });

  describe('validateUser', () => {
    it('should validate user successfully', async () => {
      // Arrange
      const mockUserWithValidPassword = {
        ...mockUser,
        validatePassword: jest.fn().mockResolvedValue(true),
      };
      userRepository.findOne.mockResolvedValue(mockUserWithValidPassword);

      // Act
      const result = await service.validateUser(mockUser.email, 'password123');

      // Assert
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { email: mockUser.email },
      });
      expect(mockUserWithValidPassword.validatePassword).toHaveBeenCalledWith(
        'password123'
      );
      expect(result).toBeDefined();
      expect(result?.email).toBe(mockUser.email);
    });

    it('should return null when user not found', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(null);

      // Act
      const result = await service.validateUser(
        'non-existent@example.com',
        'password123'
      );

      // Assert
      expect(result).toBeNull();
    });

    it('should return null when user is not active', async () => {
      // Arrange
      const inactiveUser = { ...mockUser, status: UserStatus.INACTIVE };
      userRepository.findOne.mockResolvedValue(inactiveUser);

      // Act
      const result = await service.validateUser(mockUser.email, 'password123');

      // Assert
      expect(result).toBeNull();
    });

    it('should return null when password is invalid', async () => {
      // Arrange
      const mockUserWithInvalidPassword = {
        ...mockUser,
        validatePassword: jest.fn().mockResolvedValue(false),
      };
      userRepository.findOne.mockResolvedValue(mockUserWithInvalidPassword);

      // Act
      const result = await service.validateUser(
        mockUser.email,
        'wrongpassword'
      );

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('refreshToken', () => {
    it('should refresh token successfully', async () => {
      // Arrange
      const mockPayload = {
        sub: mockUser.id,
        email: mockUser.email,
        role: mockUser.role,
      };
      jwtService.verify.mockReturnValue(mockPayload);
      userRepository.findOne.mockResolvedValue(mockUser);
      jwtService.sign
        .mockReturnValueOnce('newAccessToken')
        .mockReturnValueOnce('newRefreshToken');

      // Act
      const result = await service.refreshToken('validRefreshToken');

      // Assert
      expect(jwtService.verify).toHaveBeenCalledWith('validRefreshToken', {
        secret: 'test-refresh-secret',
      });
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockUser.id },
      });
      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
    });

    it('should throw InvalidCredentialsException when refresh token is invalid', async () => {
      // Arrange
      jwtService.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      // Act & Assert
      await expect(service.refreshToken('invalidRefreshToken')).rejects.toThrow(
        InvalidCredentialsException
      );
    });

    it('should throw InvalidCredentialsException when user not found', async () => {
      // Arrange
      const mockPayload = {
        sub: 'non-existent-id',
        email: 'test@example.com',
        role: UserRole.USER,
      };
      jwtService.verify.mockReturnValue(mockPayload);
      userRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.refreshToken('validRefreshToken')).rejects.toThrow(
        InvalidCredentialsException
      );
    });

    it('should throw InvalidCredentialsException when user is not active', async () => {
      // Arrange
      const mockPayload = {
        sub: mockUser.id,
        email: mockUser.email,
        role: mockUser.role,
      };
      const inactiveUser = { ...mockUser, status: UserStatus.INACTIVE };
      jwtService.verify.mockReturnValue(mockPayload);
      userRepository.findOne.mockResolvedValue(inactiveUser);

      // Act & Assert
      await expect(service.refreshToken('validRefreshToken')).rejects.toThrow(
        InvalidCredentialsException
      );
    });
  });
});
