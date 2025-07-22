import { UserService } from '../../user.service';
import { User } from '@imagine-creator/database';
import { 
  setupIntegrationTest,
  TestDataFactory,
  TestDatabaseSeeder,
  testSetup
} from '@imagine-creator/shared/testing';
import { UserAlreadyExistsException, UserNotFoundException } from '@imagine-creator/shared';

describe('UserService Integration Tests', () => {
  let userService: UserService;
  let testSetup: any;
  let seeder: TestDatabaseSeeder;

  beforeAll(async () => {
    // Centralized setup with automatic database management
    testSetup = await setupIntegrationTest('user-service');
    
    // Get service from the testing module
    userService = testSetup.module.get<UserService>(UserService);
    seeder = new TestDatabaseSeeder();
  });

  afterAll(async () => {
    // Automatic cleanup
    await testSetup.cleanup();
  });

  beforeEach(async () => {
    // Each test starts with clean data
    await seeder.clearAll();
  });

  describe('createUser', () => {
    it('should create a new user successfully', async () => {
      const userData = TestDataFactory.createUserData({
        email: 'newuser@test.com',
        firstName: 'New',
        lastName: 'User'
      });

      const result = await userService.createUser(userData);

      // Use centralized assertions
      testSetup.assert.assertUserProperties(result, userData);
      
      // Verify user exists in database
      await testSetup.assert.assertRecordExists(
        User,
        { email: 'newuser@test.com' },
        testSetup.dbManager
      );
    });

    it('should throw exception for duplicate email', async () => {
      const userData = TestDataFactory.createUserData({
        email: 'duplicate@test.com'
      });

      // Create first user
      await userService.createUser(userData);

      // Attempt to create duplicate should fail
      await expect(userService.createUser(userData))
        .rejects
        .toThrow(UserAlreadyExistsException);

      // Verify only one user exists
      await testSetup.assert.assertRecordCount(User, 1, testSetup.dbManager);
    });
  });

  describe('findById', () => {
    it('should find user by ID', async () => {
      // Seed test user
      const [testUser] = await seeder.seedUsers(1);

      const result = await userService.findById(testUser.id);

      expect(result.id).toBe(testUser.id);
      expect(result.email).toBe(testUser.email);
    });

    it('should throw exception for non-existent ID', async () => {
      const nonExistentId = 'non-existent-id';

      await expect(userService.findById(nonExistentId))
        .rejects
        .toThrow(UserNotFoundException);
    });
  });

  describe('login', () => {
    it('should authenticate valid user', async () => {
      // Create user with known password
      const userData = TestDataFactory.createUserData({
        email: 'test@login.com',
        password: 'plainPassword123'
      });
      
      await userService.createUser(userData);

      const result = await userService.login({
        email: 'test@login.com',
        password: 'plainPassword123'
      });

      expect(result.user.email).toBe('test@login.com');
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
    });

    it('should reject invalid credentials', async () => {
      const userData = TestDataFactory.createUserData({
        email: 'test@login.com'
      });
      
      await userService.createUser(userData);

      await expect(userService.login({
        email: 'test@login.com',
        password: 'wrongPassword'
      })).rejects.toThrow();
    });
  });

  describe('updateUser', () => {
    it('should update user properties', async () => {
      const [testUser] = await seeder.seedUsers(1);
      
      const updates = {
        firstName: 'Updated',
        lastName: 'Name'
      };

      const result = await userService.updateUser(testUser.id, updates);

      expect(result.firstName).toBe('Updated');
      expect(result.lastName).toBe('Name');
      expect(result.email).toBe(testUser.email); // Should remain unchanged
    });

    it('should throw exception for non-existent user', async () => {
      await expect(userService.updateUser('non-existent', { firstName: 'Test' }))
        .rejects
        .toThrow(UserNotFoundException);
    });
  });
});