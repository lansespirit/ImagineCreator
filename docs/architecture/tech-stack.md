# Technology Stack Reference

## Core Technologies

### Frontend Stack

- **Framework**: Next.js 15.4
- **UI Library**: React 19
- **Language**: TypeScript 5.8.3 (strict mode enabled)
- **State Management**: Zustand
- **Styling**: Tailwind CSS + Shadcn/UI
- **Testing**: Jest 30.0.4 + React Testing Library

### Backend Stack

- **Framework**: NestJS 11.1.3
- **Language**: TypeScript 5.8.3 (strict mode enabled)
- **ORM**: TypeORM 0.3.25
- **Database**: PostgreSQL 17 with pgvector extension
- **Cache**: Redis 8
- **Message Queue**: Apache Kafka 7.8
- **Testing**: Jest 30.0.4 + Supertest

### Infrastructure

- **Runtime**: Node.js >=18.0.0 (22.17.0+ recommended)
- **Package Manager**: npm 11.4.2+
- **Monorepo**: Nx with intelligent caching
- **Containerization**: Docker + Docker Compose
- **File Storage**: MinIO (S3-compatible)
- **Monitoring**: Prometheus + Grafana

## Version Compatibility Matrix

| Component      | Required Version | Tested Version | Notes                  |
| -------------- | ---------------- | -------------- | ---------------------- |
| **Node.js**    | >=18.0.0         | 22.17.0        | LTS recommended        |
| **npm**        | >=8.0.0          | 11.4.2         | Ships with Node.js     |
| **TypeScript** | ^5.8.0           | 5.8.3          | Strict mode mandatory  |
| **Next.js**    | ^15.4.0          | 15.4.0         | App Router required    |
| **React**      | ^19.0.0          | 19.0.0         | Concurrent features    |
| **NestJS**     | ^11.1.0          | 11.1.3         | Latest stable          |
| **PostgreSQL** | ^17.0            | 17.2           | With pgvector          |
| **Redis**      | ^8.0             | 8.0            | For caching & sessions |
| **Docker**     | >=20.10          | 24.0+          | With Compose V2        |

## Port Configuration

> **Complete Reference**: [Port Configuration Guide](ports.md) - includes
> security, troubleshooting, and production setup

## Language & Framework Standards

### TypeScript Configuration

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### Code Quality Tools

- **Linting**: ESLint with TypeScript rules
- **Formatting**: Prettier with consistent configuration
- **Type Checking**: TypeScript compiler (tsc)
- **Testing**: Jest with coverage reporting
- **Git Hooks**: Husky for pre-commit checks

## Security Standards

### Authentication & Authorization

- **JWT**: Access tokens (15min) + Refresh tokens (7d)
- **Hashing**: bcrypt for passwords
- **Rate Limiting**: Redis-based throttling
- **CORS**: Configured per environment
- **Headers**: Security headers via Helmet.js

### Environment Variables

```bash
# Database
DATABASE_URL=postgresql://user:pass@localhost:5442/imagine_db
REDIS_URL=redis://localhost:6389

# JWT Configuration
JWT_SECRET=minimum-32-character-secret-key
JWT_REFRESH_SECRET=minimum-32-character-refresh-key

# External Services
MINIO_ENDPOINT=localhost:9010
KAFKA_BROKERS=localhost:9092
```

## Performance Targets

### Response Time Targets

- **API Gateway**: <100ms (95th percentile)
- **Database Queries**: <50ms (simple), <200ms (complex)
- **File Upload**: <2s (10MB), <10s (100MB)
- **Image Generation**: <30s (standard), <60s (high-quality)

### Scalability Targets

- **Concurrent Users**: 1,000+ (per service)
- **Requests/Second**: 500+ (API Gateway)
- **Database Connections**: 100+ (per service)
- **Queue Throughput**: 1,000+ messages/sec

## Development Environment

### Required Development Tools

```bash
# Global installations
npm install -g @nx/cli typescript ts-node

# VS Code Extensions (recommended)
- Nx Console
- TypeScript Importer
- ESLint
- Prettier
- Tailwind CSS IntelliSense
- Docker
- GitLens
```

### Recommended Hardware

- **CPU**: 8+ cores (M1/M2 Mac or equivalent)
- **RAM**: 16GB minimum, 32GB recommended
- **Storage**: 20GB+ free space (SSD recommended)
- **Network**: Stable internet for Docker images

## Migration & Upgrade Notes

### TypeScript 5.8.3 Features Used

- **Decorators**: Experimental support for NestJS
- **Import Attributes**: For JSON imports
- **Satisfies Operator**: For type-safe configurations
- **Template Literal Types**: For dynamic type generation

### Next.js 15.4 Features Used

- **App Router**: Full migration from Pages Router
- **Server Components**: Default rendering strategy
- **Turbopack**: Development bundler (optional)
- **React 19**: Concurrent features and Suspense

### NestJS 11.1.3 Features Used

- **Standalone Applications**: Simplified bootstrap
- **Enhanced Guards**: Improved authorization
- **WebSocket Gateway**: Real-time features
- **Event Emitter**: Async event handling

---

**Version**: 2025-07-19  
**Maintained By**: DevOps Team  
**Review Cycle**: Monthly with major releases

## Related Documentation

- **[Port Configuration](ports.md)** - Complete port allocation and security
  guide
- **[Development Setup](../development/setup.md)** - Environment configuration
- **[System Architecture](system-overview.md)** - System design overview
- **[Best Practices](../best-practices/)** - Technology-specific guides
