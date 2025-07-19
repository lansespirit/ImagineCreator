# NestJS Backend Testing and Bug Fixing Instructions

You are an expert NestJS developer tasked with testing and debugging a partially
completed backend application. Please follow these comprehensive instructions:

## 1. Initial Code Analysis

- **Review the codebase structure** and identify all modules, controllers,
  services, and entities
- **Check for TypeScript compilation errors** and fix any type-related issues
- **Validate dependency injection** setup and ensure all providers are properly
  configured
- **Examine database configurations** (if applicable) and verify connection
  settings
- **Review environment variables** and configuration files for completeness

## 2. Testing Strategy

Implement comprehensive testing covering:

### Unit Tests

- **Service layer testing**: Test all business logic methods with various input
  scenarios
- **Controller testing**: Test HTTP endpoints with different request/response
  patterns
- **Guard testing**: Verify authentication and authorization logic
- **Pipe testing**: Test data validation and transformation
- **Interceptor testing**: Test request/response manipulation

### Integration Tests

- **API endpoint testing**: Test complete request-response cycles
- **Database integration**: Test CRUD operations and data persistence
- **External service integration**: Test third-party API calls and responses
- **Authentication flow testing**: Test login, token validation, and protected
  routes

### E2E Tests

- **Complete user workflows**: Test realistic user scenarios from start to
  finish
- **Error handling**: Test edge cases and error responses
- **Performance testing**: Basic load testing for critical endpoints

## 3. Bug Detection and Fixing

Focus on identifying and fixing these common issues:

### Runtime Errors

- **Null/undefined reference errors**
- **Type mismatches and casting issues**
- **Async/await handling problems**
- **Promise rejection handling**
- **Memory leaks and resource cleanup**

### Logic Bugs

- **Incorrect business logic implementation**
- **Data validation failures**
- **Improper error handling**
- **Race conditions in async operations**
- **Incorrect database queries or relationships**

### Performance Issues

- **N+1 query problems**
- **Inefficient database operations**
- **Blocking operations in async code**
- **Memory usage optimization**

## 4. Testing Commands and Setup

Please execute these testing procedures:

```bash
# Install testing dependencies (if missing)
npm install --save-dev @nestjs/testing supertest

# Run all tests
npm run test

# Run tests with coverage
npm run test:cov

# Run e2e tests
npm run test:e2e

# Run tests in watch mode
npm run test:watch
```

## 5. Code Quality Checks

- **ESLint validation**: Check for code style and potential issues
- **Prettier formatting**: Ensure consistent code formatting
- **Security vulnerabilities**: Check for common security issues
- **Documentation**: Verify API documentation and inline comments

## 6. Reporting Requirements

Provide a detailed report including:

### Test Results Summary

- **Total tests executed** and pass/fail status
- **Code coverage percentage** for each module
- **Performance metrics** for critical endpoints

### Bug Report

- **List of bugs found** with severity levels (Critical/High/Medium/Low)
- **Root cause analysis** for each bug
- **Fix implementation** with code changes
- **Prevention recommendations** to avoid similar issues

### Recommendations

- **Code improvement suggestions**
- **Performance optimization opportunities**
- **Security enhancements**
- **Testing coverage improvements**

## 7. Specific Areas to Focus On

Pay special attention to:

- **Authentication and authorization mechanisms**
- **Data validation and sanitization**
- **Database transaction handling**
- **Error handling and logging**
- **API response consistency**
- **Rate limiting and security middleware**

## 8. Deliverables

Please provide:

1. **Fixed codebase** with all bugs resolved
2. **Complete test suite** with high coverage
3. **Test execution report** with results
4. **Bug fix documentation** explaining changes made
5. **Recommendations document** for future development

## 9. Testing Best Practices

Ensure adherence to:

- **Arrange-Act-Assert** pattern in tests
- **Descriptive test names** that explain the scenario
- **Independent tests** that don't depend on each other
- **Proper mocking** of external dependencies
- **Cleanup after tests** to prevent interference

## 10. Final Validation

Before completion:

- **All tests must pass**
- **Code coverage should be >80%**
- **No critical or high-severity bugs remaining**
- **Application should start without errors**
- **All API endpoints should respond correctly**

Please begin by analyzing the provided codebase and follow these instructions
systematically. Report any blockers or questions you encounter during the
testing process.
