# ImagineCreator Documentation
*Streamlined Master Documentation Index*

## 🚀 Quick Start

**New Developer? Start here:**
1. **[Setup Guide](quick-start/README.md)** - 5-minute setup
2. **[System Architecture](architecture/system-overview.md)** - Understand the platform  
3. **[Development Guide](development/setup.md)** - Complete environment configuration
4. **[Testing Guide](testing/README.md)** - Quality practices

## 📊 Project Status (2025-07-20)

- **Status**: Production-ready infrastructure with 11 configured projects
- **Tests**: 324 tests passing (100% core functionality)
- **Architecture**: Nx monorepo with microservices pattern
- **Documentation**: Streamlined with optimized navigation

## 🏗️ Core Documentation

### Architecture & System Design
| Document | Purpose | Audience |
|----------|---------|----------|
| **[System Architecture](architecture/system-overview.md)** | Complete technical reference | All Developers |
| [Technology Stack](architecture/tech-stack.md) | Tech decisions & compatibility | Technical Leads |
| [Port Configuration](architecture/ports.md) | Service ports & security | DevOps Engineers |

### Development Workflow  
| Document | Purpose | Audience |
|----------|---------|----------|
| **[Development Setup](development/setup.md)** | Environment configuration | All Developers |
| [Environment Variables](development/environment-variables-best-practices.md) | Config management | Backend Developers |

### API Documentation
| Service | Port | Documentation |
|---------|------|---------------|
| API Gateway | 8090 | [Gateway API](api-reference/api-gateway.md) |
| User Service | 8091 | [User API](api-reference/user-service.md) |
| AI Agent Service | 8092 | [AI Agent API](api-reference/ai-agent-service.md) |
| Template Service | 8093 | [Template API](api-reference/template-service.md) |
| Generation Service | 8094 | [Generation API](api-reference/generation-service.md) |
| Analytics Service | 8095 | [Analytics API](api-reference/analytics.md) |

### Technology Best Practices
| Technology | Guide | Coverage |
|------------|-------|----------|
| **TypeScript** | [typescript.md](best-practices/typescript.md) | Strict mode compliance |
| **NestJS** | [nestjs.md](best-practices/nestjs.md) | Backend patterns |
| **Next.js** | [nextjs.md](best-practices/nextjs.md) | Frontend development |
| **Testing** | [Testing Guide](testing/README.md) | Comprehensive testing |

### Specialized Features
- **[AI Agent System](specialized/ag-ui-guide/README.md)** - Complete AI integration guide
- **[Analytics System](features/analytics/README.md)** - Metrics and monitoring

## 🔧 Essential Commands

### Development
```bash
npm run dev                     # Start all services
npm run dev:web                 # Web app only (localhost:3010)
npm run dev:backend             # Backend services only
```

### Quality Assurance
```bash
npm run lint && npm run format && npm run type-check
npm run test                    # All tests
```

## 📋 Documentation Standards

### Organization Principles
- **Single source of truth**: Each topic has one authoritative document
- **Logical grouping**: Related documents in same directory
- **Clear navigation**: Consistent cross-references with relative paths
- **Concise content**: No redundancy, focus on actionable information

### File Naming Convention
- **Lowercase with hyphens**: `system-architecture.md`
- **Descriptive names**: `environment-variables-best-practices.md`
- **Consistent suffixes**: `*-guide.md`, `*-reference.md`, `*-api.md`
- **README.md only for directory overviews**

### Cross-Reference Standards
- **Relative paths**: `../architecture/system-overview.md`
- **Descriptive link text**: `[System Architecture](../architecture/system-overview.md)`
- **Working links only**: All references validated

## 🆘 Quick Help

### Common Issues
- **Environment Setup**: See [Development Setup](development/setup.md)
- **TypeScript Errors**: See [TypeScript Guide](best-practices/typescript.md)
- **Testing Problems**: See [Testing Troubleshooting](testing/troubleshooting.md)
- **Build Issues**: See [System Architecture](architecture/system-overview.md)

### Navigation Shortcuts
- **📁 Project Rules**: [CLAUDE.md](../CLAUDE.md) - AI assistance context
- **⚡ Quick Start**: [Setup Guide](quick-start/README.md) - Get coding fast
- **🏗️ Architecture**: [System Overview](architecture/system-overview.md) - Technical design
- **🧪 Quality**: [Testing Guide](testing/README.md) - Code quality practices

---

**Documentation Quality**: Streamlined organization | No redundancy  
**Last Updated**: 2025-07-20 | **Maintained By**: Development Team

*This serves as the single source of truth for ImagineCreator platform documentation.*