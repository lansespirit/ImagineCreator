import 'reflect-metadata';
import { config } from 'dotenv';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppModule } from '../src/app.module';

// Load test environment variables
config({ path: '.env.test' });

let app: INestApplication;
let moduleFixture: TestingModule;

// Global test configuration for E2E
jest.setTimeout(60000);

// Test database configuration
const testDbConfig = {
  type: 'postgres' as const,
  host: process.env['DB_HOST'] || 'localhost',
  port: parseInt(process.env['DB_PORT'] || '5442'),
  username: process.env['DB_USERNAME'] || 'imagine_user',
  password: process.env['DB_PASSWORD'] || 'secure_password',
  database: process.env['DB_DATABASE'] || 'imagine_creator_test',
  synchronize: true,
  dropSchema: true,
  logging: false,
};

// Global setup for E2E tests
beforeAll(async () => {
  // Set test environment
  process.env['NODE_ENV'] = 'test';

  try {
    moduleFixture = await Test.createTestingModule({
      imports: [TypeOrmModule.forRoot(testDbConfig), AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Make app available globally for tests
    (global as any).testApp = app;
    (global as any).testModule = moduleFixture;
  } catch (error) {
    console.error('Failed to setup E2E test environment:', error);
    throw error;
  }
});

afterAll(async () => {
  if (app) {
    await app.close();
  }
  if (moduleFixture) {
    await moduleFixture.close();
  }
});

// Global test utilities for E2E tests
(global as any).e2eUtils = {
  getApp: () => (global as any).testApp,
  getModule: () => (global as any).testModule,
  createTestData: {
    promptTemplate: (overrides = {}) => ({
      title: 'Test Template',
      description: 'Test Description',
      content: 'Test {{subject}} in {{style}}',
      category: 'art',
      isPublic: true,
      metadata: {
        industry_domain: ['gaming'],
        application_scenario: ['concept_art'],
        subject_content: ['character'],
        artistic_style: ['realistic'],
        technical_parameters: ['high_resolution'],
        emotional_atmosphere: ['heroic'],
        generation_model: ['stable_diffusion'],
      },
      ...overrides,
    }),
    searchCriteria: (overrides = {}) => ({
      query: 'cyberpunk character',
      tags: ['cyberpunk', 'character', 'futuristic'],
      categories: ['art'],
      metadata: {
        artistic_style: ['cyberpunk'],
        subject_content: ['character'],
      },
      ...overrides,
    }),
  },
};
