import { PromptTemplate } from '../../../src/entities/prompt-template.entity';
import { User } from '../../../src/entities/user.entity';
import { Category } from '../../../src/entities/category.entity';

describe('PromptTemplate Entity', () => {
  let template: PromptTemplate;

  beforeEach(() => {
    template = new PromptTemplate();
  });

  describe('Entity Structure', () => {
    it('should create a prompt template instance', () => {
      expect(template).toBeDefined();
      expect(template).toBeInstanceOf(PromptTemplate);
    });

    it('should have all required properties', () => {
      // Arrange
      template.id = 'test-uuid';
      template.title = 'Test Template';
      template.description = 'Test Description';
      template.promptText = 'Create a {{subject}} with {{style}}';
      template.parameters = { subject: 'string', style: 'string' };
      template.modelCompatibility = ['stable-diffusion', 'midjourney'];
      template.usageCount = 5;
      template.rating = 4.5;
      template.price = 9.99;
      template.isPublic = true;
      template.metadata = { tags: ['art', 'creative'] };
      template.createdAt = new Date();
      template.updatedAt = new Date();

      // Assert
      expect(template.id).toBe('test-uuid');
      expect(template.title).toBe('Test Template');
      expect(template.description).toBe('Test Description');
      expect(template.promptText).toBe('Create a {{subject}} with {{style}}');
      expect(template.parameters).toEqual({ subject: 'string', style: 'string' });
      expect(template.modelCompatibility).toEqual(['stable-diffusion', 'midjourney']);
      expect(template.usageCount).toBe(5);
      expect(template.rating).toBe(4.5);
      expect(template.price).toBe(9.99);
      expect(template.isPublic).toBe(true);
      expect(template.metadata).toEqual({ tags: ['art', 'creative'] });
      expect(template.createdAt).toBeInstanceOf(Date);
      expect(template.updatedAt).toBeInstanceOf(Date);
    });

    it('should have optional properties', () => {
      // Assert
      expect(template.description).toBeUndefined();
      expect(template.categoryId).toBeUndefined();
      expect(template.category).toBeUndefined();
      expect(template.creatorId).toBeUndefined();
      expect(template.creator).toBeUndefined();
    });
  });

  describe('Required Properties', () => {
    it('should require title', () => {
      // Arrange
      template.title = 'Required Title';

      // Assert
      expect(template.title).toBe('Required Title');
    });

    it('should require promptText', () => {
      // Arrange
      template.promptText = 'Required prompt text with {{variables}}';

      // Assert
      expect(template.promptText).toBe('Required prompt text with {{variables}}');
    });

    it('should handle empty prompt text', () => {
      // Arrange
      template.promptText = '';

      // Assert
      expect(template.promptText).toBe('');
    });

    it('should handle long titles', () => {
      // Arrange
      const longTitle = 'A'.repeat(255);
      template.title = longTitle;

      // Assert
      expect(template.title).toBe(longTitle);
      expect(template.title.length).toBe(255);
    });
  });

  describe('JSONB Properties', () => {
    describe('parameters', () => {
      it('should store parameter definitions', () => {
        // Arrange
        const parameters = {
          subject: { type: 'string', required: true, description: 'Main subject' },
          style: { type: 'string', required: false, options: ['realistic', 'cartoon'] },
          color: { type: 'string', default: 'blue' },
        };
        template.parameters = parameters;

        // Assert
        expect(template.parameters).toEqual(parameters);
        expect(template.parameters.subject.type).toBe('string');
        expect(template.parameters.style.options).toEqual(['realistic', 'cartoon']);
      });

      it('should handle empty parameters', () => {
        // Arrange
        template.parameters = {};

        // Assert
        expect(template.parameters).toEqual({});
      });

      it('should handle complex nested parameters', () => {
        // Arrange
        const complexParams = {
          character: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              age: { type: 'number', min: 0, max: 100 },
              attributes: { type: 'array', items: { type: 'string' } },
            },
          },
        };
        template.parameters = complexParams;

        // Assert
        expect(template.parameters.character.properties.name.type).toBe('string');
        expect(template.parameters.character.properties.age.max).toBe(100);
      });
    });

    describe('metadata', () => {
      it('should store tag metadata', () => {
        // Arrange
        const metadata = {
          tags: {
            industryDomain: ['gaming', 'entertainment'],
            subjectContent: ['cityscape', 'architecture'],
            artisticStyle: ['cyberpunk', 'neon'],
          },
        };
        template.metadata = metadata;

        // Assert
        expect(template.metadata.tags.industryDomain).toEqual(['gaming', 'entertainment']);
        expect(template.metadata.tags.subjectContent).toEqual(['cityscape', 'architecture']);
        expect(template.metadata.tags.artisticStyle).toEqual(['cyberpunk', 'neon']);
      });

      it('should store flexible metadata', () => {
        // Arrange
        const metadata = {
          tags: ['art', 'creative'],
          difficulty: 'beginner',
          estimatedTime: '5 minutes',
          version: '1.2.0',
          changelog: ['Added new parameters', 'Fixed styling'],
          author: { name: 'John Doe', website: 'https://example.com' },
        };
        template.metadata = metadata;

        // Assert
        expect(template.metadata.tags).toEqual(['art', 'creative']);
        expect(template.metadata.difficulty).toBe('beginner');
        expect(template.metadata.author.name).toBe('John Doe');
        expect(template.metadata.changelog).toHaveLength(2);
      });

      it('should handle empty metadata', () => {
        // Arrange
        template.metadata = {};

        // Assert
        expect(template.metadata).toEqual({});
      });

      it('should handle nested metadata structures', () => {
        // Arrange
        const nestedMetadata = {
          seo: {
            keywords: ['AI', 'art', 'generation'],
            description: 'Generate amazing AI art',
            categories: {
              primary: 'Art & Design',
              secondary: ['Digital Art', 'AI Tools'],
            },
          },
          analytics: {
            views: 1250,
            favorites: 89,
            downloads: 156,
          },
        };
        template.metadata = nestedMetadata;

        // Assert
        expect(template.metadata.seo.keywords).toContain('AI');
        expect(template.metadata.seo.categories.primary).toBe('Art & Design');
        expect(template.metadata.analytics.views).toBe(1250);
      });
    });
  });

  describe('Array Properties', () => {
    describe('modelCompatibility', () => {
      it('should store compatible model names', () => {
        // Arrange
        const models = ['stable-diffusion-v1', 'stable-diffusion-v2', 'midjourney', 'dall-e-2'];
        template.modelCompatibility = models;

        // Assert
        expect(template.modelCompatibility).toEqual(models);
        expect(template.modelCompatibility).toHaveLength(4);
        expect(template.modelCompatibility).toContain('midjourney');
      });

      it('should handle empty model compatibility', () => {
        // Arrange
        template.modelCompatibility = [];

        // Assert
        expect(template.modelCompatibility).toEqual([]);
        expect(template.modelCompatibility).toHaveLength(0);
      });

      it('should handle single model', () => {
        // Arrange
        template.modelCompatibility = ['stable-diffusion'];

        // Assert
        expect(template.modelCompatibility).toEqual(['stable-diffusion']);
        expect(template.modelCompatibility).toHaveLength(1);
      });
    });
  });

  describe('Numeric Properties', () => {
    describe('usageCount', () => {
      it('should track usage count', () => {
        // Arrange
        template.usageCount = 150;

        // Assert
        expect(template.usageCount).toBe(150);
      });

      it('should handle zero usage count', () => {
        // Arrange
        template.usageCount = 0;

        // Assert
        expect(template.usageCount).toBe(0);
      });

      it('should handle large usage counts', () => {
        // Arrange
        template.usageCount = 999999;

        // Assert
        expect(template.usageCount).toBe(999999);
      });
    });

    describe('rating', () => {
      it('should store decimal ratings', () => {
        // Arrange
        template.rating = 4.75;

        // Assert
        expect(template.rating).toBe(4.75);
      });

      it('should handle integer ratings', () => {
        // Arrange
        template.rating = 5;

        // Assert
        expect(template.rating).toBe(5);
      });

      it('should handle zero rating', () => {
        // Arrange
        template.rating = 0;

        // Assert
        expect(template.rating).toBe(0);
      });

      it('should handle maximum rating precision', () => {
        // Arrange (precision: 3, scale: 2 means max 9.99)
        template.rating = 9.99;

        // Assert
        expect(template.rating).toBe(9.99);
      });
    });

    describe('price', () => {
      it('should store decimal prices', () => {
        // Arrange
        template.price = 29.99;

        // Assert
        expect(template.price).toBe(29.99);
      });

      it('should handle zero price (free)', () => {
        // Arrange
        template.price = 0;

        // Assert
        expect(template.price).toBe(0);
      });

      it('should handle large prices', () => {
        // Arrange (precision: 10, scale: 2 means up to 99999999.99)
        template.price = 999999.99;

        // Assert
        expect(template.price).toBe(999999.99);
      });
    });
  });

  describe('Boolean Properties', () => {
    describe('isPublic', () => {
      it('should handle public templates', () => {
        // Arrange
        template.isPublic = true;

        // Assert
        expect(template.isPublic).toBe(true);
      });

      it('should handle private templates', () => {
        // Arrange
        template.isPublic = false;

        // Assert
        expect(template.isPublic).toBe(false);
      });
    });
  });

  describe('Relationships', () => {
    describe('category relationship', () => {
      it('should associate with category', () => {
        // Arrange
        const category = new Category();
        category.id = 'category-uuid';
        category.name = 'Art & Design';
        
        template.categoryId = 'category-uuid';
        template.category = category;

        // Assert
        expect(template.categoryId).toBe('category-uuid');
        expect(template.category).toBe(category);
        expect(template.category?.name).toBe('Art & Design');
      });

      it('should handle no category', () => {
        // Assert
        expect(template.categoryId).toBeUndefined();
        expect(template.category).toBeUndefined();
      });
    });

    describe('creator relationship', () => {
      it('should associate with creator', () => {
        // Arrange
        const creator = new User();
        creator.id = 'user-uuid';
        creator.email = 'creator@example.com';
        creator.firstName = 'John';
        creator.lastName = 'Doe';
        
        template.creatorId = 'user-uuid';
        template.creator = creator;

        // Assert
        expect(template.creatorId).toBe('user-uuid');
        expect(template.creator).toBe(creator);
        expect(template.creator?.email).toBe('creator@example.com');
        expect(template.creator?.fullName).toBe('John Doe');
      });

      it('should handle no creator (system templates)', () => {
        // Assert
        expect(template.creatorId).toBeUndefined();
        expect(template.creator).toBeUndefined();
      });
    });
  });

  describe('Integration Scenarios', () => {
    it('should handle complete template creation', () => {
      // Arrange
      const creator = new User();
      creator.id = 'creator-uuid';
      creator.firstName = 'Jane';
      creator.lastName = 'Smith';

      const category = new Category();
      category.id = 'category-uuid';
      category.name = 'Character Design';

      template.id = 'template-uuid';
      template.title = 'Cyberpunk Character Generator';
      template.description = 'Create amazing cyberpunk characters with this template';
      template.promptText = 'A {{character_type}} in {{style}} style, {{lighting}} lighting, {{mood}} atmosphere';
      template.parameters = {
        character_type: { type: 'string', options: ['warrior', 'hacker', 'street_artist'] },
        style: { type: 'string', default: 'cyberpunk' },
        lighting: { type: 'string', options: ['neon', 'dramatic', 'soft'] },
        mood: { type: 'string', options: ['dark', 'mysterious', 'energetic'] },
      };
      template.modelCompatibility = ['stable-diffusion-v2', 'midjourney'];
      template.usageCount = 0;
      template.rating = 0;
      template.price = 4.99;
      template.isPublic = true;
      template.metadata = {
        tags: {
          industryDomain: ['gaming', 'entertainment'],
          subjectContent: ['character', 'person'],
          artisticStyle: ['cyberpunk', 'futuristic'],
          technicalParameters: ['high_resolution'],
          emotionalAtmosphere: ['dark', 'mysterious'],
        },
        difficulty: 'intermediate',
        estimatedTime: '3-5 minutes',
      };
      template.categoryId = category.id;
      template.category = category;
      template.creatorId = creator.id;
      template.creator = creator;
      template.createdAt = new Date();
      template.updatedAt = new Date();

      // Assert
      expect(template.title).toBe('Cyberpunk Character Generator');
      expect(template.creator?.fullName).toBe('Jane Smith');
      expect(template.category?.name).toBe('Character Design');
      expect(template.parameters.character_type.options).toContain('hacker');
      expect(template.metadata.tags.artisticStyle).toContain('cyberpunk');
      expect(template.modelCompatibility).toContain('stable-diffusion-v2');
      expect(template.price).toBe(4.99);
      expect(template.isPublic).toBe(true);
    });

    it('should handle free public template', () => {
      // Arrange
      template.title = 'Basic Landscape';
      template.description = 'Simple landscape generation';
      template.promptText = 'A peaceful {{landscape_type}} during {{time_of_day}}';
      template.price = 0;
      template.isPublic = true;
      template.usageCount = 1500;
      template.rating = 4.2;

      // Assert
      expect(template.price).toBe(0);
      expect(template.isPublic).toBe(true);
      expect(template.usageCount).toBe(1500);
      expect(template.rating).toBe(4.2);
    });

    it('should handle premium private template', () => {
      // Arrange
      template.title = 'Professional Architecture';
      template.description = 'High-end architectural visualization';
      template.price = 49.99;
      template.isPublic = false;
      template.usageCount = 25;
      template.rating = 4.9;
      template.metadata = {
        tier: 'premium',
        features: ['advanced_lighting', 'materials', 'post_processing'],
      };

      // Assert
      expect(template.price).toBe(49.99);
      expect(template.isPublic).toBe(false);
      expect(template.metadata.tier).toBe('premium');
      expect(template.metadata.features).toContain('advanced_lighting');
    });

    it('should handle template with complex parameters', () => {
      // Arrange
      template.parameters = {
        scene: {
          type: 'object',
          properties: {
            location: { type: 'string', required: true },
            weather: { type: 'string', options: ['sunny', 'rainy', 'cloudy', 'stormy'] },
            time: { type: 'string', pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$' },
          },
        },
        camera: {
          type: 'object',
          properties: {
            angle: { type: 'string', options: ['wide', 'normal', 'telephoto'] },
            height: { type: 'number', min: 0.5, max: 50, unit: 'meters' },
          },
        },
        style: {
          type: 'array',
          items: { type: 'string' },
          maxItems: 3,
        },
      };

      // Assert
      expect(template.parameters.scene.properties.weather.options).toContain('stormy');
      expect(template.parameters.camera.properties.height.max).toBe(50);
      expect(template.parameters.style.maxItems).toBe(3);
    });
  });

  describe('Default Values', () => {
    it('should have expected default values', () => {
      // Create new template and verify defaults would be applied by database
      const newTemplate = new PromptTemplate();
      
      // These would be set by TypeORM defaults in real scenario
      expect(newTemplate.parameters).toBeUndefined(); // Would default to {}
      expect(newTemplate.modelCompatibility).toBeUndefined(); // Would default to []
      expect(newTemplate.usageCount).toBeUndefined(); // Would default to 0
      expect(newTemplate.rating).toBeUndefined(); // Would default to 0
      expect(newTemplate.price).toBeUndefined(); // Would default to 0
      expect(newTemplate.isPublic).toBeUndefined(); // Would default to true
      expect(newTemplate.metadata).toBeUndefined(); // Would default to {}
    });
  });
});