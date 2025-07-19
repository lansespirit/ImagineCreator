# ImagineCreator - AI-Powered Image Creation Platform

[![Nx](https://img.shields.io/badge/Nx-17.1.0-blue.svg)](https://nx.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15.4-black.svg)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11.1.3-red.svg)](https://nestjs.com/)

## Project Overview

ImagineCreator is an AI-powered intelligent image creation service platform
built with **Nx monorepo** architecture. Through the collaboration of multiple
specialized AI Agents, it provides users with a one-stop solution for image
creation from requirement analysis to final delivery.

### Key Features

- **🤖 AI-Powered Image Generation**: Advanced AI agents for intelligent image
  creation
- **📊 Real-Time Analytics**: Comprehensive metrics tracking and performance
  monitoring
- **🔄 Live Updates**: Real-time dashboard updates via WebSocket connections
- **📈 Data Export**: Multi-format export capabilities (JSON, CSV, Excel)
- **🎨 Template Management**: Pre-built templates for rapid image creation
- **👥 User Management**: Complete authentication and authorization system

## Technology Stack

- **Monorepo**: Nx 21.2.4 (intelligent caching, incremental builds, dependency
  graph analysis)
- **Frontend**: Next.js 15.4, React 19, TypeScript 5.8, TailwindCSS 4.1
- **UI Components**: Recharts 2.14, Lucide Icons, Radix UI primitives
- **Real-time**: Socket.IO 4.8 (WebSocket communication)
- **Backend**: Node.js 22 LTS, NestJS 11, TypeScript 5.8
- **Database**: PostgreSQL 17 + pgvector 0.8, Redis 8
- **Data Export**: XLSX.js, CSV generation, JSON serialization
- **Message Queue**: Apache Kafka 4.0 (KRaft mode)
- **Deployment**: Docker, Kubernetes
- **Monitoring**: Prometheus, Grafana, Custom metrics dashboard

## Project Structure

```
ImagineCreator/
├── apps/                       # Application layer
│   ├── web/                    # Next.js 15.4 frontend app
│   ├── admin/                  # Admin dashboard
│   └── ui/                     # UI component library
├── services/                   # Microservices layer
│   ├── api-gateway/           # API Gateway (8090)
│   ├── user-service/          # User management (8091)
│   ├── ai-agent-service/      # AI Agent orchestration (8092)
│   ├── template-service/      # Template management (8093)
│   └── generation-service/    # Image generation (8094)
├── packages/                  # Shared packages
│   ├── shared/                # Frontend & backend shared code
│   ├── database/              # Database related
│   ├── server-shared/         # Server-side shared code
│   └── config/                # Configuration management
├── infrastructure/            # Infrastructure
│   ├── docker/               # Docker configuration
│   ├── k8s/                  # Kubernetes configuration
│   └── monitoring/           # Monitoring configuration
├── tools/                    # Build tools
├── docs/                     # Project documentation
├── nx.json                   # Nx workspace configuration
└── Makefile                  # Convenience commands
```

## Quick Start

### Prerequisites

- Node.js 22+ (LTS)
- Docker & Docker Compose
- Git

### Development Environment Setup

1. **Clone the project**

```bash
git clone <repository-url>
cd imagine-creator
```

2. **Install dependencies**

```bash
# Install all dependencies
npm install

# Or use convenience command
make install
```

3. **Start development environment**

```bash
# Method 1: Using npm scripts
npm run dev:services    # Start infrastructure services
npm run dev             # Start application services

# Method 2: Using Makefile (recommended)
make setup              # Initialize complete development environment
make dev                # Start development server

# Method 3: Step-by-step startup
npm run dev:services    # Docker infrastructure
npm run dev:backend     # Backend microservices
npm run dev:web         # Frontend application
```

4. **Access applications**

- Frontend app: http://localhost:3010
- API Gateway: http://localhost:8090
- User Service: http://localhost:8091
- Template Service: http://localhost:8093
- MinIO Console: http://localhost:9011

### Environment Variables Configuration

Copy environment variable template:

```bash
cp .env.example .env
```

Modify environment variable configuration as needed.

## Development Guide

### Nx Monorepo Commands

```bash
# Development commands
npm run dev                 # Start core services
npm run dev:web             # Start frontend only
npm run dev:backend         # Start backend services only

# Build commands
npm run build               # Build all projects
npm run build:web           # Build frontend
npm run build:services      # Build microservices
npm run affected:build      # Build only affected projects

# Test commands
npm run test                # Run all tests
npm run test:web            # Frontend tests
npm run test:services       # Backend tests
npm run affected:test       # Test only affected projects

# Code quality
npm run lint                # Code linting
npm run format              # Code formatting
npm run type-check          # Type checking

# Nx specific commands
npm run graph               # Show project dependency graph
nx show projects            # Show all projects
nx affected:dep-graph       # Show affected projects
```

### Makefile Shortcuts

```bash
make dev                    # Start development environment
make build                  # Build all projects
make test                   # Run all tests
make lint                   # Code linting
make format                 # Code formatting
make clean                  # Clean build artifacts
make setup                  # Initialize development environment
make status                 # Show project status
make help                   # Show all available commands
```

### Code Standards

- Use TypeScript for type-safe development
- Follow ESLint and Prettier standards
- All tests must pass before committing
- Use Nx generators to create new projects

### Testing Strategy

```bash
# Test by layer
npm run test:packages       # Test shared packages
npm run test:services       # Test microservices
npm run test:web            # Test frontend app

# Test by affected scope
npm run affected:test       # Smart testing

# Test by project tags
nx run-many --target=test --projects=tag:lib      # Test all libraries
nx run-many --target=test --projects=tag:service  # Test all services
```

### Deployment

```bash
# Build production images
npm run build

# Docker build
npm run docker:build

# Deploy to environment
npm run deploy
```

## Metrics System

### Overview

ImagineCreator features a comprehensive metrics tracking and analytics system
that provides real-time insights into user behavior, system performance, and
application usage patterns.

### Metric Types

- **📊 Usage Metrics**: Track user interactions, feature usage, and content
  generation
- **⚡ Performance Metrics**: Monitor API response times, database query
  performance, and system latency
- **👥 User Activity Metrics**: Analyze user sessions, page views, and
  engagement patterns
- **🔧 System Metrics**: Monitor CPU usage, memory consumption, and
  infrastructure health

### Key Capabilities

- **Real-time Dashboard**: Live metrics visualization with WebSocket-powered
  updates
- **Data Export**: Export metrics in multiple formats (JSON, CSV, Excel)
- **Custom Aggregations**: Flexible time-based aggregations (hourly, daily,
  weekly, monthly, yearly)
- **Advanced Filtering**: Filter metrics by user, type, category, date range,
  and custom criteria
- **Event-Driven Architecture**: Automatic metric collection with event emission
  for real-time updates

### API Endpoints

```
POST /api/v1/metrics/usage           # Record usage metrics
POST /api/v1/metrics/performance     # Record performance metrics
POST /api/v1/metrics/activity        # Record user activity metrics
POST /api/v1/metrics/system          # Record system metrics
GET  /api/v1/metrics/query           # Query metrics with filters
GET  /api/v1/metrics/aggregated      # Get aggregated metrics
GET  /api/v1/metrics/summary/:userId # Get user metrics summary
GET  /api/v1/metrics/export          # Export metrics data
```

### WebSocket Integration

- **Real-time Updates**: Live metric updates via Socket.IO connections
- **Dashboard Streaming**: Automatic dashboard refresh with new data
- **Event Notifications**: Real-time alerts for system thresholds and anomalies

### Data Retention

- **Configurable Retention**: Automated cleanup of old metrics data
- **Performance Optimization**: Efficient PostgreSQL indexing for fast queries
- **Scalable Storage**: Designed to handle high-volume metric ingestion

## Nx Monorepo Advantages

- **🚀 Smart Caching**: Avoid redundant builds, improve development efficiency
- **📊 Dependency Graph Analysis**: Visualize project dependencies
- **🎯 Affected Analysis**: Only build and test projects affected by changes
- **⚡ Parallel Execution**: Run multiple tasks simultaneously
- **🔧 Unified Toolchain**: Consistent build, test, and linting configuration
- **📦 Code Generation**: Create new projects using standardized templates

## Project Dependencies

| Project Type        | Allowed Dependencies                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `apps/web`          | `@imagine-creator/shared`, `@imagine-creator/ui`                                                                    |
| `apps/admin`        | `@imagine-creator/shared`, `@imagine-creator/ui`                                                                    |
| `services/*`        | `@imagine-creator/shared`, `@imagine-creator/database`, `@imagine-creator/server-shared`, `@imagine-creator/config` |
| `packages/shared`   | No external dependencies                                                                                            |
| `packages/database` | `@imagine-creator/shared`, `@imagine-creator/config`                                                                |

## Common Debugging Commands

```bash
# View project information
nx show projects

# View project dependency graph
npm run graph

# View affected projects
nx affected:dep-graph

# Reset cache
nx reset

# View build details
nx run-many --target=build --verbose
```

## 🔧 Troubleshooting Guide

### Common Nx Executor Configuration Errors

**❌ Error**: `Unable to resolve @nx/nest:serve` or `@nx/nest:build`

```bash
# Problem: @nx/nest only provides generators, not executors
# Solution: Use @nx/js executors for NestJS services

# Check what @nx/nest actually provides
nx list @nx/nest  # Only shows generators

# Correct configuration in project.json
{
  "build": { "executor": "@nx/js:tsc" },
  "serve": { "executor": "@nx/js:node" }
}
```

**❌ Error**: `Unable to resolve @nx/next:serve`

```bash
# Problem: Incorrect executor name
# Solution: Use @nx/next:server

# Check available Next.js executors
nx list @nx/next

# Correct configuration
{
  "serve": { "executor": "@nx/next:server" }
}
```

**❌ Error**: `Cannot find executor 'serve' in executors.json`

```bash
# Problem: Executor doesn't exist in the specified package
# Solution: Verify executor availability and use correct package

# Debugging steps:
1. nx list @nx/<package>  # Check what's available
2. Update project.json with correct executor
3. Test: nx serve <project-name>
```

### Development Environment Issues

**❌ Error**: `ENOENT: no such file or directory, open 'tsconfig.app.json'`

```bash
# Problem: Missing or incorrect TypeScript configuration file
# Solution: Use existing tsconfig.json files

# Check what files exist
ls services/*/tsconfig*

# Update project.json to use correct file:
{
  "options": {
    "tsConfig": "services/user-service/tsconfig.json"  # Not tsconfig.app.json
  }
}
```

**❌ Error**: `Command failed: npm run dev`

```bash
# Problem: Dependency or configuration issues
# Solution: Step-by-step recovery

# 1. Clean install
rm -rf node_modules package-lock.json
npm install

# 2. Reset Nx cache
nx reset

# 3. Validate configuration
npm run type-check
npm run lint

# 4. Test individual projects
nx serve web
nx serve user-service
```

**❌ Error**: Services fail to start with port conflicts

```bash
# Problem: Port already in use
# Solution: Check port availability and configuration

# Check if ports are in use
lsof -i :3010  # Web app
lsof -i :8090  # API Gateway
lsof -i :8091  # User Service

# Kill processes if needed
kill $(lsof -t -i:3010)

# Verify port configuration in project.json
# ImagineCreator uses +10 offset: 8090, 8091, 8092, etc.
```

### Quick Recovery Procedures

**🚨 When `npm run dev` fails:**

```bash
# Emergency checklist:
1. nx reset                     # Clear cache
2. npm run type-check          # Verify TypeScript
3. nx list @nx/js @nx/next     # Verify executors exist
4. npm run lint               # Check code quality
5. nx dep-graph               # Verify dependencies
6. npm run dev                # Retry
```

**🔍 Nx Configuration Validation:**

```bash
# Validate all project configurations
nx format:check               # Check formatting
nx affected:lint              # Lint affected projects
nx affected:test              # Test affected projects
nx affected:build             # Build affected projects
```

**📋 Pre-Commit Validation Checklist:**

- [ ] `npm run type-check` passes
- [ ] `npm run lint` passes
- [ ] `npm run test` passes
- [ ] `npm run build` succeeds
- [ ] `npm run dev` starts without errors
- [ ] All project.json files use correct executors

### Common Configuration Mistakes

**❌ DON'T**: Use non-existent executors

```json
{
  "executor": "@nx/nest:serve", // ❌ Doesn't exist
  "executor": "@nx/nest:build", // ❌ Doesn't exist
  "executor": "@nx/next:serve" // ❌ Should be @nx/next:server
}
```

**✅ DO**: Use correct executor mappings

```json
{
  "build": { "executor": "@nx/js:tsc" }, // ✅ For NestJS/TS
  "serve": { "executor": "@nx/js:node" }, // ✅ For NestJS/TS
  "serve": { "executor": "@nx/next:server" } // ✅ For Next.js
}
```

### Getting Help

If you encounter persistent issues:

1. **Check Nx documentation**: [nx.dev](https://nx.dev)
2. **Verify package versions**: Ensure compatible Nx plugin versions
3. **Consult CLAUDE.md**: Project-specific Nx standards and patterns
4. **Create issue**: Document the error and steps to reproduce

## Contributing Guidelines

1. Fork the project
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Create Pull Request

## License

MIT License

## Contact

- Project Homepage: [GitHub Repository]
- Issue Reporting: [GitHub Issues]
- Technical Documentation: [docs/](./docs/INDEX.md)

## Changelog

- **2024-07-17**: Migrated to Nx monorepo architecture
- **2024-07-15**: Initial project setup
