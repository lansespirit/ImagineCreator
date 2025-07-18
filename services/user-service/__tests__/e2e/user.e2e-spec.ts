import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { UserModule } from '../../src/user.module';
import { UserRole, UserStatus } from '@imagine-creator/shared';
import { testDb } from '../helpers/test-db.helper';

describe('User Service E2E Tests', () => {
  let app: INestApplication;
  let accessToken: string;
  let refreshToken: string;

  beforeAll(async () => {
    // Set up test environment variables
    process.env['JWT_SECRET'] = 'test-secret';
    process.env['JWT_REFRESH_SECRET'] = 'test-refresh-secret';
    process.env['JWT_EXPIRES_IN'] = '15m';
    process.env['JWT_REFRESH_EXPIRES_IN'] = '7d';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [UserModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Enable validation globally
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      })
    );

    // Set global prefix
    app.setGlobalPrefix('api');

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // Clean up database before each test to ensure isolation
  beforeEach(async () => {
    await testDb.cleanAllTables();
  });

  describe('User Registration Flow', () => {
    it('should complete user registration successfully', async () => {
      // Arrange
      const registerDto = {
        email: 'e2e-test@example.com',
        password: 'securePassword123',
        firstName: 'E2E',
        lastName: 'Test',
      };

      // Act
      const response = await request(app.getHttpServer())
        .post('/api/users/register')
        .send(registerDto)
        .expect(201);

      // Assert
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('email', registerDto.email);
      expect(response.body.data).toHaveProperty(
        'firstName',
        registerDto.firstName
      );
      expect(response.body.data).toHaveProperty(
        'lastName',
        registerDto.lastName
      );
      expect(response.body.data).toHaveProperty('role', UserRole.USER);
      expect(response.body.data).toHaveProperty('status', UserStatus.ACTIVE);
      expect(response.body.data).not.toHaveProperty('password'); // Password should not be returned
      expect(response.body).toHaveProperty(
        'message',
        'User registered successfully'
      );
      expect(response.body).toHaveProperty('timestamp');
    });

    it('should prevent duplicate user registration', async () => {
      // Arrange - Create a user first
      const firstUserDto = {
        email: 'duplicate-test@example.com',
        password: 'securePassword123',
        firstName: 'First',
        lastName: 'User',
      };

      await request(app.getHttpServer())
        .post('/api/users/register')
        .send(firstUserDto)
        .expect(201);

      // Try to register with the same email
      const duplicateDto = {
        email: 'duplicate-test@example.com', // Same email as previous test
        password: 'anotherPassword123',
        firstName: 'Duplicate',
        lastName: 'User',
      };

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/api/users/register')
        .send(duplicateDto)
        .expect(409);

      expect(response.body).toHaveProperty('statusCode', 409);
      expect(response.body).toHaveProperty('message');
    });
  });

  describe('User Authentication Flow', () => {
    beforeEach(async () => {
      // Create a user for authentication tests
      const registerDto = {
        email: 'auth-test@example.com',
        password: 'securePassword123',
        firstName: 'Auth',
        lastName: 'Test',
      };

      await request(app.getHttpServer())
        .post('/api/users/register')
        .send(registerDto)
        .expect(201);
    });

    it('should authenticate user and return tokens', async () => {
      // Arrange
      const loginDto = {
        email: 'auth-test@example.com',
        password: 'securePassword123',
      };

      // Act
      const response = await request(app.getHttpServer())
        .post('/api/users/login')
        .send(loginDto)
        .expect(200);

      // Assert
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data).toHaveProperty('accessToken');
      expect(response.body.data).toHaveProperty('refreshToken');
      expect(response.body.data.user).toHaveProperty('email', loginDto.email);
      expect(response.body.data.user).not.toHaveProperty('password');
      expect(response.body).toHaveProperty('message', 'Login successful');

      // Store tokens for subsequent tests
      accessToken = response.body.data.accessToken;
      refreshToken = response.body.data.refreshToken;
    });

    it('should reject invalid credentials', async () => {
      // Arrange
      const invalidLoginDto = {
        email: 'auth-test@example.com',
        password: 'wrongPassword',
      };

      // Act & Assert
      await request(app.getHttpServer())
        .post('/api/users/login')
        .send(invalidLoginDto)
        .expect(401);
    });

    it('should reject login for non-existent user', async () => {
      // Arrange
      const nonExistentUserDto = {
        email: 'nonexistent@example.com',
        password: 'password123',
      };

      // Act & Assert
      await request(app.getHttpServer())
        .post('/api/users/login')
        .send(nonExistentUserDto)
        .expect(401);
    });
  });

  describe('Token Refresh Flow', () => {
    beforeEach(async () => {
      // Create a user and login to get tokens
      const registerDto = {
        email: 'refresh-test@example.com',
        password: 'securePassword123',
        firstName: 'Refresh',
        lastName: 'Test',
      };

      await request(app.getHttpServer())
        .post('/api/users/register')
        .send(registerDto)
        .expect(201);

      const loginResponse = await request(app.getHttpServer())
        .post('/api/users/login')
        .send({
          email: registerDto.email,
          password: registerDto.password,
        })
        .expect(200);

      refreshToken = loginResponse.body.data.refreshToken;
    });

    it('should refresh access token successfully', async () => {
      // Act
      const response = await request(app.getHttpServer())
        .post('/api/users/refresh')
        .send({ refreshToken })
        .expect(200);

      // Assert
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('accessToken');
      expect(response.body.data).toHaveProperty('refreshToken');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body).toHaveProperty(
        'message',
        'Token refreshed successfully'
      );

      // Update tokens
      accessToken = response.body.data.accessToken;
      refreshToken = response.body.data.refreshToken;
    });

    it('should reject invalid refresh token', async () => {
      // Act & Assert
      await request(app.getHttpServer())
        .post('/api/users/refresh')
        .send({ refreshToken: 'invalid-token' })
        .expect(401);
    });
  });

  describe('Protected Routes Flow', () => {
    beforeEach(async () => {
      // Create a user and login to get tokens
      const registerDto = {
        email: 'protected-test@example.com',
        password: 'securePassword123',
        firstName: 'Protected',
        lastName: 'Test',
      };

      await request(app.getHttpServer())
        .post('/api/users/register')
        .send(registerDto)
        .expect(201);

      const loginResponse = await request(app.getHttpServer())
        .post('/api/users/login')
        .send({
          email: registerDto.email,
          password: registerDto.password,
        })
        .expect(200);

      accessToken = loginResponse.body.data.accessToken;
    });

    it('should access profile with valid token', async () => {
      // Act
      const response = await request(app.getHttpServer())
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      // Assert
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty(
        'email',
        'protected-test@example.com'
      );
      expect(response.body.data).toHaveProperty('firstName', 'Protected');
      expect(response.body.data).toHaveProperty('lastName', 'Test');
      expect(response.body.data).not.toHaveProperty('password');
      expect(response.body).toHaveProperty(
        'message',
        'Profile retrieved successfully'
      );
    });

    it('should update profile with valid token', async () => {
      // Arrange
      const updateDto = {
        firstName: 'Updated',
        lastName: 'Name',
      };

      // Act
      const response = await request(app.getHttpServer())
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(updateDto)
        .expect(200);

      // Assert
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('firstName', 'Updated');
      expect(response.body.data).toHaveProperty('lastName', 'Name');
      expect(response.body.data).toHaveProperty(
        'email',
        'protected-test@example.com'
      );
      expect(response.body).toHaveProperty(
        'message',
        'Profile updated successfully'
      );
    });

    it('should verify updated profile persists', async () => {
      // First update the profile
      const updateDto = {
        firstName: 'Updated',
        lastName: 'Name',
      };

      await request(app.getHttpServer())
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(updateDto)
        .expect(200);

      // Then verify it persists
      const response = await request(app.getHttpServer())
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      // Assert
      expect(response.body.data).toHaveProperty('firstName', 'Updated');
      expect(response.body.data).toHaveProperty('lastName', 'Name');
      expect(response.body.data).toHaveProperty('fullName', 'Updated Name');
    });

    it('should reject access without token', async () => {
      // Act & Assert
      await request(app.getHttpServer()).get('/api/users/profile').expect(401);
    });

    it('should reject access with invalid token', async () => {
      // Act & Assert
      await request(app.getHttpServer())
        .get('/api/users/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });
  });

  describe('Input Validation Flow', () => {
    it('should validate registration input properly', async () => {
      const invalidCases = [
        {
          name: 'missing email',
          data: {
            password: 'password123',
            firstName: 'Test',
            lastName: 'User',
          },
        },
        {
          name: 'invalid email format',
          data: {
            email: 'invalid-email',
            password: 'password123',
            firstName: 'Test',
            lastName: 'User',
          },
        },
        {
          name: 'missing password',
          data: {
            email: 'test@example.com',
            firstName: 'Test',
            lastName: 'User',
          },
        },
        {
          name: 'short password',
          data: {
            email: 'test@example.com',
            password: '123',
            firstName: 'Test',
            lastName: 'User',
          },
        },
        {
          name: 'missing firstName',
          data: {
            email: 'test@example.com',
            password: 'password123',
            lastName: 'User',
          },
        },
        {
          name: 'missing lastName',
          data: {
            email: 'test@example.com',
            password: 'password123',
            firstName: 'Test',
          },
        },
      ];

      for (const testCase of invalidCases) {
        await request(app.getHttpServer())
          .post('/api/users/register')
          .send(testCase.data)
          .expect(400);
      }
    });

    it('should validate login input properly', async () => {
      const invalidCases = [
        {
          name: 'missing email',
          data: { password: 'password123' },
        },
        {
          name: 'invalid email format',
          data: { email: 'invalid-email', password: 'password123' },
        },
        {
          name: 'missing password',
          data: { email: 'test@example.com' },
        },
        {
          name: 'empty password',
          data: { email: 'test@example.com', password: '' },
        },
      ];

      for (const testCase of invalidCases) {
        await request(app.getHttpServer())
          .post('/api/users/login')
          .send(testCase.data)
          .expect(400);
      }
    });
  });

  describe('Error Handling Flow', () => {
    it('should handle server errors gracefully', async () => {
      // This test simulates various error conditions
      // In a real scenario, you might temporarily break dependencies to test error handling

      // Test with malformed JSON
      await request(app.getHttpServer())
        .post('/api/users/register')
        .send('invalid-json')
        .expect(400);
    });

    it('should return consistent error format', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/users/register')
        .send({
          email: 'invalid-email',
          password: '123',
          firstName: '',
          lastName: '',
        })
        .expect(400);

      expect(response.body).toHaveProperty('statusCode', 400);
      expect(response.body).toHaveProperty('message');
    });
  });

  describe('API Response Consistency', () => {
    it('should return consistent response format for registration endpoint', async () => {
      // Test registration endpoint for consistent response format
      const registerDto = {
        email: 'format-test@example.com',
        password: 'securePassword123',
        firstName: 'Format',
        lastName: 'Test',
      };

      const response = await request(app.getHttpServer())
        .post('/api/users/register')
        .send(registerDto)
        .expect(201);

      // Assert consistent response format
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
