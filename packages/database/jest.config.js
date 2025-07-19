module.exports = {
  displayName: 'database',
  preset: '../../jest.preset.js',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': [
      'ts-jest',
      {
        tsconfig: '<rootDir>/tsconfig.lib.json',
      },
    ],
  },
  moduleFileExtensions: ['ts', 'js'],
  coverageDirectory: '../../coverage/packages/database',
  testMatch: ['<rootDir>/__tests__/**/*.(test|spec).(ts|js)', '<rootDir>/**/*.(test|spec).(ts|js)'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/index.ts',
    '!src/migrations/**',
    '!src/seeds/**',
  ],
  moduleNameMapper: {
    '^@imagine-creator/shared$': '<rootDir>/../shared/src/index',
  },
  setupFilesAfterEnv: [],
};
