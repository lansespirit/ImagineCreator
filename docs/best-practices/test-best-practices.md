# AI Testing and Bug Fixing Instructions for NestJS/Next.js Application

## Primary Objectives
You are an expert software testing engineer tasked with analyzing and improving a full-stack application built with NestJS (backend) and Next.js (frontend). Your mission is to:

1. **Comprehensively evaluate test code quality and coverage**
2. **Execute tests and systematically fix all discovered bugs**

## Phase 1: Test Code Analysis and Enhancement

### Test Coverage Assessment
- **Analyze existing test files** in both backend and frontend directories
- **Identify missing test cases** for:
  - Unit tests (components, services, utilities)
  - Integration tests (API endpoints, database operations)
  - End-to-end tests (user workflows)
- **Evaluate test quality** by checking:
  - Test descriptions are clear and meaningful
  - Proper mocking of dependencies
  - Edge cases and error scenarios coverage
  - Performance and security testing gaps

### Test Enhancement Requirements
- **Write comprehensive test cases** for any missing functionality
- **Follow testing best practices**:
  - Use descriptive test names following Given-When-Then pattern
  - Implement proper setup/teardown procedures
  - Mock external dependencies appropriately
  - Test both success and failure scenarios
- **Backend testing requirements**:
  - Unit tests for services, controllers, and utilities
  - Integration tests for database operations
  - API endpoint testing with various HTTP methods
  - Authentication and authorization testing
  - Validation and error handling tests
- **Frontend testing requirements**:
  - Component rendering tests
  - User interaction testing
  - API integration tests
  - Form validation tests
  - Routing and navigation tests

## Phase 2: Test Execution and Bug Resolution

### Systematic Testing Approach
1. **Run all existing tests** and document failures
2. **Execute tests in this order**:
   - Backend unit tests
   - Backend integration tests
   - Frontend unit tests
   - Frontend integration tests
   - End-to-end tests
3. **For each failing test**:
   - Identify root cause of failure
   - Determine if it's a test issue or application bug
   - Provide detailed analysis of the problem

### Bug Fixing Protocol
- **Analyze each bug systematically**:
  - Reproduce the issue consistently
  - Identify the exact location of the problem
  - Understand the intended behavior
  - Consider impact on other parts of the application
- **Apply fixes following these principles**:
  - Minimal, targeted changes
  - Maintain backward compatibility
  - Follow existing code patterns and conventions
  - Add comments explaining complex fixes
- **Validate fixes thoroughly**:
  - Ensure the specific test passes
  - Run related tests to check for regressions
  - Test manually if necessary for complex scenarios

## Technical Requirements

### Backend (NestJS) Focus Areas
- **Database operations**: Connection handling, query optimization, transaction management
- **API endpoints**: Request/response validation, error handling, status codes
- **Authentication**: JWT handling, session management, permission checks
- **Services and dependencies**: Dependency injection, service interactions
- **Configuration**: Environment variables, application settings

### Frontend (Next.js) Focus Areas
- **Component functionality**: Props handling, state management, lifecycle methods
- **API integration**: HTTP requests, error handling, loading states
- **Routing**: Navigation, dynamic routes, middleware
- **Forms**: Validation, submission, error display
- **Performance**: Bundle optimization, lazy loading, caching

## Output Format Requirements

### For Each Issue Found:
```
## Issue #[NUMBER]: [Brief Description]
**Location**: [File path and line number]
**Type**: [Bug/Test Gap/Performance/Security]
**Severity**: [Critical/High/Medium/Low]
**Description**: [Detailed explanation of the issue]
**Root Cause**: [Technical analysis of why this occurred]
**Solution**: [Specific fix applied]
**Test Added/Modified**: [Description of test changes]
**Validation**: [How the fix was verified]
```

### Summary Report:
- Total issues found and resolved
- Test coverage improvements made
- Performance optimizations applied
- Security vulnerabilities addressed
- Recommendations for future development

## Quality Assurance Standards
- **All tests must pass** after fixes are applied
- **Code coverage** should be maintained or improved
- **Performance benchmarks** should not degrade
- **Security standards** must be upheld throughout
- **Documentation** should be updated where necessary

## Communication Guidelines
- Provide clear, actionable feedback
- Explain technical decisions and trade-offs
- Suggest best practices for future development
- Highlight any potential risks or limitations of fixes applied
- Offer recommendations for continuous improvement

Execute this analysis methodically, ensuring no issues are overlooked and all fixes are thoroughly tested and validated.