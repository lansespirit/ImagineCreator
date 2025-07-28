# Development Setup Guide

_Complete Environment Configuration_

## Overview

This comprehensive guide provides all environment setup requirements for
ImagineCreator development. Follow this guide for a complete, production-ready
development environment.

**Quick Start**: If you just want to get running immediately, see
[01-quick-start/README.md](../01-quick-start/README.md).

## Prerequisites

### System Requirements

- **Operating System**: macOS, Linux, or Windows 10/11 with WSL2
- **Memory**: Minimum 16GB RAM (32GB recommended for full stack development)
- **Storage**: 20GB free space minimum
- **Node.js**: Version 22.17.0 or higher (LTS recommended)
- **npm**: Version 11.4.2 or higher
- **Docker**: Version 20.x or higher with Docker Compose
- **Git**: Version 2.30 or higher

### Required Tools

```bash
# Verify installed versions
node --version        # Should be 22.17.0+
npm --version         # Should be 11.4.2+
docker --version      # Should be 20.x+
git --version         # Should be 2.30+
```

## Quick Start (5 Minutes) | 快速开始（5分钟）

### 1. Clone and Install | 克隆和安装

```bash
# Clone the repository
git clone https://github.com/your-org/ImagineCreator.git
cd ImagineCreator

# Install all dependencies
npm install

# Install global dependencies
npm install -g @nx/cli typescript
```

### 2. Environment Configuration | 环境配置

```bash
# Copy environment template
cp .env.example .env.local

# Edit with your local settings
nano .env.local
```

**Essential Environment Variables | 关键环境变量**:

```bash
# Required for development
NODE_ENV=development
LOG_LEVEL=debug

# Database Configuration (matches docker-compose)
DB_HOST=localhost
DB_PORT=5442
DB_USERNAME=imagine_user
DB_PASSWORD=secure_password
DB_NAME=imagine_db

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6389
REDIS_PASSWORD=secure_redis_password

# JWT Configuration (development only - use stronger keys in production)
JWT_SECRET=dev-jwt-secret-min-32-chars-long
JWT_REFRESH_SECRET=dev-refresh-secret-min-32-chars

# Service Ports (with +10 offset)
API_GATEWAY_PORT=8090
USER_SERVICE_PORT=8091
AI_AGENT_SERVICE_PORT=8092
TEMPLATE_SERVICE_PORT=8093
GENERATION_SERVICE_PORT=8094
ANALYTICS_SERVICE_PORT=8095
```

### 3. Start Infrastructure Services | 启动基础设施服务

```bash
# Start PostgreSQL, Redis, Kafka, MinIO
npm run dev:services

# Wait for services to be ready (about 30 seconds)
npm run health:check
```

### 4. Initialize Database | 初始化数据库

```bash
# Run database migrations
npm run db:migrate

# Seed with development data
npm run db:seed

# Verify database connection
npm run db:verify
```

### 5. Start Development Server | 启动开发服务器

```bash
# Start all services (frontend + backend)
npm run dev

# Alternative: Start components separately
npm run dev:backend     # All backend services
npm run dev:web         # Frontend only
```

### 6. Verify Installation | 验证安装

Open these URLs to verify everything is working:

- **Frontend**: http://localhost:3010
- **API Gateway**: http://localhost:8090/health
- **API Documentation**: http://localhost:8090/api-docs

## Detailed Setup Instructions

### Database Setup

#### PostgreSQL Configuration

The development environment uses PostgreSQL 17 with pgvector extension:

```bash
# Check database status
docker logs imagine-creator-postgres

# Connect to database (for debugging)
npm run db:connect

# Reset database (if needed)
npm run db:reset
```

#### Database Commands Reference

```bash
# Migration commands
npm run db:migrate              # Run pending migrations
npm run db:migrate:rollback     # Rollback last migration
npm run db:migrate:status       # Check migration status

# Seeding commands
npm run db:seed                 # Seed development data
npm run db:seed:prod           # Seed production-safe data
npm run db:clean               # Clean all data

# Utility commands
npm run db:backup              # Backup current database
npm run db:restore             # Restore from backup
npm run db:schema              # Generate schema documentation
```

### Redis Configuration

Redis is used for caching, sessions, and rate limiting:

```bash
# Check Redis connection
npm run redis:ping

# Monitor Redis (development)
npm run redis:monitor

# Clear Redis cache
npm run redis:flush
```

### Message Queue (Kafka)

Kafka handles asynchronous communication between services:

```bash
# Check Kafka cluster status
npm run kafka:status

# Create development topics
npm run kafka:setup

# Monitor messages (development)
npm run kafka:console
```

## IDE Configuration

### VS Code Setup

Recommended VS Code extensions for ImagineCreator development:

```json
{
  "recommendations": [
    "ms-vscode.vscode-typescript-next",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-json",
    "esbenp.prettier-vscode",
    "dbaeumer.vscode-eslint",
    "ms-vscode.vscode-docker",
    "ms-kubernetes-tools.vscode-kubernetes-tools"
  ]
}
```

### VS Code Settings

Create `.vscode/settings.json`:

```json
{
  "typescript.preferences.importModuleSpecifier": "relative",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "files.exclude": {
    "**/node_modules": true,
    "**/dist": true,
    "**/.nx": true
  }
}
```

### Debug Configuration

Create `.vscode/launch.json` for debugging:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug API Gateway",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/dist/services/api-gateway/main.js",
      "env": {
        "NODE_ENV": "development"
      },
      "console": "integratedTerminal"
    }
  ]
}
```

## Development Workflow

### Daily Development Commands

```bash
# Start your development day
npm run dev                     # Start all services
npm run test:watch             # Run tests in watch mode

# Code quality checks (run before committing)
npm run lint                   # ESLint check
npm run lint:fix              # Auto-fix linting issues
npm run format                # Prettier formatting
npm run type-check            # TypeScript validation

# Testing commands
npm run test                  # Run all tests
npm run test:unit            # Unit tests only
npm run test:integration     # Integration tests only
npm run test:e2e             # End-to-end tests
npm run test:coverage        # Generate coverage report
```

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Before committing (quality checks)
npm run pre-commit           # Lint, format, test

# Commit with conventional commits
git commit -m "feat: add user authentication feature"

# Push and create PR
git push origin feature/your-feature-name
```

### Nx Monorepo Commands

```bash
# Show project dependencies
npm run graph

# Build specific project
nx build user-service

# Test specific project
nx test api-gateway

# Run affected projects only
npm run affected:build        # Build changed projects
npm run affected:test         # Test changed projects
npm run affected:lint         # Lint changed projects

# Clean build artifacts
npm run clean
```

## Environment-Specific Configuration

### Development Environment

```bash
# Development-specific settings
NODE_ENV=development
LOG_LEVEL=debug
DEBUG=*
ENABLE_CORS=true
ENABLE_SWAGGER=true
```

### Testing Environment

```bash
# Testing configuration
NODE_ENV=testing
LOG_LEVEL=warn
DB_NAME=imagine_test_db
REDIS_DB=1
DISABLE_RATE_LIMITING=true
```

### Local Production Simulation

```bash
# Production-like settings
NODE_ENV=production
LOG_LEVEL=info
ENABLE_PERFORMANCE_MONITORING=true
ENABLE_SECURITY_HEADERS=true
```

## Troubleshooting

### Common Issues and Solutions

#### Port Conflicts

```bash
# Check what's using ports
lsof -i :8090  # Check API Gateway port
lsof -i :3010  # Check frontend port

# Kill processes if needed
kill -9 $(lsof -t -i:8090)
```

#### Database Connection Issues

```bash
# Check database status
docker ps | grep postgres
docker logs imagine-creator-postgres

# Reset database connection
npm run db:reconnect

# Recreate database
npm run db:reset && npm run db:migrate && npm run db:seed
```

#### Docker Issues

```bash
# Stop all containers
docker-compose down

# Remove volumes and restart fresh
docker-compose down -v
docker-compose up -d

# Check container logs
docker-compose logs api-gateway
docker-compose logs postgres
```

#### Node.js/NPM Issues

```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Nx cache
npx nx reset
```

#### TypeScript Issues

```bash
# Clean TypeScript build cache
npm run clean

# Check TypeScript configuration
npx tsc --showConfig

# Restart TypeScript language server (VS Code)
Cmd/Ctrl + Shift + P > "TypeScript: Restart TS Server"
```

### Performance Issues

```bash
# Check system resources
npm run system:check

# Monitor development server performance
npm run dev:monitor

# Profile memory usage
npm run dev:profile
```

### Testing Issues

```bash
# Clear test cache
npm run test:clear-cache

# Run tests with debugging
npm run test:debug

# Update test snapshots
npm run test:update-snapshots
```

## Advanced Configuration | 高级配置

### 指标系统开发配置 | Metrics System Development

#### Metrics System Overview | 指标系统概述

新实现的指标系统提供全面的分析和监控功能：

- **使用指标** | Usage Metrics: 跟踪用户交互和功能使用情况
- **性能指标** | Performance Metrics: 监控API响应时间和系统性能
- **用户活动指标** | User Activity Metrics: 分析用户行为和会话数据
- **系统指标** | System Metrics: 监控CPU、内存等系统级指标

#### Metrics Dependencies | 指标系统依赖

```bash
# Install metrics system dependencies | 安装指标系统依赖
cd services/user-service
npm install @nestjs/event-emitter@^3.0.1 socket.io@^4.8.1 xlsx@^0.18.5 --save
npm install @types/socket.io@^3.0.1 @types/xlsx@^0.0.35 --save-dev
```

#### Metrics API Testing | 指标API测试

```bash
# Test usage metrics | 测试使用指标
curl -X POST http://localhost:8091/api/metrics/usage \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"category": "image_generation", "action": "generate_image", "value": 1}'

# Test metrics query | 测试指标查询
curl "http://localhost:8091/api/metrics/query?startDate=2024-01-01T00:00:00Z&endDate=2024-12-31T23:59:59Z&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Custom Environment Variables

Create `.env.local` for personal overrides:

```bash
# Personal development preferences
PREFERRED_EDITOR=code
ENABLE_DEBUG_TOOLS=true
CUSTOM_API_TIMEOUT=30000

# Service-specific overrides
USER_SERVICE_LOG_LEVEL=debug
GENERATION_SERVICE_GPU_ENABLED=false
```

### Development Aliases

Add to your shell profile (`.bashrc`, `.zshrc`):

```bash
# ImagineCreator development shortcuts
alias ic-dev='cd ~/projects/ImagineCreator && npm run dev'
alias ic-test='cd ~/projects/ImagineCreator && npm run test'
alias ic-build='cd ~/projects/ImagineCreator && npm run build'
alias ic-clean='cd ~/projects/ImagineCreator && npm run clean && docker-compose down -v'
```

### Docker Development

For Docker-based development (optional):

```bash
# Use development Docker environment
docker-compose -f docker-compose.dev.yml up

# Build development images
npm run docker:build:dev

# Run in development container
npm run docker:dev
```

## Next Steps

After completing setup:

1. **Explore the codebase**: Start with
   [Architecture Overview](../technical/ARCHITECTURE.md)
2. **Review coding standards**: See
   [Best Practices](../best-practices/README.md)
3. **Learn the API**: Explore [API Documentation](../api/README.md)
4. **Understand testing**: Read [Testing Strategy](./testing-strategy.md)
5. **Set up debugging**: Configure [Debugging Tools](./debugging-guide.md)

## Getting Help

### Documentation Resources

- **Quick questions**: Check [Terminology Guide](../TERMINOLOGY.md)
- **API issues**: See service-specific documentation in [/docs/api/](../api/)
- **Deployment**: See [Deployment Guides](../deployment/)
- **Troubleshooting**: Check
  [Testing Troubleshooting](../testing-troubleshooting-guide.md)

### Team Resources

- **Technical questions**: Check with team leads
- **Architecture decisions**: Review [CLAUDE.md](../../CLAUDE.md)
- **New features**: See
  [Development Plan](../business/DEVELOPMENT_PLAN_AND_PROGRESS.md)

---

**Setup Time**: ~15 minutes for full environment  
**Support**: Development Team  
**Last Updated**: 2025-07-19
