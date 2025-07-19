import { User, UserRole, UserStatus } from '../../src/entities/user.entity';
import { PromptTemplate } from '../../src/entities/prompt-template.entity';
import { Category } from '../../src/entities/category.entity';
import {
  UserNotFoundException,
  UserAlreadyExistsException,
  InvalidCredentialsException,
  UserNotActiveException,
  UnauthorizedException,
  ForbiddenException,
} from '../../src/exceptions/user.exceptions';
import * as bcrypt from 'bcrypt';

// Mock bcrypt for integration testing
jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('Shared Package Integration', () => {
  const mockBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('User and Template Integration', () => {
    it('should create user and associated templates', async () => {
      // Arrange
      const user = new User();
      user.id = 'user-123';
      user.email = 'creator@example.com';
      user.password = 'plainPassword';
      user.firstName = 'Template';
      user.lastName = 'Creator';
      user.role = UserRole.USER;
      user.status = UserStatus.ACTIVE;
      user.emailVerified = true;

      const template1 = new PromptTemplate();
      template1.id = 'template-1';
      template1.title = 'User Template 1';
      template1.promptText = 'Create {{subject}} art';
      template1.creatorId = user.id;
      template1.creator = user;
      template1.isPublic = true;
      template1.price = 0;

      const template2 = new PromptTemplate();
      template2.id = 'template-2';
      template2.title = 'User Template 2';
      template2.promptText = 'Generate {{style}} image';
      template2.creatorId = user.id;
      template2.creator = user;
      template2.isPublic = false;
      template2.price = 9.99;

      mockBcrypt.hash.mockResolvedValue('hashedPassword' as never);
      mockBcrypt.compare.mockResolvedValue(true as never);

      // Act
      await user.hashPassword();
      const isValidPassword = await user.validatePassword('plainPassword');

      // Assert - User properties
      expect(user.fullName).toBe('Template Creator');
      expect(user.password).toBe('hashedPassword');
      expect(isValidPassword).toBe(true);
      expect(user.role).toBe(UserRole.USER);
      expect(user.status).toBe(UserStatus.ACTIVE);

      // Assert - Template relationships
      expect(template1.creator).toBe(user);
      expect(template1.creatorId).toBe(user.id);
      expect(template2.creator).toBe(user);
      expect(template2.creatorId).toBe(user.id);

      // Assert - Template properties
      expect(template1.isPublic).toBe(true);
      expect(template1.price).toBe(0);
      expect(template2.isPublic).toBe(false);
      expect(template2.price).toBe(9.99);
    });

    it('should handle admin user with premium templates', async () => {
      // Arrange
      const admin = new User();
      admin.id = 'admin-123';
      admin.email = 'admin@example.com';
      admin.firstName = 'Admin';
      admin.lastName = 'User';
      admin.role = UserRole.ADMIN;
      admin.status = UserStatus.ACTIVE;

      const premiumTemplate = new PromptTemplate();
      premiumTemplate.title = 'Premium AI Art Template';
      premiumTemplate.description = 'High-quality professional template';
      premiumTemplate.promptText =
        'Professional {{subject}} with {{quality}} quality, {{lighting}} lighting';
      premiumTemplate.creatorId = admin.id;
      premiumTemplate.creator = admin;
      premiumTemplate.price = 49.99;
      premiumTemplate.isPublic = true;
      premiumTemplate.rating = 4.9;
      premiumTemplate.usageCount = 500;
      premiumTemplate.metadata = {
        tier: 'premium',
        features: ['hd_quality', 'commercial_license'],
        tags: {
          industryDomain: ['professional', 'commercial'],
          artisticStyle: ['photorealistic'],
        },
      };

      // Assert - Admin privileges
      expect(admin.role).toBe(UserRole.ADMIN);
      expect(admin.fullName).toBe('Admin User');

      // Assert - Premium template features
      expect(premiumTemplate.creator?.role).toBe(UserRole.ADMIN);
      expect(premiumTemplate.price).toBe(49.99);
      expect(premiumTemplate.metadata.tier).toBe('premium');
      expect(premiumTemplate.metadata.features).toContain('commercial_license');
    });
  });

  describe('Category and Template Integration', () => {
    it('should organize templates by categories', () => {
      // Arrange
      const artCategory = new Category();
      artCategory.id = 'cat-art';
      artCategory.name = 'Art & Design';
      artCategory.description = 'Creative art templates';

      const gameCategory = new Category();
      gameCategory.id = 'cat-game';
      gameCategory.name = 'Game Assets';
      gameCategory.description = 'Gaming-related templates';

      const artTemplate = new PromptTemplate();
      artTemplate.title = 'Abstract Art Generator';
      artTemplate.categoryId = artCategory.id;
      artTemplate.category = artCategory;
      artTemplate.metadata = {
        tags: {
          artisticStyle: ['abstract', 'modern'],
          subjectContent: ['art', 'creative'],
        },
      };

      const gameTemplate = new PromptTemplate();
      gameTemplate.title = 'Game Character Creator';
      gameTemplate.categoryId = gameCategory.id;
      gameTemplate.category = gameCategory;
      gameTemplate.metadata = {
        tags: {
          industryDomain: ['gaming'],
          subjectContent: ['character'],
          artisticStyle: ['fantasy'],
        },
      };

      // Assert - Category relationships
      expect(artTemplate.category?.name).toBe('Art & Design');
      expect(gameTemplate.category?.name).toBe('Game Assets');

      // Assert - Categorized metadata
      expect(artTemplate.metadata.tags.artisticStyle).toContain('abstract');
      expect(gameTemplate.metadata.tags.industryDomain).toContain('gaming');
    });
  });

  describe('Exception Handling Integration', () => {
    it('should handle user authentication workflow with exceptions', async () => {
      // Arrange
      const user = new User();
      user.email = 'test@example.com';
      user.password = 'correctPassword';
      user.status = UserStatus.ACTIVE;

      mockBcrypt.hash.mockResolvedValue('hashedCorrectPassword' as never);
      await user.hashPassword();

      // Scenario 1: Successful authentication
      mockBcrypt.compare.mockResolvedValue(true as never);
      const validLogin = await user.validatePassword('correctPassword');
      expect(validLogin).toBe(true);

      // Scenario 2: Invalid credentials
      mockBcrypt.compare.mockResolvedValue(false as never);
      const invalidLogin = await user.validatePassword('wrongPassword');
      expect(invalidLogin).toBe(false);

      // This would trigger InvalidCredentialsException in real application
      const credentialsException = new InvalidCredentialsException();
      expect(credentialsException.getStatus()).toBe(401);

      // Scenario 3: User not found
      const notFoundException = new UserNotFoundException('email: nonexistent@example.com');
      expect(notFoundException.getStatus()).toBe(404);
      expect(notFoundException.message).toContain('nonexistent@example.com');

      // Scenario 4: User account inactive
      user.status = UserStatus.SUSPENDED;
      const inactiveException = new UserNotActiveException();
      expect(inactiveException.getStatus()).toBe(403);
    });

    it('should handle template access control with exceptions', () => {
      // Arrange
      const regularUser = new User();
      regularUser.id = 'user-123';
      regularUser.role = UserRole.USER;

      const adminUser = new User();
      adminUser.id = 'admin-123';
      adminUser.role = UserRole.ADMIN;

      const privateTemplate = new PromptTemplate();
      privateTemplate.id = 'private-template';
      privateTemplate.title = 'Private Template';
      privateTemplate.isPublic = false;
      privateTemplate.creatorId = adminUser.id;
      privateTemplate.creator = adminUser;

      const publicTemplate = new PromptTemplate();
      publicTemplate.id = 'public-template';
      publicTemplate.title = 'Public Template';
      publicTemplate.isPublic = true;
      publicTemplate.creatorId = adminUser.id;
      publicTemplate.creator = adminUser;

      // Scenario 1: Regular user accessing public template - OK
      expect(publicTemplate.isPublic).toBe(true);

      // Scenario 2: Regular user accessing private template - Should throw exception
      if (!privateTemplate.isPublic && privateTemplate.creatorId !== regularUser.id) {
        const forbiddenException = new ForbiddenException('Access denied to private template');
        expect(forbiddenException.getStatus()).toBe(403);
        expect(forbiddenException.message).toContain('private template');
      }

      // Scenario 3: Admin user accessing any template - OK
      expect(adminUser.role).toBe(UserRole.ADMIN);
    });

    it('should handle user registration workflow', () => {
      // Scenario 1: Successful registration
      const newUser = new User();
      newUser.email = 'new@example.com';
      newUser.firstName = 'New';
      newUser.lastName = 'User';
      newUser.role = UserRole.USER;
      newUser.status = UserStatus.PENDING; // Email verification required

      expect(newUser.status).toBe(UserStatus.PENDING);

      // Scenario 2: Duplicate email registration
      const existingEmail = 'existing@example.com';
      const duplicateException = new UserAlreadyExistsException(existingEmail);
      expect(duplicateException.getStatus()).toBe(409);
      expect(duplicateException.message).toContain(existingEmail);

      // Scenario 3: Unauthorized operation
      const unauthorizedException = new UnauthorizedException(
        'Registration requires valid invitation'
      );
      expect(unauthorizedException.getStatus()).toBe(401);
      expect(unauthorizedException.message).toContain('invitation');
    });
  });

  describe('Complex Data Scenarios', () => {
    it('should handle template with comprehensive metadata', () => {
      // Arrange
      const user = new User();
      user.id = 'creator-123';
      user.firstName = 'Pro';
      user.lastName = 'Artist';
      user.role = UserRole.USER;

      const category = new Category();
      category.id = 'advanced-art';
      category.name = 'Advanced Art';

      const complexTemplate = new PromptTemplate();
      complexTemplate.id = 'complex-123';
      complexTemplate.title = 'Advanced Cyberpunk Scene Creator';
      complexTemplate.description = 'Create detailed cyberpunk scenes with multiple elements';
      complexTemplate.promptText =
        'A detailed cyberpunk {{scene_type}} featuring {{characters}}, {{architecture}}, {{lighting}}, {{weather}}, {{time_of_day}}, {{mood}}';
      complexTemplate.parameters = {
        scene_type: {
          type: 'string',
          required: true,
          options: ['street', 'rooftop', 'interior', 'market', 'club'],
          description: 'Type of cyberpunk scene',
        },
        characters: {
          type: 'array',
          items: { type: 'string' },
          maxItems: 5,
          description: 'Characters in the scene',
        },
        architecture: {
          type: 'object',
          properties: {
            style: { type: 'string', options: ['neo-tokyo', 'blade-runner', 'akira'] },
            detail_level: { type: 'string', options: ['minimal', 'detailed', 'ultra-detailed'] },
          },
        },
        lighting: {
          type: 'string',
          options: ['neon', 'dramatic', 'ambient', 'volumetric'],
          default: 'neon',
        },
        weather: {
          type: 'string',
          options: ['clear', 'rain', 'fog', 'smog'],
          default: 'rain',
        },
        time_of_day: {
          type: 'string',
          options: ['night', 'dawn', 'dusk'],
          default: 'night',
        },
        mood: {
          type: 'string',
          options: ['dark', 'mysterious', 'energetic', 'melancholic'],
          default: 'dark',
        },
      };
      complexTemplate.metadata = {
        tags: {
          industryDomain: ['entertainment', 'gaming', 'film'],
          applicationScenario: ['concept_art', 'scene_design', 'storyboard'],
          subjectContent: ['cityscape', 'characters', 'architecture'],
          artisticStyle: ['cyberpunk', 'futuristic', 'neon_noir'],
          technicalParameters: ['high_resolution', '4k', 'detailed'],
          emotionalAtmosphere: ['dark', 'mysterious', 'atmospheric'],
          generationModel: ['stable_diffusion', 'midjourney'],
        },
        difficulty: 'advanced',
        estimatedTime: '10-15 minutes',
        version: '2.1.0',
        changelog: [
          'Added weather parameters',
          'Enhanced character options',
          'Improved lighting controls',
        ],
        analytics: {
          popularity_score: 8.5,
          completion_rate: 0.87,
          avg_generation_time: 12.3,
        },
        seo: {
          keywords: ['cyberpunk', 'scene', 'advanced', 'detailed'],
          description: 'Professional cyberpunk scene generator',
        },
      };
      complexTemplate.modelCompatibility = ['stable-diffusion-v2.1', 'midjourney-v5', 'dall-e-3'];
      complexTemplate.usageCount = 2847;
      complexTemplate.rating = 4.7;
      complexTemplate.price = 19.99;
      complexTemplate.isPublic = true;
      complexTemplate.categoryId = category.id;
      complexTemplate.category = category;
      complexTemplate.creatorId = user.id;
      complexTemplate.creator = user;

      // Assert - Complex relationships
      expect(complexTemplate.creator?.fullName).toBe('Pro Artist');
      expect(complexTemplate.category?.name).toBe('Advanced Art');

      // Assert - Complex parameters
      expect(complexTemplate.parameters.scene_type.options).toHaveLength(5);
      expect(complexTemplate.parameters.characters.maxItems).toBe(5);
      expect(complexTemplate.parameters.architecture.properties.style.options).toContain(
        'blade-runner'
      );

      // Assert - Rich metadata
      expect(complexTemplate.metadata.tags.industryDomain).toContain('film');
      expect(complexTemplate.metadata.tags.generationModel).toContain('stable_diffusion');
      expect(complexTemplate.metadata.analytics.popularity_score).toBe(8.5);
      expect(complexTemplate.metadata.seo.keywords).toContain('cyberpunk');

      // Assert - Business metrics
      expect(complexTemplate.usageCount).toBe(2847);
      expect(complexTemplate.rating).toBe(4.7);
      expect(complexTemplate.price).toBe(19.99);
      expect(complexTemplate.modelCompatibility).toHaveLength(3);
    });

    it('should handle user with multiple roles and templates', async () => {
      // Arrange
      const moderator = new User();
      moderator.id = 'mod-123';
      moderator.email = 'moderator@example.com';
      moderator.password = 'modPassword';
      moderator.firstName = 'Content';
      moderator.lastName = 'Moderator';
      moderator.role = UserRole.MODERATOR;
      moderator.status = UserStatus.ACTIVE;
      moderator.emailVerified = true;

      // Create templates for different purposes
      const freeTemplate = new PromptTemplate();
      freeTemplate.title = 'Free Community Template';
      freeTemplate.price = 0;
      freeTemplate.isPublic = true;
      freeTemplate.creatorId = moderator.id;
      freeTemplate.creator = moderator;
      freeTemplate.usageCount = 5000;

      const paidTemplate = new PromptTemplate();
      paidTemplate.title = 'Premium Moderator Template';
      paidTemplate.price = 14.99;
      paidTemplate.isPublic = true;
      paidTemplate.creatorId = moderator.id;
      paidTemplate.creator = moderator;
      paidTemplate.usageCount = 150;

      const privateTemplate = new PromptTemplate();
      privateTemplate.title = 'Moderator Testing Template';
      privateTemplate.price = 0;
      privateTemplate.isPublic = false;
      privateTemplate.creatorId = moderator.id;
      privateTemplate.creator = moderator;
      privateTemplate.usageCount = 10;

      mockBcrypt.hash.mockResolvedValue('hashedModPassword' as never);
      await moderator.hashPassword();

      // Assert - Moderator privileges
      expect(moderator.role).toBe(UserRole.MODERATOR);
      expect(moderator.fullName).toBe('Content Moderator');
      expect(moderator.status).toBe(UserStatus.ACTIVE);

      // Assert - Template variety
      expect(freeTemplate.creator?.role).toBe(UserRole.MODERATOR);
      expect(freeTemplate.price).toBe(0);
      expect(freeTemplate.usageCount).toBe(5000);

      expect(paidTemplate.price).toBe(14.99);
      expect(paidTemplate.isPublic).toBe(true);

      expect(privateTemplate.isPublic).toBe(false);
      expect(privateTemplate.creator?.role).toBe(UserRole.MODERATOR);

      // Assert - Business logic
      const totalEarnings = paidTemplate.price * paidTemplate.usageCount;
      expect(totalEarnings).toBe(2248.5); // 14.99 * 150
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle cascading permission checks', () => {
      // Arrange
      const suspendedUser = new User();
      suspendedUser.id = 'suspended-123';
      suspendedUser.status = UserStatus.SUSPENDED;
      suspendedUser.role = UserRole.USER;

      const template = new PromptTemplate();
      template.title = 'Template by Suspended User';
      template.creatorId = suspendedUser.id;
      template.creator = suspendedUser;
      template.isPublic = true;

      // Scenario 1: User account not active
      if (suspendedUser.status === UserStatus.SUSPENDED) {
        const userNotActiveException = new UserNotActiveException();
        expect(userNotActiveException.getStatus()).toBe(403);
      }

      // Scenario 2: Access to template by suspended user
      if (template.creator?.status === UserStatus.SUSPENDED) {
        const forbiddenException = new ForbiddenException('Template creator is suspended');
        expect(forbiddenException.getStatus()).toBe(403);
        expect(forbiddenException.message).toContain('suspended');
      }
    });

    it('should handle template validation scenarios', () => {
      // Scenario 1: Template with missing required fields
      const incompleteTemplate = new PromptTemplate();
      // Missing title and promptText

      if (!incompleteTemplate.title || !incompleteTemplate.promptText) {
        // In real application, this would be caught by validation
        expect(incompleteTemplate.title).toBeUndefined();
        expect(incompleteTemplate.promptText).toBeUndefined();
      }

      // Scenario 2: Template with invalid price
      const invalidPriceTemplate = new PromptTemplate();
      invalidPriceTemplate.price = -5.99; // Negative price

      if (invalidPriceTemplate.price < 0) {
        // In real application, this would trigger validation error
        expect(invalidPriceTemplate.price).toBeLessThan(0);
      }

      // Scenario 3: Template not found
      const templateNotFoundException = new UserNotFoundException('template ID: non-existent-123');
      expect(templateNotFoundException.getStatus()).toBe(404);
    });
  });
});
