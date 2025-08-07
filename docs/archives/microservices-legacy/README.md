# Legacy Microservices Documentation

This directory contains archived documentation from when ImagineCreator was built with a microservices architecture.

## Migration to Monolithic Architecture (2025-08-07)

ImagineCreator was successfully migrated from a microservices architecture to a modular monolithic architecture for improved:

- **Development Velocity** - Single codebase for backend logic
- **Operational Simplicity** - Reduced infrastructure complexity 
- **Resource Efficiency** - No inter-service communication overhead
- **Testing Simplicity** - Unified test suite with proper isolation

## Archived Components

### Microservices (Migrated to Backend Modules)
- `user-service` → `backend/src/modules/users/`
- `ai-agent-service` → `backend/src/modules/ai-agents/`
- `analytics-service` → `backend/src/modules/analytics/`
- `template-service` → `backend/src/modules/templates/`
- `generation-service` → `backend/src/modules/generation/`
- `notification-service` → `backend/src/modules/notifications/`
- `api-gateway` → `backend/src/api-gateway/`

### Infrastructure Removed
- **Kafka** - Message broker (replaced with direct module calls)
- **Service Discovery** - No longer needed in monolith
- **Load Balancers** - Single application instance
- **Inter-Service Networking** - Simplified Docker composition

### Documentation Archived
- `microservice-schema-isolation.md` - Database isolation patterns
- `kafka.md` - Message queue best practices
- Individual service API specifications
- Service-specific architecture documents

## Current Architecture

See the main documentation for the current monolithic architecture:
- [System Overview](../architecture/system-overview.md)
- [Backend Architecture](../../backend/ENTERPRISE_ARCHITECTURE.md)
- [Database Architecture](../architecture/database-architecture.md)

This archive is maintained for historical reference and potential future architectural decisions.