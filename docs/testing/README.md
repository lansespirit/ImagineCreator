# Testing Guide

_Master Testing Documentation_

## Quick Start

### Running Tests

```bash
npm run test                    # All tests
npm run affected:test           # Only affected projects
npm run test:web               # Frontend tests
npm run test:services          # Backend service tests
```

## Testing Documentation

| Document                                         | Purpose                           |
| ------------------------------------------------ | --------------------------------- |
| [strategy.md](strategy.md)                       | Testing architecture and strategy |
| [unit-testing.md](unit-testing.md)               | Unit testing best practices       |
| [integration-testing.md](integration-testing.md) | Integration testing patterns      |
| [jest-best-practices.md](jest-best-practices.md) | Jest-specific testing patterns    |
| [nestjs-testing.md](nestjs-testing.md)           | NestJS testing strategies         |
| [troubleshooting.md](troubleshooting.md)         | Debugging and solutions           |

npm run test:packages # Shared package tests

# Coverage reports

npm run test:cov # Generate coverage

```

### Test Types

- **Unit Tests** (70%): Fast, isolated, focused testing
- **Integration Tests** (20%): Module interaction testing
- **E2E Tests** (10%): Complete user workflow testing

### Coverage Requirements

- Statement coverage: ≥80%
- Branch coverage: ≥80%
- Function coverage: ≥80%
- Line coverage: ≥80%

## 🔧 Technology Stack

- **Jest**: 30.0.4 (Primary testing framework)
- **Testing Library**: React/Angular testing utilities
- **Supertest**: HTTP endpoint testing
- **TypeScript**: 5.8.3 (Strict mode for tests)

## 🏗️ Architecture

### Nx Monorepo Testing Strategy

The platform uses **Nx-powered testing** with:
- Intelligent caching for faster test runs
- Affected project detection
- Parallel test execution
- Shared test configurations

### Test File Organization

```

**tests**/ ├── unit/ # Unit tests │ ├── services/ │ ├── controllers/ │ └──
utilities/ ├── integration/ # Integration tests │ ├── api/ │ ├── database/ │ └──
external-services/ ├── e2e/ # End-to-end tests │ ├── user-flows/ │ └──
api-workflows/ ├── fixtures/ # Test data ├── mocks/ # Mock implementations └──
helpers/ # Test utilities

````

## 🚨 Critical Testing Patterns

### Mandatory Mock Cleanup
```typescript
afterEach(() => {
  jest.clearAllMocks();    // Clear call history
  jest.resetAllMocks();    // Reset implementations
});
````

### TypeScript Strict Mode Compliance

All test files must:

- Use proper type annotations
- Handle optional properties correctly
- Implement definite assignment assertions
- Maintain dependency injection patterns

## 🔗 Related Documentation

- [Jest Best Practices](jest-best-practices.md) - Jest-specific patterns and
  practices
- [NestJS Testing Guide](nestjs-testing.md) - Backend testing strategies
- [TypeScript Standards](../best-practices/typescript.md) - Type-safe testing
- [Environment Configuration](../development/environment-variables-best-practices.md) -
  Test environment setup
- [Development Setup](../development/setup.md) - Complete environment guide

## 📊 Testing Status

- **Total Test Files**: 324+ tests
- **Overall Coverage**: 85%+
- **CI/CD Integration**: ✅ GitHub Actions
- **Automated Testing**: ✅ Pre-commit hooks

---

**Maintained by**: Development Team  
**Last Updated**: 2025-07-19  
**Next Review**: Monthly
