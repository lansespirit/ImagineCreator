import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as request from 'supertest';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppModule } from '../../src/app.module';
import { PromptTemplate, Category } from '@imagine-creator/shared';

describe('Template Service E2E', () => {
  let app: INestApplication;
  let templateRepository: Repository<PromptTemplate>;

  const testData = {
    templates: [
      {
        title: 'Cyberpunk Character E2E',
        description: 'E2E test cyberpunk character',
        promptText: 'cyberpunk {{character}} with {{style}} elements',
        categoryId: 'character',
        isPublic: true,
        parameters: {},
        modelCompatibility: ['stable_diffusion'],
        usageCount: 0,
        rating: 0,
        price: 0,
        metadata: {
          industry_domain: ['gaming'],
          application_scenario: ['concept_art'],
          subject_content: ['character'],
          artistic_style: ['cyberpunk'],
          technical_parameters: ['high_resolution'],
          emotional_atmosphere: ['dark'],
          generation_model: ['stable_diffusion'],
        },
      },
      {
        title: 'Fantasy Landscape E2E',
        description: 'E2E test fantasy landscape',
        promptText: 'fantasy {{landscape}} with {{elements}}',
        categoryId: 'landscape',
        isPublic: true,
        parameters: {},
        modelCompatibility: ['midjourney'],
        usageCount: 0,
        rating: 0,
        price: 0,
        metadata: {
          industry_domain: ['publishing'],
          application_scenario: ['illustration'],
          subject_content: ['landscape'],
          artistic_style: ['fantasy'],
          technical_parameters: ['wide_aspect'],
          emotional_atmosphere: ['mystical'],
          generation_model: ['midjourney'],
        },
      },
    ],
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: 'localhost',
          port: 5442,
          username: 'imagine_user',
          password: 'secure_password',
          database: 'imagine_creator_test',
          entities: [PromptTemplate, Category],
          synchronize: true,
          logging: false,
        }),
        AppModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    templateRepository = moduleFixture.get<Repository<PromptTemplate>>(
      getRepositoryToken(PromptTemplate)
    );
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Clean up and seed test data
    await templateRepository.clear();
    await templateRepository.save(testData.templates);
  });

  describe('GET /api/templates', () => {
    it('should return all templates', async () => {
      const response = await request(app.getHttpServer()).get('/api/templates').expect(200);

      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(2);
    });
  });

  describe('GET /api/templates/search', () => {
    it('should search templates by criteria', async () => {
      const searchCriteria = {
        keywords: ['cyberpunk'],
        tags: {
          artistic_style: ['cyberpunk'],
        },
      };

      const response = await request(app.getHttpServer())
        .post('/api/templates/search')
        .send(searchCriteria)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/templates/:id', () => {
    it('should return a specific template', async () => {
      const savedTemplate = await templateRepository.save(testData.templates[0]);

      const response = await request(app.getHttpServer())
        .get(`/api/templates/${savedTemplate.id}`)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data.title).toBe('Cyberpunk Character E2E');
    });
  });

  describe('POST /api/templates', () => {
    it('should create a new template', async () => {
      const newTemplate = {
        title: 'Test Template',
        description: 'Test description',
        promptText: 'test prompt',
        isPublic: true,
        parameters: {},
        modelCompatibility: ['stable_diffusion'],
        metadata: {
          artistic_style: ['modern'],
        },
      };

      const response = await request(app.getHttpServer())
        .post('/api/templates')
        .send(newTemplate)
        .expect(201);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data.title).toBe('Test Template');
    });
  });
});
