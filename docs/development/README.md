# Development Environment

Complete development setup and configuration guides for ImagineCreator.

## 🚀 Quick Start

### Prerequisites

- **Node.js**: ≥18.0.0 (22.17.0+ recommended LTS)
- **npm**: ≥8.0.0 (ships with Node.js)
- **Docker**: ≥20.10 (with Compose V2)
- **Git**: Latest stable version

### 5-Minute Setup

```bash
# 1. Clone and install
git clone <repository>
cd ImagineCreator
npm install

# 2. Start infrastructure
npm run dev:services

# 3. Start development
npm run dev
```

> **Complete Setup**: [Development Setup Guide](setup.md)

## 📋 Development Documentation

| Document                                                         | Purpose                                | Audience           | Status      |
| ---------------------------------------------------------------- | -------------------------------------- | ------------------ | ----------- |
| **[Development Setup](setup.md)**                                | **Complete environment configuration** | All Developers     | ✅ Complete |
| [Environment Variables](environment-variables-best-practices.md) | Type-safe configuration patterns       | Backend Developers | ✅ Complete |
| [Environment Migration](environment-migration-checklist.md)      | Migration procedures & checklists      | DevOps Engineers   | ✅ Complete |

## 🔧 Development Tools

### Required Global Tools

```bash
# Nx CLI for monorepo management
npm install -g @nx/cli

# TypeScript and Node.js development
npm install -g typescript ts-node
```

### Recommended VS Code Extensions

- **Nx Console** - Monorepo project management
- **TypeScript Importer** - Auto-import suggestions
- **ESLint** - Code linting and quality
- **Prettier** - Code formatting
- **Tailwind CSS IntelliSense** - CSS utility suggestions
- **Docker** - Container management
- **GitLens** - Git integration and history

## 🌐 Environment URLs

### Development Services

| Service           | URL                   | Purpose                  |
| ----------------- | --------------------- | ------------------------ |
| **Frontend**      | http://localhost:3010 | Main web application     |
| **Admin**         | http://localhost:3011 | Admin dashboard          |
| **API Gateway**   | http://localhost:8090 | API entry point          |
| **Kafka UI**      | http://localhost:8096 | Message queue management |
| **MinIO Console** | http://localhost:9011 | File storage admin       |
| **Prometheus**    | http://localhost:9100 | Metrics monitoring       |

### Service Health Checks

```bash
# Check all services
curl http://localhost:3010        # Frontend
curl http://localhost:8090/health # API Gateway
curl http://localhost:9100/metrics # Prometheus

# Database connectivity
pg_isready -h localhost -p 5442 -U imagine_user
redis-cli -h localhost -p 6389 ping
```

## ⚙️ Configuration Management

### Environment Variables

- **NEVER use direct `process.env` access** - causes TypeScript strict mode
  errors
- **MUST use type-safe configuration system** - see
  [Environment Variables Guide](environment-variables-best-practices.md)
- **NO hardcoded secrets or defaults** - services fail fast on missing required
  vars

### Configuration Files

```
.env.example                 # Template with all required variables
.env.local                   # Local development overrides
apps/web/.env.local         # Frontend-specific variables
services/*/.env.local       # Service-specific variables
```

### Essential Environment Variables

```bash
# Database connections
DATABASE_URL=postgresql://imagine_user:password@localhost:5442/imagine_db
REDIS_URL=redis://localhost:6389

# JWT configuration
JWT_SECRET=minimum-32-character-secret-key
JWT_REFRESH_SECRET=minimum-32-character-refresh-key

# External services
MINIO_ENDPOINT=localhost:9010
KAFKA_BROKERS=localhost:9102
```

## 🚀 Development Workflow

### Standard Development Process

```bash
# 1. Pull latest changes
git pull

# 2. Install dependencies (from root only)
npm install

# 3. Start infrastructure services
npm run dev:services

# 4. Start development servers
npm run dev

# 5. Before committing
npm run lint && npm run format && npm run type-check
```

### Nx Monorepo Commands

```bash
# Project management
nx show projects                # List all projects
nx dep-graph                    # Visualize dependencies
nx affected:build               # Build only affected projects
nx affected:test                # Test only affected projects
nx reset                        # Clear Nx cache

# Development commands
npm run dev:web                 # Frontend only
npm run dev:backend             # Backend services only
npm run dev:services            # Infrastructure only
```

### Testing & Quality

```bash
# Testing
npm run test                    # All tests
npm run test:cov                # With coverage
npm run affected:test           # Only affected tests

# Code quality
npm run lint                    # ESLint check
npm run format                  # Prettier formatting
npm run type-check              # TypeScript validation
```

## 🛠️ Troubleshooting

### Common Issues

#### Port Conflicts

```bash
# Check port usage
netstat -tlnp | grep -E "(3010|3011|5442|6389|8090)"

# Kill process on port
lsof -ti:3010 | xargs kill -9
```

#### Docker Issues

```bash
# Reset Docker environment
docker-compose down
docker system prune -f
npm run dev:services
```

#### TypeScript Errors

```bash
# Clear TypeScript cache
rm -rf node_modules/.cache
nx reset
npm run type-check
```

#### Build Problems

```bash
# Clear all caches and rebuild
npm run clean
npm install
npm run build
```

## 🔗 Related Documentation

### Setup & Configuration

- **[System Architecture](../architecture/system-overview.md)** - Understanding
  the system design
- **[Port Configuration](../architecture/ports.md)** - Service ports and
  connectivity
- **[Technology Stack](../architecture/tech-stack.md)** - Version compatibility
  matrix

### Development Standards

- **[Best Practices](../best-practices/README.md)** - Coding standards and
  guidelines
- **[TypeScript Guide](../best-practices/typescript.md)** - Strict mode
  compliance
- **[Testing Strategy](../testing/README.md)** - Testing best practices

### Operations

- **[Docker Setup](../operations/docker.md)** - Container configuration
- **[Security Guide](../security/README.md)** - Security implementation
- **[API Reference](../api/README.md)** - API development

---

**Maintained By**: Development Team  
**Last Updated**: 2025-07-20  
**Support**: Create an issue for development environment problems
