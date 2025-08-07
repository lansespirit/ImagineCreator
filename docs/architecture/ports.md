# Port Configuration Guide

## Overview

ImagineCreator uses **custom port allocation** to avoid conflicts in
multi-project development environments. Since this environment hosts multiple
projects simultaneously, common framework default ports (3000, 8080, 5432, etc.)
are often occupied, necessitating custom port assignments to ensure reliable
service startup and operation.

**Design Rationale**: The port strategy prioritizes development environment
stability by using non-standard ports that are less likely to conflict with
other running services or frameworks.

## Development Port Allocation

### Application Services

| Service                | Standard Port | Development Port | Access URL            | Status                 |
| ---------------------- | ------------- | ---------------- | --------------------- | ---------------------- |
| **Frontend (Web)**     | 3000          | **3010**         | http://localhost:3010 | ✅ Primary UI          |
| **Admin Dashboard**    | 3001          | **3011**         | http://localhost:3011 | ✅ Admin interface     |
| **API Gateway**        | 8080          | **8090**         | http://localhost:8090 | ✅ Central entry point |
| **User Service**       | 8081          | **8091**         | Internal only         | ✅ Authentication      |
| **AI Agent Service**   | 8082          | **8092**         | Internal only         | ✅ AI orchestration    |
| **Template Service**   | 8083          | **8093**         | Internal only         | ✅ Template management |
| **Generation Service** | 8084          | **8094**         | Internal only         | ✅ Image generation    |
| **Analytics Service**  | 8085          | **8095**         | Internal only         | ✅ Metrics & analytics |
| **Notification Service** | 8086       | **8098**         | Internal only         | ✅ Email & push notifications |

### Infrastructure Services

| Service           | Standard Port | Development Port | Access URL            | Purpose                        |
| ----------------- | ------------- | ---------------- | --------------------- | ------------------------------ |
| **PostgreSQL**    | 5432          | **5442**         | Internal only         | Primary database with pgvector |
| **Redis**         | 6379          | **6389**         | Internal only         | Cache & session storage        |
| **Kafka**         | 9092          | **9102**         | Internal only         | Message broker                 |
| **Kafka UI**      | 8080          | **8096**         | http://localhost:8096 | Kafka management interface     |
| **Zookeeper**     | 2181          | **2191**         | Internal only         | Kafka coordination             |
| **MinIO API**     | 9000          | **9010**         | Internal only         | Object storage API             |
| **MinIO Console** | 9001          | **9011**         | http://localhost:9011 | Storage admin interface        |
| **Prometheus**    | 9090          | **9100**         | http://localhost:9100 | Metrics collection             |

## Environment Configuration

### Database Connections

```bash
# PostgreSQL
DATABASE_URL=postgresql://imagine_user:secure_password@localhost:5442/imagine_db

# Redis
REDIS_URL=redis://:secure_redis_password@localhost:6389
```

### Message Queue Configuration

```bash
# Kafka
KAFKA_BROKERS=localhost:9102
KAFKA_ZOOKEEPER=localhost:2191
```

### Application Configuration

```bash
# Frontend
PORT=3010
NEXT_PUBLIC_API_URL=http://localhost:8090

# API Gateway
API_GATEWAY_PORT=8090
CORS_ORIGIN=http://localhost:3010,http://localhost:3011
```

### Object Storage Configuration

```bash
# MinIO
MINIO_ENDPOINT=localhost:9010
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=imagine-files
```

## Docker Network Configuration

### Container-to-Container Communication

Within Docker Compose, services communicate using standard ports:

```yaml
# Internal Docker network uses standard ports
services:
  postgres:
    ports: ['5442:5432'] # Host:Container

  redis:
    ports: ['6389:6379'] # Host:Container

  kafka:
    ports: ['9102:9092'] # Host:Container
```

### Host Network Access

External access uses development ports:

- **Frontend**: http://localhost:3010
- **Admin**: http://localhost:3011
- **API Gateway**: http://localhost:8090
- **Kafka UI**: http://localhost:8096
- **MinIO Console**: http://localhost:9011
- **Prometheus**: http://localhost:9100

## Security Configuration

### Firewall Rules (Production)

#### Public Access (Required)

```bash
# Allow frontend and API access
ufw allow 3010/tcp  # Frontend application
ufw allow 8090/tcp  # API Gateway
```

#### Restricted Access (Admin Only)

```bash
# Limit admin interfaces to specific IPs
ufw allow from ADMIN_IP to any port 3011   # Admin dashboard
ufw allow from ADMIN_IP to any port 8096   # Kafka UI
ufw allow from ADMIN_IP to any port 9011   # MinIO console
ufw allow from ADMIN_IP to any port 9100   # Prometheus
```

#### Internal Only (Block External)

```bash
# Block direct database/cache access
ufw deny 5442/tcp   # PostgreSQL
ufw deny 6389/tcp   # Redis
ufw deny 9102/tcp   # Kafka
ufw deny 2191/tcp   # Zookeeper
ufw deny 9010/tcp   # MinIO API
```

## Port Validation Commands

### Check Port Availability

```bash
# Check if ports are available
netstat -tlnp | grep -E "(3010|3011|5442|6389|8090|8091|8092|8093|8094|8095|8096|9011|9100|9102)"

# Check specific port
lsof -i :3010
ss -tulnp | grep :5442
```

### Docker Container Status

```bash
# Check all container ports
docker-compose -f infrastructure/docker/docker-compose.dev.yml ps

# Check specific service
docker port imagine-creator-postgres
docker port imagine-creator-redis
```

### Service Health Checks

```bash
# Test service connectivity
curl -f http://localhost:3010        # Frontend
curl -f http://localhost:8090/health # API Gateway
curl -f http://localhost:9100/metrics # Prometheus

# Database connectivity
pg_isready -h localhost -p 5442 -U imagine_user
redis-cli -h localhost -p 6389 ping
```

## Troubleshooting

### Common Port Conflicts

#### Port Already in Use

```bash
# Find process using port
lsof -ti:3010
kill -9 $(lsof -ti:3010)

# Or use different port temporarily
PORT=3020 npm run dev:web
```

#### Docker Port Binding Issues

```bash
# Stop all containers and restart
docker-compose down
docker-compose up -d

# Check for zombie containers
docker ps -a | grep imagine-creator
docker rm $(docker ps -aq --filter "name=imagine-creator")
```

#### Service Not Accessible

```bash
# Check if service is running
docker-compose logs api-gateway
curl -v http://localhost:8090/health

# Verify network connectivity
docker network ls
docker network inspect imagine-creator_default
```

### Performance Optimization

#### Connection Limits

```bash
# PostgreSQL max connections
psql -h localhost -p 5442 -U imagine_user -c "SHOW max_connections;"

# Redis connection info
redis-cli -h localhost -p 6389 info clients
```

#### Resource Monitoring

```bash
# Monitor port usage
netstat -s | grep -i tcp
ss -s

# Docker resource usage
docker stats --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}"
```

## Production Considerations

### Load Balancer Configuration

```nginx
# Nginx upstream for API Gateway
upstream api_gateway {
    server localhost:8090;
    # Add more instances for HA
}

# Nginx upstream for frontend
upstream frontend {
    server localhost:3010;
    # Add more instances for HA
}
```

### Service Discovery

```yaml
# Consul service registration
services:
  - name: api-gateway
    port: 8090
    checks:
      - http: http://localhost:8090/health
        interval: 10s
```

### Monitoring Ports

```yaml
# Prometheus targets
static_configs:
  - targets:
      - 'localhost:3010' # Frontend metrics
      - 'localhost:8090' # API Gateway metrics
      - 'localhost:8091' # User service metrics
      - 'localhost:8092' # AI Agent service metrics
      - 'localhost:8093' # Template service metrics
      - 'localhost:8094' # Generation service metrics
      - 'localhost:8095' # Analytics service metrics
      - 'localhost:8098' # Notification service metrics
```

## Migration Notes

### Reverting to Standard Ports

If you need to use standard ports, update these files:

1. **Docker Compose**: `infrastructure/docker/docker-compose.dev.yml`
2. **Environment**: `.env.example` and `.env.local`
3. **Frontend Config**: `apps/web/next.config.js`
4. **Service Configs**: Individual service configuration files

### Port Change Checklist

- [ ] Update Docker Compose port mappings
- [ ] Update environment variable files
- [ ] Update frontend API URLs
- [ ] Update documentation references
- [ ] Update CI/CD configurations
- [ ] Update firewall rules
- [ ] Test all service connectivity
- [ ] Update monitoring configurations

---

**Last Updated**: 2025-07-20  
**Maintained By**: DevOps Team  
**Review Cycle**: Monthly or with infrastructure changes

## Related Documentation

- **[Technology Stack](tech-stack.md)** - Complete technology overview
- **[Development Setup](../development/setup.md)** - Environment configuration
- **[Docker Configuration](../operations/docker.md)** - Container setup
- **[Security Guide](../security/README.md)** - Security best practices
