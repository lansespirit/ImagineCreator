const { join } = require('path');

module.exports = {
  displayName: 'ImagineCreator',
  preset: 'ts-jest',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  coverageDirectory: '../../coverage',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testPathIgnorePatterns: ['/node_modules/', '/dist/'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.spec.ts',
    '!src/**/*.test.ts',
    '!src/**/index.ts',
  ],
  moduleNameMapping: {
    '^@imagine-creator/shared$': '<rootDir>/../../packages/shared/src/index.ts',
    '^@imagine-creator/database$': '<rootDir>/../../packages/database/src/index.ts',
    '^@imagine-creator/server-shared$': '<rootDir>/../../packages/server-shared/src/index.ts',
    '^@imagine-creator/config$': '<rootDir>/../../packages/config/src/index.ts',
    '^@imagine-creator/ui$': '<rootDir>/../../apps/ui/src/index.ts',
  },
};
