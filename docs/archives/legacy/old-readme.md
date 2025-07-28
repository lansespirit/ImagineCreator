# ImagineCreator Documentation

## 🚀 Quick Start

Welcome to ImagineCreator, an AI-driven intelligent image creation platform
built with microservices architecture using Nx monorepo management.

### For Developers (First Time)

1. **[Development Setup](dev-guides/DEVELOPMENT_SETUP.md)** - Complete
   environment setup
2. **[Architecture Overview](technical/ARCHITECTURE.md)** - System understanding
3. **[Best Practices](best-practices/)** - Coding standards
4. **[Testing Guide](testing/README.md)** - Quality assurance

### For DevOps Engineers

1. **[Port Configuration](technical/PORT_CONFIGURATION.md)** - Service port
   allocation
2. **[Environment Variables](dev-guides/environment-variables-best-practices.md)** -
   Configuration management
3. **[Infrastructure](../infrastructure/)** - Docker, Kubernetes, monitoring

### For Product Managers

1. **[Product Requirements](../ImagineCreator_PRD.md)** - Business
   specifications
2. **[Development Progress](DEVELOPMENT_PLAN_AND_PROGRESS.md)** - Current status
3. **[Features Documentation](features/)** - System capabilities

## 📊 Project Status

- **43 markdown documents** with 85% professional-grade quality
- **11 projects** in Nx monorepo architecture
- **324 tests** passing across all services
- **Production-ready** core infrastructure

## 🔧 Technology Stack

- **Frontend**: Next.js 15.4 + React 19 + TypeScript 5.8.3 (strict mode)
- **Backend**: NestJS 11.1.3 + TypeORM 0.3.25 + PostgreSQL 17
- **Infrastructure**: Docker + Redis 8 + Kafka 7.8 + MinIO + Prometheus/Grafana
- **Monorepo**: Nx with intelligent caching and dependency analysis

## 📚 Documentation Index

### 🏗️ Technical Architecture

| Document                                                | Purpose                       | Status      |
| ------------------------------------------------------- | ----------------------------- | ----------- |
| **[System Architecture](technical/ARCHITECTURE.md)**    | Master architecture reference | ✅ Complete |
| [Port Configuration](technical/PORT_CONFIGURATION.md)   | Service port allocation       | ✅ Complete |
| [NestJS Config Audit](technical/nestjs-config-audit.md) | Configuration standards       | ✅ Complete |
| [Version Updates](technical/version-update-2025-07.md)  | Release history               | ✅ Complete |

### 🛠️ Development Guides

| Document                                                                    | Purpose                    | Audience       | Status      |
| --------------------------------------------------------------------------- | -------------------------- | -------------- | ----------- |
| **[Development Setup](dev-guides/DEVELOPMENT_SETUP.md)**                    | Complete environment setup | All Developers | ✅ Complete |
| [Environment Variables](dev-guides/environment-variables-best-practices.md) | Configuration management   | Backend        | ✅ Complete |
| [Environment Migration](dev-guides/environment-migration-checklist.md)      | Migration guide            | DevOps         | ✅ Complete |

### 🧪 Testing Documentation

| Document                                                    | Purpose                 | Status      |
| ----------------------------------------------------------- | ----------------------- | ----------- |
| **[Testing Strategy](testing/README.md)**                   | Master testing guide    | ✅ Complete |
| [Unit Testing](testing/unit-testing-guide.md)               | Unit test patterns      | ✅ Complete |
| [Integration Testing](testing/integration-testing-guide.md) | Integration patterns    | ✅ Complete |
| [Jest Best Practices](testing/jest-best-practices.md)       | Jest-specific practices | ✅ Complete |
| [Troubleshooting](testing/troubleshooting-guide.md)         | Debug guide             | ✅ Complete |

### 🔌 API Documentation

| Service                | Port | Documentation                         | Status      |
| ---------------------- | ---- | ------------------------------------- | ----------- |
| **API Gateway**        | 8090 | [Gateway API](api/)                   | ✅ Complete |
| **User Service**       | 8091 | [User API](api/)                      | ✅ Complete |
| **Template Service**   | 8093 | [Template API](api/)                  | ✅ Complete |
| **AI Agent Service**   | 8092 | [AI Agent API](api/)                  | ✅ Complete |
| **Generation Service** | 8094 | [Generation API](api/)                | ✅ Complete |
| **Analytics Service**  | 8095 | [Analytics API](api/analytics-api.md) | ✅ Complete |

### ✨ Best Practices

| Technology       | Document                                                                        | Coverage               |
| ---------------- | ------------------------------------------------------------------------------- | ---------------------- |
| **TypeScript**   | [typescript-best-practices.md](best-practices/typescript-best-practices.md)     | Complete 5.8 guide     |
| **NestJS**       | [nestjs-best-practices.md](best-practices/nestjs-best-practices.md)             | Backend patterns       |
| **Next.js**      | [nextjs-best-practices.md](best-practices/nextjs-best-practices.md)             | Frontend patterns      |
| **PostgreSQL**   | [postgresql-best-practices.md](best-practices/postgresql-best-practices.md)     | Database optimization  |
| **Kafka**        | [kafka-best-practices.md](best-practices/kafka-best-practices.md)               | Message queue patterns |
| **Tailwind CSS** | [tailwind-css-best-practices.md](best-practices/tailwind-css-best-practices.md) | Styling standards      |
| **Shadcn/UI**    | [shadcn-ui-best-practices.md](best-practices/shadcn-ui-best-practices.md)       | UI components          |
| **Zustand**      | [zustand-best-practices.md](best-practices/zustand-best-practices.md)           | State management       |

### 🎯 Features

| Feature             | Documents                                                         | Status               |
| ------------------- | ----------------------------------------------------------------- | -------------------- |
| **Metrics System**  | [metrics-system-overview.md](features/metrics-system-overview.md) | ✅ Complete          |
| **AI Agent System** | [ag-ui-guide/](ag-ui-guide/)                                      | ✅ Complete (8 docs) |

### 🌍 Internationalization

| Document                                            | Purpose           | Status      |
| --------------------------------------------------- | ----------------- | ----------- |
| [i18n Configuration](i18n/CONFIG.md)                | Setup guide       | ✅ Complete |
| [i18n Implementation](i18n/IMPLEMENTATION_GUIDE.md) | Development guide | ✅ Complete |

## 📝 Essential Commands

### Development

```bash
npm run dev                    # Start all services
npm run dev:web               # Frontend only (http://localhost:3010)
npm run dev:backend           # Backend services only
```

### Code Quality

```bash
npm run lint && npm run format && npm run type-check
```

### Testing

```bash
npm run test                  # All tests
npm run affected:test         # Only affected projects
```

### Nx Commands

```bash
nx show projects              # List all projects
nx dep-graph                  # Visualize dependencies
nx affected:build             # Build only affected projects
```

## 🆘 Getting Help

### Common Issues

- **Environment Setup**:
  [Development Setup Guide](dev-guides/DEVELOPMENT_SETUP.md)
- **TypeScript Errors**:
  [TypeScript Best Practices](best-practices/typescript-best-practices.md)
- **Testing Issues**:
  [Testing Troubleshooting](testing/troubleshooting-guide.md)
- **Docker Problems**: [Port Configuration](technical/PORT_CONFIGURATION.md)

### Quick Links

- **Project Config**: [CLAUDE.md](../CLAUDE.md) - Development rules and context
- **Architecture**: [technical/ARCHITECTURE.md](technical/ARCHITECTURE.md)
- **Environment Setup**:
  [dev-guides/DEVELOPMENT_SETUP.md](dev-guides/DEVELOPMENT_SETUP.md)
- **Testing**: [testing/README.md](testing/README.md)
- **Metrics System**:
  [features/metrics-system-overview.md](features/metrics-system-overview.md)

## 📋 Documentation Standards

- **Single Source of Truth**: Each topic has one authoritative document
- **Cross-References**: Related documents link to each other
- **Status Tracking**: All documents indicate completion status
- **Link Conventions**: Use relative paths with descriptive text

---

**Documentation Count**: 43 markdown documents | 85% professional quality  
**Last Updated**: 2025-07-19 | **Maintained By**: Development Team
