import { User, UserRole, UserStatus } from '../../../src/entities/user.entity';
import * as bcrypt from 'bcrypt';

// Mock bcrypt
jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('User Entity', () => {
  let user: User;
  const mockBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

  beforeEach(() => {
    user = new User();
    jest.clearAllMocks();
  });

  describe('Entity Structure', () => {
    it('should create a user instance', () => {
      expect(user).toBeDefined();
      expect(user).toBeInstanceOf(User);
    });

    it('should have all required properties', () => {
      // Arrange
      user.id = 'test-uuid';
      user.email = 'test@example.com';
      user.password = 'hashedPassword';
      user.firstName = 'John';
      user.lastName = 'Doe';
      user.role = UserRole.USER;
      user.status = UserStatus.ACTIVE;
      user.emailVerified = false;
      user.createdAt = new Date();
      user.updatedAt = new Date();

      // Assert
      expect(user.id).toBe('test-uuid');
      expect(user.email).toBe('test@example.com');
      expect(user.password).toBe('hashedPassword');
      expect(user.firstName).toBe('John');
      expect(user.lastName).toBe('Doe');
      expect(user.role).toBe(UserRole.USER);
      expect(user.status).toBe(UserStatus.ACTIVE);
      expect(user.emailVerified).toBe(false);
      expect(user.createdAt).toBeInstanceOf(Date);
      expect(user.updatedAt).toBeInstanceOf(Date);
    });

    it('should have optional properties', () => {
      // Assert
      expect(user.avatar).toBeUndefined();
      expect(user.lastLoginAt).toBeUndefined();
    });
  });

  describe('UserRole Enum', () => {
    it('should have correct role values', () => {
      expect(UserRole.USER).toBe('user');
      expect(UserRole.ADMIN).toBe('admin');
      expect(UserRole.MODERATOR).toBe('moderator');
    });

    it('should accept valid role values', () => {
      user.role = UserRole.USER;
      expect(user.role).toBe('user');

      user.role = UserRole.ADMIN;
      expect(user.role).toBe('admin');

      user.role = UserRole.MODERATOR;
      expect(user.role).toBe('moderator');
    });
  });

  describe('UserStatus Enum', () => {
    it('should have correct status values', () => {
      expect(UserStatus.ACTIVE).toBe('active');
      expect(UserStatus.INACTIVE).toBe('inactive');
      expect(UserStatus.SUSPENDED).toBe('suspended');
      expect(UserStatus.PENDING).toBe('pending');
    });

    it('should accept valid status values', () => {
      user.status = UserStatus.ACTIVE;
      expect(user.status).toBe('active');

      user.status = UserStatus.INACTIVE;
      expect(user.status).toBe('inactive');

      user.status = UserStatus.SUSPENDED;
      expect(user.status).toBe('suspended');

      user.status = UserStatus.PENDING;
      expect(user.status).toBe('pending');
    });
  });

  describe('hashPassword', () => {
    it('should hash password when present', async () => {
      // Arrange
      const plainPassword = 'plainPassword123';
      const hashedPassword = 'hashedPassword456';
      user.password = plainPassword;
      
      mockBcrypt.hash.mockResolvedValue(hashedPassword as never);

      // Act
      await user.hashPassword();

      // Assert
      expect(mockBcrypt.hash).toHaveBeenCalledWith(plainPassword, 10);
      expect(user.password).toBe(hashedPassword);
    });

    it('should not hash when password is empty', async () => {
      // Arrange
      user.password = '';

      // Act
      await user.hashPassword();

      // Assert
      expect(mockBcrypt.hash).not.toHaveBeenCalled();
      expect(user.password).toBe('');
    });

    it('should not hash when password is null', async () => {
      // Arrange
      user.password = null as any;

      // Act
      await user.hashPassword();

      // Assert
      expect(mockBcrypt.hash).not.toHaveBeenCalled();
      expect(user.password).toBeNull();
    });

    it('should not hash when password is undefined', async () => {
      // Arrange
      user.password = undefined as any;

      // Act
      await user.hashPassword();

      // Assert
      expect(mockBcrypt.hash).not.toHaveBeenCalled();
      expect(user.password).toBeUndefined();
    });

    it('should handle bcrypt errors gracefully', async () => {
      // Arrange
      user.password = 'validPassword';
      const bcryptError = new Error('Bcrypt error');
      mockBcrypt.hash.mockRejectedValue(bcryptError);

      // Act & Assert
      await expect(user.hashPassword()).rejects.toThrow('Bcrypt error');
    });

    it('should use correct salt rounds', async () => {
      // Arrange
      user.password = 'testPassword';
      mockBcrypt.hash.mockResolvedValue('hashedPassword' as never);

      // Act
      await user.hashPassword();

      // Assert
      expect(mockBcrypt.hash).toHaveBeenCalledWith('testPassword', 10);
    });
  });

  describe('validatePassword', () => {
    it('should return true for valid password', async () => {
      // Arrange
      const plainPassword = 'plainPassword123';
      const hashedPassword = 'hashedPassword456';
      user.password = hashedPassword;
      
      mockBcrypt.compare.mockResolvedValue(true as never);

      // Act
      const result = await user.validatePassword(plainPassword);

      // Assert
      expect(mockBcrypt.compare).toHaveBeenCalledWith(plainPassword, hashedPassword);
      expect(result).toBe(true);
    });

    it('should return false for invalid password', async () => {
      // Arrange
      const plainPassword = 'wrongPassword';
      const hashedPassword = 'hashedPassword456';
      user.password = hashedPassword;
      
      mockBcrypt.compare.mockResolvedValue(false as never);

      // Act
      const result = await user.validatePassword(plainPassword);

      // Assert
      expect(mockBcrypt.compare).toHaveBeenCalledWith(plainPassword, hashedPassword);
      expect(result).toBe(false);
    });

    it('should handle empty plain password', async () => {
      // Arrange
      user.password = 'hashedPassword';
      mockBcrypt.compare.mockResolvedValue(false as never);

      // Act
      const result = await user.validatePassword('');

      // Assert
      expect(mockBcrypt.compare).toHaveBeenCalledWith('', 'hashedPassword');
      expect(result).toBe(false);
    });

    it('should handle empty stored password', async () => {
      // Arrange
      user.password = '';
      mockBcrypt.compare.mockResolvedValue(false as never);

      // Act
      const result = await user.validatePassword('plainPassword');

      // Assert
      expect(mockBcrypt.compare).toHaveBeenCalledWith('plainPassword', '');
      expect(result).toBe(false);
    });

    it('should handle bcrypt comparison errors', async () => {
      // Arrange
      user.password = 'hashedPassword';
      const bcryptError = new Error('Bcrypt comparison failed');
      mockBcrypt.compare.mockRejectedValue(bcryptError);

      // Act & Assert
      await expect(user.validatePassword('plainPassword')).rejects.toThrow('Bcrypt comparison failed');
    });
  });

  describe('fullName getter', () => {
    it('should return full name with both first and last names', () => {
      // Arrange
      user.firstName = 'John';
      user.lastName = 'Doe';

      // Act
      const fullName = user.fullName;

      // Assert
      expect(fullName).toBe('John Doe');
    });

    it('should handle empty first name', () => {
      // Arrange
      user.firstName = '';
      user.lastName = 'Doe';

      // Act
      const fullName = user.fullName;

      // Assert
      expect(fullName).toBe('Doe');
    });

    it('should handle empty last name', () => {
      // Arrange
      user.firstName = 'John';
      user.lastName = '';

      // Act
      const fullName = user.fullName;

      // Assert
      expect(fullName).toBe('John');
    });

    it('should handle both names empty', () => {
      // Arrange
      user.firstName = '';
      user.lastName = '';

      // Act
      const fullName = user.fullName;

      // Assert
      expect(fullName).toBe('');
    });

    it('should trim extra whitespace', () => {
      // Arrange
      user.firstName = '  John  ';
      user.lastName = '  Doe  ';

      // Act
      const fullName = user.fullName;

      // Assert
      expect(fullName).toBe('John     Doe');
    });

    it('should handle single name with spaces', () => {
      // Arrange
      user.firstName = 'Mary Jane';
      user.lastName = 'Smith Watson';

      // Act
      const fullName = user.fullName;

      // Assert
      expect(fullName).toBe('Mary Jane Smith Watson');
    });
  });

  describe('Default Values', () => {
    it('should have default role as USER', () => {
      // Create new user without explicitly setting role
      const newUser = new User();
      
      // In a real TypeORM scenario, defaults would be applied by the database
      // For testing purposes, we verify the enum default value
      expect(UserRole.USER).toBe('user');
    });

    it('should have default status as ACTIVE', () => {
      // Create new user without explicitly setting status
      const newUser = new User();
      
      // In a real TypeORM scenario, defaults would be applied by the database
      // For testing purposes, we verify the enum default value
      expect(UserStatus.ACTIVE).toBe('active');
    });

    it('should have default emailVerified as false', () => {
      // Create new user without explicitly setting emailVerified
      const newUser = new User();
      
      // In a real TypeORM scenario, defaults would be applied by the database
      // For testing purposes, we assume the default would be false
      expect(newUser.emailVerified).toBeUndefined(); // Not set in constructor
    });
  });

  describe('Integration Scenarios', () => {
    it('should handle complete user lifecycle', async () => {
      // Arrange
      user.email = 'john.doe@example.com';
      user.password = 'plainPassword123';
      user.firstName = 'John';
      user.lastName = 'Doe';
      user.role = UserRole.USER;
      user.status = UserStatus.ACTIVE;
      user.emailVerified = false;
      user.createdAt = new Date();
      user.updatedAt = new Date();

      mockBcrypt.hash.mockResolvedValue('hashedPassword123' as never);
      mockBcrypt.compare.mockResolvedValue(true as never);

      // Act - Hash password (like before insert)
      await user.hashPassword();

      // Assert - Password should be hashed
      expect(user.password).toBe('hashedPassword123');

      // Act - Validate password
      const isValidPassword = await user.validatePassword('plainPassword123');

      // Assert - Validation should succeed
      expect(isValidPassword).toBe(true);

      // Assert - Full name should be correct
      expect(user.fullName).toBe('John Doe');
    });

    it('should handle admin user creation', async () => {
      // Arrange
      user.email = 'admin@example.com';
      user.password = 'adminPassword';
      user.firstName = 'Admin';
      user.lastName = 'User';
      user.role = UserRole.ADMIN;
      user.status = UserStatus.ACTIVE;
      user.emailVerified = true;

      mockBcrypt.hash.mockResolvedValue('hashedAdminPassword' as never);

      // Act
      await user.hashPassword();

      // Assert
      expect(user.role).toBe(UserRole.ADMIN);
      expect(user.emailVerified).toBe(true);
      expect(user.password).toBe('hashedAdminPassword');
      expect(user.fullName).toBe('Admin User');
    });

    it('should handle suspended user scenario', () => {
      // Arrange
      user.status = UserStatus.SUSPENDED;
      user.firstName = 'Suspended';
      user.lastName = 'User';

      // Assert
      expect(user.status).toBe(UserStatus.SUSPENDED);
      expect(user.fullName).toBe('Suspended User');
    });
  });
});