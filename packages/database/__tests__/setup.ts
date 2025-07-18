import 'reflect-metadata';

// Global test setup for database package
beforeAll(async () => {
  // Set test environment
  process.env.NODE_ENV = 'test';
});

afterAll(async () => {
  // Clean up after tests
  jest.clearAllMocks();
});

// Global test utilities
export const testUtils = {
  createMockDate: () => new Date('2024-01-01T00:00:00.000Z'),
  createMockUUID: () => '123e4567-e89b-12d3-a456-426614174000',
  
  // Mock user data
  createMockUser: () => ({
    id: testUtils.createMockUUID(),
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    createdAt: testUtils.createMockDate(),
    updatedAt: testUtils.createMockDate(),
  }),
};