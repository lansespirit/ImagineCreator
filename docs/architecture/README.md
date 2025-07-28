# Architecture Documentation

System design, technology stack, and infrastructure documentation for
ImagineCreator.

## 📋 Quick Reference

| Document                                      | Purpose                                      | Status      |
| --------------------------------------------- | -------------------------------------------- | ----------- |
| **[System Overview](system-overview.md)**     | **Complete system architecture**             | ✅ Complete |
| [Technology Stack](tech-stack.md)             | Technology decisions & compatibility matrix  | ✅ Complete |
| [Port Configuration](ports.md)                | Service ports, security, and troubleshooting | ✅ Complete |
| [NestJS Config Audit](nestjs-config-audit.md) | Backend configuration standards              | ✅ Complete |

## 🏗️ System Architecture

### Core Components

- **Microservices Architecture**: 6 specialized services with clear boundaries
- **Nx Monorepo**: Unified development and build system
- **Event-Driven Communication**: Kafka-based inter-service messaging
- **API Gateway Pattern**: Centralized routing and security

### Key Design Principles

- **Single Responsibility**: Each service handles one domain
- **Fail-Fast Configuration**: Type-safe environment variables
- **Horizontal Scalability**: Stateless services with external state
- **Security by Design**: JWT auth, RBAC, and secure defaults

## 🔧 Technology Stack

### Frontend

- **Next.js 15.4** + React 19 + TypeScript 5.8.3 (strict mode)
- **Zustand** state management + **Tailwind CSS** + **Shadcn/UI**

### Backend

- **NestJS 11.1.3** + TypeORM 0.3.25 + **PostgreSQL 17**
- **Redis 8** caching + **Apache Kafka 7.8** messaging

### Infrastructure

- **Docker** + **MinIO** storage + **Prometheus/Grafana** monitoring

## 🌐 Port Configuration

### Quick Reference

- **Frontend**: http://localhost:3010
- **Admin**: http://localhost:3011
- **API Gateway**: http://localhost:8090
- **Internal Services**: 8091-8095 (service-to-service only)

> **Complete Details**: [Port Configuration Guide](ports.md)

## 🔗 Related Documentation

### Implementation Guides

- **[Development Setup](../development/setup.md)** - Complete environment
  configuration
- **[Best Practices](../best-practices/README.md)** - Technology-specific
  guidelines
- **[API Reference](../api-reference/README.md)** - Service API documentation

### Operations

- **[Docker Setup](../operations/docker.md)** - Container configuration
- **[Security Guide](../security/README.md)** - Security implementation
- **[Testing Strategy](../testing/README.md)** - Quality assurance

---

**Last Updated**: 2025-07-20  
**Maintained By**: DevOps Team  
**Review Cycle**: Monthly with system updates
