import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { UserModule } from '../../src/user.module';
import { User } from '@imagine-creator/database';
import { UserRole, UserStatus } from '@imagine-creator/shared';
import { GlobalExceptionFilter } from '../../src/filters/global-exception.filter';

describe('User API Integration Tests', () => {
  let app: INestApplication;
  let userRepository: jest.Mocked<Repository<User>>;
  let jwtService: JwtService;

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
    validatePassword: jest.fn().mockResolvedValue(true),
    hashPassword: jest.fn(),
  } as any;

  beforeAll(async () => {
    // 设置测试环境变量
    process.env['JWT_SECRET'] = 'test-secret';
    process.env['JWT_REFRESH_SECRET'] = 'test-refresh-secret';
    process.env['JWT_EXPIRES_IN'] = '15m';
    process.env['JWT_REFRESH_EXPIRES_IN'] = '7d';

    // 创建模拟的Repository
    const mockRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [UserModule],
    })
      .overrideProvider(getRepositoryToken(User))
      .useValue(mockRepository)
      .compile();

    app = moduleFixture.createNestApplication();

    // Enable validation globally
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      })
    );

    // Apply global exception filter
    app.useGlobalFilters(new GlobalExceptionFilter());

    // Set global prefix
    app.setGlobalPrefix('api');

    await app.init();

    userRepository = moduleFixture.get(getRepositoryToken(User));
    jwtService = moduleFixture.get(JwtService);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/users/register', () => {
    it('should register a new user successfully', async () => {
      // Arrange
      const registerDto = {
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'New',
        lastName: 'User',
      };

      userRepository.findOne.mockResolvedValue(null); // 用户不存在
      userRepository.create.mockReturnValue(mockUser);
      userRepository.save.mockResolvedValue(mockUser);

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/users/register')
        .send(registerDto)
        .expect(201);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('email', mockUser.email);
      expect(response.body).toHaveProperty(
        'message',
        'User registered successfully'
      );
    });

    it('should return 409 when user already exists', async () => {
      // Arrange
      const registerDto = {
        email: 'existing@example.com',
        password: 'password123',
        firstName: 'Existing',
        lastName: 'User',
      };

      userRepository.findOne.mockResolvedValue(mockUser); // 用户已存在

      // Act & Assert
      await request(app.getHttpServer())
        .post('/api/users/register')
        .send(registerDto)
        .expect(409);
    });

    it('should return 400 for invalid input', async () => {
      // Arrange
      const invalidDto = {
        email: 'invalid-email',
        password: '123', // 太短
        firstName: '',
        lastName: '',
      };

      // Act & Assert
      await request(app.getHttpServer())
        .post('/api/users/register')
        .send(invalidDto)
        .expect(400);
    });
  });

  describe('POST /api/users/login', () => {
    it('should login user successfully', async () => {
      // Arrange
      const loginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      const mockUserWithValidation = {
        ...mockUser,
        validatePassword: jest.fn().mockResolvedValue(true),
        hashPassword: jest.fn(),
        get fullName() {
          return `${this.firstName} ${this.lastName}`;
        },
      } as any;

      userRepository.findOne.mockResolvedValue(mockUserWithValidation);
      userRepository.save.mockResolvedValue(mockUserWithValidation);

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/users/login')
        .send(loginDto)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data).toHaveProperty('accessToken');
      expect(response.body.data).toHaveProperty('refreshToken');
      expect(response.body).toHaveProperty('message', 'Login successful');
    });

    it('should return 401 for invalid credentials', async () => {
      // Arrange
      const loginDto = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      userRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await request(app.getHttpServer())
        .post('/api/users/login')
        .send(loginDto)
        .expect(401);
    });

    it('should return 400 for invalid input format', async () => {
      // Arrange
      const invalidDto = {
        email: 'invalid-email',
        password: '',
      };

      // Act & Assert
      await request(app.getHttpServer())
        .post('/api/users/login')
        .send(invalidDto)
        .expect(400);
    });
  });

  describe('GET /api/users/profile', () => {
    it('should return 401 without token', async () => {
      // Act & Assert
      await request(app.getHttpServer()).get('/api/users/profile').expect(401);
    });

    it('should return 401 with invalid token', async () => {
      // Act & Assert
      await request(app.getHttpServer())
        .get('/api/users/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });
  });

  describe('PUT /api/users/profile', () => {
    it('should return 401 without token', async () => {
      // Act & Assert
      await request(app.getHttpServer())
        .put('/api/users/profile')
        .send({ firstName: 'Updated' })
        .expect(401);
    });
  });

  describe('POST /api/users/refresh', () => {
    it('should refresh token successfully', async () => {
      // Arrange
      const jwtRefreshSecret = process.env['JWT_REFRESH_SECRET'];
      const jwtRefreshExpiresIn = process.env['JWT_REFRESH_EXPIRES_IN'];
      
      if (!jwtRefreshSecret || !jwtRefreshExpiresIn) {
        throw new Error('JWT configuration not properly set');
      }
      
      const refreshToken = jwtService.sign(
        {
          sub: mockUser.id,
          email: mockUser.email,
          role: mockUser.role,
        },
        {
          secret: jwtRefreshSecret,
          expiresIn: jwtRefreshExpiresIn,
        }
      );

      userRepository.findOne.mockResolvedValue(mockUser);

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/users/refresh')
        .send({ refreshToken })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('accessToken');
      expect(response.body.data).toHaveProperty('refreshToken');
      expect(response.body).toHaveProperty(
        'message',
        'Token refreshed successfully'
      );
    });

    it('should return 401 for invalid refresh token', async () => {
      // Act & Assert
      await request(app.getHttpServer())
        .post('/api/users/refresh')
        .send({ refreshToken: 'invalid-token' })
        .expect(401);
    });
  });

  describe('GET /api/users/:id', () => {
    it('should return 401 without token', async () => {
      // Act & Assert
      await request(app.getHttpServer())
        .get(`/api/users/${mockUser.id}`)
        .expect(401);
    });
  });

  describe('API Response Format', () => {
    it('should return consistent response format for all endpoints', async () => {
      // Arrange
      const registerDto = {
        email: 'format@example.com',
        password: 'password123',
        firstName: 'Format',
        lastName: 'Test',
      };

      userRepository.findOne.mockResolvedValue(null);
      userRepository.create.mockReturnValue(mockUser);
      userRepository.save.mockResolvedValue(mockUser);

      // Act
      const response = await request(app.getHttpServer())
        .post('/api/users/register')
        .send(registerDto)
        .expect(201);

      // Assert
      expect(response.body).toHaveProperty('success');
      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('timestamp');
      expect(typeof response.body.success).toBe('boolean');
      expect(typeof response.body.message).toBe('string');
      expect(typeof response.body.timestamp).toBe('string');
    });
  });
});
