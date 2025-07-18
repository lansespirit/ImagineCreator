# ImagineCreator - AI-Powered Image Creation Platform

[![Nx](https://img.shields.io/badge/Nx-17.1.0-blue.svg)](https://nx.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15.4-black.svg)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11.1.3-red.svg)](https://nestjs.com/)

## Project Overview
ImagineCreator is an AI-powered intelligent image creation service platform built with **Nx monorepo** architecture. Through the collaboration of multiple specialized AI Agents, it provides users with a one-stop solution for image creation from requirement analysis to final delivery.

## Technology Stack
- **Monorepo**: Nx 21.2.4 (intelligent caching, incremental builds, dependency graph analysis)
- **Frontend**: Next.js 15.4, React 19, TypeScript 5.8, TailwindCSS 4.1
- **Backend**: Node.js 22 LTS, NestJS 11, TypeScript 5.8
- **Database**: PostgreSQL 17 + pgvector 0.8, Redis 8
- **Message Queue**: Apache Kafka 4.0 (KRaft mode)
- **Deployment**: Docker, Kubernetes
- **Monitoring**: Prometheus, Grafana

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

## Nx Monorepo Advantages

- **🚀 Smart Caching**: Avoid redundant builds, improve development efficiency
- **📊 Dependency Graph Analysis**: Visualize project dependencies
- **🎯 Affected Analysis**: Only build and test projects affected by changes
- **⚡ Parallel Execution**: Run multiple tasks simultaneously
- **🔧 Unified Toolchain**: Consistent build, test, and linting configuration
- **📦 Code Generation**: Create new projects using standardized templates

## Project Dependencies

| Project Type | Allowed Dependencies |
|-------------|---------------------|
| `apps/web` | `@imagine-creator/shared`, `@imagine-creator/ui` |
| `apps/admin` | `@imagine-creator/shared`, `@imagine-creator/ui` |
| `services/*` | `@imagine-creator/shared`, `@imagine-creator/database`, `@imagine-creator/server-shared`, `@imagine-creator/config` |
| `packages/shared` | No external dependencies |
| `packages/database` | `@imagine-creator/shared`, `@imagine-creator/config` |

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