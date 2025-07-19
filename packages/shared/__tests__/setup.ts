import 'reflect-metadata';

// Global test configuration
jest.setTimeout(30000);

// Mock console methods to reduce test output noise
global.console = {
  ...console,
  debug: jest.fn(),
  log: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Global test utilities for shared package
global.testUtils = {
  generateUuid: () => Math.random().toString(36).substr(2, 9),
  createMockDate: () => new Date('2024-01-01T00:00:00.000Z'),
  createMockUser: () => ({
    id: global.testUtils.generateUuid(),
    email: 'test@example.com',
    username: 'testuser',
    createdAt: global.testUtils.createMockDate(),
    updatedAt: global.testUtils.createMockDate(),
  }),
  createMockTemplate: () => ({
    id: global.testUtils.generateUuid(),
    title: 'Test Template',
    description: 'Test Description',
    content: 'Test {{subject}} content',
    category: 'art',
    isPublic: true,
    metadata: {
      tags: ['test', 'mock'],
      style: 'realistic',
    },
    createdAt: global.testUtils.createMockDate(),
    updatedAt: global.testUtils.createMockDate(),
  }),
};

// Mock TypeORM decorators for entity testing
jest.mock('typeorm', () => ({
  ...jest.requireActual('typeorm'),
  Entity: () => (target: any) => target,
  PrimaryGeneratedColumn: () => (target: any, propertyKey: string) => {},
  Column: (options?: any) => (target: any, propertyKey: string) => {},
  CreateDateColumn: () => (target: any, propertyKey: string) => {},
  UpdateDateColumn: () => (target: any, propertyKey: string) => {},
  DeleteDateColumn: () => (target: any, propertyKey: string) => {},
  ManyToOne: (type?: any, options?: any) => (target: any, propertyKey: string) => {},
  OneToMany: (type?: any, options?: any) => (target: any, propertyKey: string) => {},
  ManyToMany: (type?: any, options?: any) => (target: any, propertyKey: string) => {},
  JoinColumn: (options?: any) => (target: any, propertyKey: string) => {},
  JoinTable: (options?: any) => (target: any, propertyKey: string) => {},
  Index: (options?: any) => (target: any, propertyKey?: string) => {},
  Unique: (options?: any) => (target: any, propertyKey?: string) => {},
}));

// Mock class-validator decorators
jest.mock('class-validator', () => ({
  ...jest.requireActual('class-validator'),
  IsEmail: () => (target: any, propertyKey: string) => {},
  IsString: () => (target: any, propertyKey: string) => {},
  IsBoolean: () => (target: any, propertyKey: string) => {},
  IsOptional: () => (target: any, propertyKey: string) => {},
  IsEnum: (entity: any) => (target: any, propertyKey: string) => {},
  MinLength: (min: number) => (target: any, propertyKey: string) => {},
  MaxLength: (max: number) => (target: any, propertyKey: string) => {},
  IsUUID: () => (target: any, propertyKey: string) => {},
  IsDate: () => (target: any, propertyKey: string) => {},
  IsObject: () => (target: any, propertyKey: string) => {},
  ValidateNested: () => (target: any, propertyKey: string) => {},
}));

// Mock class-transformer decorators
jest.mock('class-transformer', () => ({
  ...jest.requireActual('class-transformer'),
  Exclude: () => (target: any, propertyKey: string) => {},
  Expose: () => (target: any, propertyKey: string) => {},
  Transform: (transform: any) => (target: any, propertyKey: string) => {},
  Type: (type: any) => (target: any, propertyKey: string) => {},
}));

beforeAll(() => {
  // Set test environment
  process.env['NODE_ENV'] = 'test';
});

afterAll(() => {
  jest.clearAllMocks();
});
