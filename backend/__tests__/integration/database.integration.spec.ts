import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../../../src/database/entities/core/user.entity';
import { UserSession } from '../../../src/database/entities/core/user-session.entity';
import { createTestDatabaseModule, TestUtils } from '../../setup';
import { UserRole, UserStatus } from '../../../src/common/enums/core/user.enums';

describe('Database Integration', () => {
  let module: TestingModule;
  let userRepository: Repository<User>;
  let sessionRepository: Repository<UserSession>;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        createTestDatabaseModule(),
        TypeOrmModule.forFeature([User, UserSession]),
      ],
    }).compile();

    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    sessionRepository = module.get<Repository<UserSession>>(getRepositoryToken(UserSession));
  });

  afterAll(async () => {
    await module.close();
  });

  beforeEach(async () => {
    // Clean up database before each test
    await sessionRepository.delete({});
    await userRepository.delete({});
  });

  describe('User Entity', () => {
    it('should create and save a user', async () => {
      const userData = {
        email: TestUtils.randomEmail(),
        password: 'hashed-password',
        firstName: 'Test',
        lastName: 'User',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        emailVerified: false,
      };

      const user = userRepository.create(userData);
      const savedUser = await userRepository.save(user);

      expect(savedUser).toBeDefined();
      expect(savedUser.id).toBeDefined();
      expect(savedUser.email).toBe(userData.email);
      expect(savedUser.firstName).toBe(userData.firstName);
      expect(savedUser.lastName).toBe(userData.lastName);
      expect(savedUser.role).toBe(userData.role);
      expect(savedUser.status).toBe(userData.status);
      expect(savedUser.emailVerified).toBe(userData.emailVerified);
      expect(savedUser.createdAt).toBeDefined();
      expect(savedUser.updatedAt).toBeDefined();
    });

    it('should enforce unique email constraint', async () => {
      const email = TestUtils.randomEmail();
      
      const userData1 = {
        email,
        password: 'password1',
        firstName: 'User',
        lastName: 'One',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
      };

      const userData2 = {
        email,
        password: 'password2',
        firstName: 'User',
        lastName: 'Two',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
      };

      // First user should save successfully
      const user1 = userRepository.create(userData1);
      await userRepository.save(user1);

      // Second user with same email should fail
      const user2 = userRepository.create(userData2);
      await expect(userRepository.save(user2)).rejects.toThrow();
    });

    it('should find user by email', async () => {
      const email = TestUtils.randomEmail();
      const userData = {
        email,
        password: 'hashed-password',
        firstName: 'Test',
        lastName: 'User',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
      };

      const user = userRepository.create(userData);
      await userRepository.save(user);

      const foundUser = await userRepository.findOne({
        where: { email },
      });

      expect(foundUser).toBeDefined();
      expect(foundUser?.email).toBe(email);
    });

    it('should update user fields', async () => {
      const userData = {
        email: TestUtils.randomEmail(),
        password: 'hashed-password',
        firstName: 'Test',
        lastName: 'User',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        emailVerified: false,
      };

      const user = userRepository.create(userData);
      const savedUser = await userRepository.save(user);

      // Update user
      savedUser.emailVerified = true;
      savedUser.firstName = 'Updated';
      const updatedUser = await userRepository.save(savedUser);

      expect(updatedUser.emailVerified).toBe(true);
      expect(updatedUser.firstName).toBe('Updated');
      expect(updatedUser.updatedAt.getTime()).toBeGreaterThan(savedUser.updatedAt.getTime());
    });
  });

  describe('UserSession Entity', () => {
    let testUser: User;

    beforeEach(async () => {
      // Create a test user for session tests
      const userData = {
        email: TestUtils.randomEmail(),
        password: 'hashed-password',
        firstName: 'Test',
        lastName: 'User',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
      };

      testUser = userRepository.create(userData);
      await userRepository.save(testUser);
    });

    it('should create and save a user session', async () => {
      const sessionData = {
        userId: testUser.id,
        accessToken: 'access-token-123',
        refreshToken: 'refresh-token-123',
        expiresAt: new Date(Date.now() + 3600000), // 1 hour from now
        isActive: true,
        deviceInfo: 'Test Device',
        ipAddress: '127.0.0.1',
      };

      const session = sessionRepository.create(sessionData);
      const savedSession = await sessionRepository.save(session);

      expect(savedSession).toBeDefined();
      expect(savedSession.id).toBeDefined();
      expect(savedSession.userId).toBe(testUser.id);
      expect(savedSession.accessToken).toBe(sessionData.accessToken);
      expect(savedSession.refreshToken).toBe(sessionData.refreshToken);
      expect(savedSession.isActive).toBe(true);
      expect(savedSession.deviceInfo).toBe(sessionData.deviceInfo);
      expect(savedSession.ipAddress).toBe(sessionData.ipAddress);
      expect(savedSession.createdAt).toBeDefined();
      expect(savedSession.lastAccessedAt).toBeDefined();
    });

    it('should find active sessions for user', async () => {
      const sessionData1 = {
        userId: testUser.id,
        accessToken: 'token-1',
        refreshToken: 'refresh-1',
        expiresAt: new Date(Date.now() + 3600000),
        isActive: true,
      };

      const sessionData2 = {
        userId: testUser.id,
        accessToken: 'token-2',
        refreshToken: 'refresh-2',
        expiresAt: new Date(Date.now() + 3600000),
        isActive: false, // Inactive session
      };

      await sessionRepository.save(sessionRepository.create(sessionData1));
      await sessionRepository.save(sessionRepository.create(sessionData2));

      const activeSessions = await sessionRepository.find({
        where: {
          userId: testUser.id,
          isActive: true,
        },
      });

      expect(activeSessions).toHaveLength(1);
      expect(activeSessions[0].accessToken).toBe('token-1');
    });

    it('should update session last accessed time', async () => {
      const sessionData = {
        userId: testUser.id,
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        expiresAt: new Date(Date.now() + 3600000),
        isActive: true,
      };

      const session = sessionRepository.create(sessionData);
      const savedSession = await sessionRepository.save(session);
      const originalAccessTime = savedSession.lastAccessedAt;

      // Wait a bit to ensure different timestamp
      await TestUtils.sleep(10);

      // Update last accessed time
      savedSession.lastAccessedAt = new Date();
      const updatedSession = await sessionRepository.save(savedSession);

      expect(updatedSession.lastAccessedAt.getTime()).toBeGreaterThan(originalAccessTime.getTime());
    });

    it('should deactivate session', async () => {
      const sessionData = {
        userId: testUser.id,
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        expiresAt: new Date(Date.now() + 3600000),
        isActive: true,
      };

      const session = sessionRepository.create(sessionData);
      const savedSession = await sessionRepository.save(session);

      // Deactivate session
      await sessionRepository.update(
        { id: savedSession.id },
        { isActive: false }
      );

      const deactivatedSession = await sessionRepository.findOne({
        where: { id: savedSession.id },
      });

      expect(deactivatedSession?.isActive).toBe(false);
    });
  });

  describe('Relationships', () => {
    it('should handle user-session relationship', async () => {
      const userData = {
        email: TestUtils.randomEmail(),
        password: 'hashed-password',
        firstName: 'Test',
        lastName: 'User',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
      };

      const user = userRepository.create(userData);
      await userRepository.save(user);

      // Create multiple sessions for the user
      const sessionData1 = {
        userId: user.id,
        accessToken: 'token-1',
        refreshToken: 'refresh-1',
        expiresAt: new Date(Date.now() + 3600000),
        isActive: true,
      };

      const sessionData2 = {
        userId: user.id,
        accessToken: 'token-2',
        refreshToken: 'refresh-2',
        expiresAt: new Date(Date.now() + 3600000),
        isActive: true,
      };

      await sessionRepository.save(sessionRepository.create(sessionData1));
      await sessionRepository.save(sessionRepository.create(sessionData2));

      // Find user with sessions
      const userWithSessions = await userRepository.findOne({
        where: { id: user.id },
        relations: ['sessions'],
      });

      expect(userWithSessions).toBeDefined();
      expect(userWithSessions?.sessions).toHaveLength(2);
    });
  });
});