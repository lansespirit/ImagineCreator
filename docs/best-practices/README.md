# Best Practices & Guidelines

Technology-specific best practices and coding standards for ImagineCreator
development.

## 📋 Quick Reference

| Technology                      | Document                          | Coverage                    | Priority    |
| ------------------------------- | --------------------------------- | --------------------------- | ----------- |
| **[TypeScript](typescript.md)** | Strict mode compliance & patterns | Complete 5.8.3 guide        | 🔴 Critical |
| **[NestJS](nestjs.md)**         | Backend service patterns          | Complete framework guide    | 🔴 Critical |
| **[Next.js](nextjs.md)**        | Frontend development standards    | App Router & React 19       | 🔴 Critical |
| **[PostgreSQL](postgresql.md)** | Database optimization & patterns  | Performance & migrations    | 🟡 High     |
| **[Kafka](kafka.md)**           | Message queue best practices      | Event-driven patterns       | 🟡 High     |
| **[Tailwind CSS](tailwind.md)** | Styling conventions               | Design system integration   | 🟢 Medium   |
| **[Shadcn/UI](shadcn-ui.md)**   | Component library usage           | UI consistency patterns     | 🟢 Medium   |
| **[Zustand](zustand.md)**       | State management patterns         | Frontend state architecture | 🟢 Medium   |

## 🎯 Core Development Principles

### 1. TypeScript Strict Mode (MANDATORY)

- **Never use `any` types** - use proper type definitions
- **Required type annotations** for all function parameters and return values
- **NO hardcoded process.env access** - use type-safe configuration

### 2. Architecture Standards

- **SOLID principles** - single responsibility, dependency inversion
- **Dependency injection** - use NestJS patterns throughout
- **Event-driven communication** - services communicate via Kafka
- **Fail-fast configuration** - validate environment variables at startup

### 3. Code Quality Standards

- **Webpack-only builds** - NO rollup configurations
- **Jest test isolation** - proper mocks and cleanup
- **ESLint + Prettier** - automated formatting and linting
- **Pre-commit hooks** - quality gates before commits

## 🚀 Technology-Specific Quick Starts

### Frontend Development

```bash
# 1. TypeScript strict mode compliance
npm run type-check

# 2. Next.js App Router patterns
npm run dev:web

# 3. Tailwind + Shadcn/UI components
npm run build:ui
```

### Backend Development

```bash
# 1. NestJS dependency injection
npm run dev:services

# 2. PostgreSQL with TypeORM
npm run db:migrate

# 3. Kafka event handling
npm run dev:kafka
```

### Database & Infrastructure

```bash
# 1. PostgreSQL optimization
npm run db:analyze

# 2. Kafka topic management
npm run kafka:topics

# 3. Redis cache patterns
npm run cache:test
```

## 📐 Code Standards Checklist

### Before Committing

- [ ] TypeScript strict mode passes (`npm run type-check`)
- [ ] All tests pass (`npm run test`)
- [ ] Linting clean (`npm run lint`)
- [ ] Proper formatting (`npm run format`)
- [ ] Environment variables type-safe
- [ ] No direct `process.env` usage
- [ ] Jest mocks properly isolated

### Architecture Review

- [ ] Single responsibility principle followed
- [ ] Dependency injection used (no direct imports of services)
- [ ] Event-driven patterns for service communication
- [ ] Proper error handling and logging
- [ ] Security best practices implemented

## 🔗 Related Documentation

### Implementation Guides

- **[Development Setup](../development/setup.md)** - Environment configuration
- **[System Architecture](../architecture/system-overview.md)** - Overall design
  principles
- **[API Standards](../api/README.md)** - API development guidelines

### Quality Assurance

- **[Testing Strategy](../testing/README.md)** - Testing best practices
- **[Security Guide](../security/README.md)** - Security implementation
- **[Operations](../operations/README.md)** - Deployment standards

### Technology Stack

- **[Tech Stack Overview](../architecture/tech-stack.md)** - Version
  compatibility matrix
- **[Port Configuration](../architecture/ports.md)** - Service connectivity

## 🏆 Success Metrics

### Code Quality Targets

- **TypeScript Coverage**: 100% (no `any` types)
- **Test Coverage**: ≥80% across all services
- **Build Success**: 100% on all platforms
- **Linting Clean**: Zero warnings/errors

### Performance Targets

- **API Response**: <100ms (95th percentile)
- **Database Queries**: <50ms (simple), <200ms (complex)
- **Frontend Load**: <2s (first contentful paint)
- **Build Time**: <60s (full monorepo)

---

**Maintained By**: Development Team  
**Last Updated**: 2025-07-20  
**Review Cycle**: Monthly with technology updates
