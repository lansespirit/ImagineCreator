# API Reference
*RESTful Microservices APIs*

## Service Endpoints

| Service | Port | Base URL | Documentation |
|---------|------|----------|---------------|
| **API Gateway** | 8090 | `/api/v1` | Central entry point |
| **User Service** | 8091 | `/api/v1/users` | [User API](user-service.md) |
| **AI Agent Service** | 8092 | `/api/v1/agents` | [AI Agent API](ai-agent-service.md) |
| **Template Service** | 8093 | `/api/v1/templates` | [Template API](template-service.md) |
| **Generation Service** | 8094 | `/api/v1/generate` | [Generation API](generation-service.md) |
| **Analytics Service** | 8095 | `/api/v1/analytics` | [Analytics API](analytics.md) |

## Quick Start

### Authentication
```bash
# Get access token
curl -X POST http://localhost:8090/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password"}'
```

### Basic Usage
```bash
# Use token in requests
curl -H "Authorization: Bearer <token>" \
  http://localhost:8090/api/v1/templates
```

## API Standards

- **Architecture**: RESTful microservices
- **Version**: v1.0 (URL path versioning)
- **Authentication**: JWT Bearer tokens
- **Content-Type**: `application/json`
- **Rate Limiting**: 1000 requests/hour per user

## Environment URLs

- **Development**: http://localhost:8090/api/v1
- **Staging**: https://staging-api.imaginecreator.com/api/v1
- **Production**: https://api.imaginecreator.com/api/v1

---

For detailed API documentation, select the specific service from the table above.
