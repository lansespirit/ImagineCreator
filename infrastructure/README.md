# Infrastructure Documentation

## Docker Infrastructure

This directory contains Docker configurations for the ImagineCreator monolithic application.

### Services Overview

#### Development Environment (`docker-compose.dev.yml`)
- **PostgreSQL 17** with pgvector extension - Core database
- **Redis 8** - Session storage and caching  
- **MinIO** - Object storage for generated images

#### Production Environment (`docker-compose.prod.yml`)
- **PostgreSQL 17** with production optimizations
- **Redis 8** with authentication and memory limits
- **MinIO** with backup configuration
- **Backend Application** - Dockerized NestJS monolith

### Architecture Changes

**Migration from Microservices to Monolith (2025-08-07):**
- ✅ **Removed**: Kafka message broker (no longer needed)
- ✅ **Removed**: Kafka UI (development tool)
- ✅ **Removed**: Inter-service networking configurations
- ✅ **Simplified**: Three core infrastructure services only
- ✅ **Added**: Production-ready configurations

### Quick Commands

```bash
# Development
npm run dev:services          # Start infrastructure services
npm run stop:services         # Stop infrastructure services

# Production
npm run docker:build          # Build application image
npm run docker:prod           # Start production environment
npm run docker:prod:stop      # Stop production environment
```

### Service Ports

**Development:**
- PostgreSQL: 5442 (host) → 5432 (container)
- Redis: 6389 (host) → 6379 (container)  
- MinIO: 9010 (API), 9011 (Console)

**Production:**
- PostgreSQL: 5432 (standard port)
- Redis: 6379 (standard port)
- MinIO: 9000 (API), 9001 (Console)
- Backend: 8090

### Environment Configuration

Copy `.env.prod.template` to `.env.prod` and configure:
- Database credentials
- Redis authentication
- MinIO access keys
- JWT secrets
- External API keys

### Database Initialization

The `init-db.sql` script automatically:
- Enables pgvector extension for AI embeddings
- Creates core tables with proper indexing
- Sets up vector indexes for similarity search
- Inserts default categories and admin user

### Performance Optimizations

**Production configurations include:**
- Database connection pooling
- Redis memory management with LRU eviction
- MinIO storage optimization
- Application health checks
- Proper restart policies

### Monitoring

Health checks are configured for all services:
- PostgreSQL: `pg_isready` command
- Redis: `ping` command
- MinIO: `/minio/health/live` endpoint
- Backend: `/api/health` endpoint

### Security Notes

- All services use authentication in production
- Passwords are environment variable driven
- No hardcoded secrets in configuration files
- Network isolation through Docker compose