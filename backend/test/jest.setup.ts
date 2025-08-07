import 'reflect-metadata';
import { DatabaseTestManager } from '../src/database/testing';

// Setup test database
beforeAll(async () => {
  const dbManager = DatabaseTestManager.getInstance();
  await dbManager.initialize();
});

afterAll(async () => {
  const dbManager = DatabaseTestManager.getInstance();
  await dbManager.cleanup();
});