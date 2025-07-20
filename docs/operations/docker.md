# Docker 本地部署指南

## 概述

本文档提供使用Docker快速搭建ImagineCreator本地开发环境的完整指南。

## 前置要求

### 系统要求
- Docker Engine 24.0+
- Docker Compose 2.20+
- 最小内存: 8GB RAM
- 最小磁盘: 20GB 可用空间

### 验证安装
```bash
docker --version
docker-compose --version
```

## 快速启动

### 1. 克隆项目
```bash
git clone <repository-url>
cd ImagineCreator
```

### 2. 环境配置
```bash
# 复制环境变量模板
cp .env.example .env

# 编辑环境变量（根据需要调整）
vim .env
```

### 3. 启动服务
```bash
# 启动所有服务
npm run dev:services

# 或者使用Docker Compose
docker-compose -f infrastructure/docker/docker-compose.dev.yml up -d
```

### 4. 验证部署
```bash
# 检查服务状态
docker-compose ps

# 检查服务健康状态
curl http://localhost:8090/health  # API Gateway
curl http://localhost:8091/health  # User Service
```

## 服务架构

### 核心服务端口映射
```yaml
services:
  # 基础设施服务
  postgresql:     5442:5432
  redis:          6389:6379
  kafka:          9102:9092
  minio:          9010:9000, 9011:9001
  
  # 微服务
  api-gateway:    8090:8090
  user-service:   8091:8091
  ai-agent:       8092:8092
  template:       8093:8093
  generation:     8094:8094
  
  # 监控服务
  prometheus:     9100:9090
  grafana:        3011:3000
```

### 服务依赖关系
```mermaid
graph TD
    A[PostgreSQL] --> B[User Service]
    A --> C[Template Service]
    D[Redis] --> E[API Gateway]
    F[Kafka] --> G[AI Agent Service]
    F --> H[Generation Service]
    
    B --> E
    C --> E
    G --> E
    H --> E
```

## Docker Compose 配置详解

### 基础设施服务

#### PostgreSQL 配置
```yaml
postgresql:
  image: postgres:17-alpine
  environment:
    POSTGRES_DB: imagine_db
    POSTGRES_USER: imagine_user
    POSTGRES_PASSWORD: ${DB_PASSWORD}
  ports:
    - "5442:5432"
  volumes:
    - postgres_data:/var/lib/postgresql/data
    - ./infrastructure/docker/init-db.sql:/docker-entrypoint-initdb.d/
  healthcheck:
    test: ["CMD-SHELL", "pg_isready -U imagine_user -d imagine_db"]
    interval: 10s
    timeout: 5s
    retries: 5
```

#### Redis 配置
```yaml
redis:
  image: redis:8-alpine
  ports:
    - "6389:6379"
  command: redis-server --appendonly yes
  volumes:
    - redis_data:/data
  healthcheck:
    test: ["CMD", "redis-cli", "ping"]
    interval: 10s
    timeout: 5s
    retries: 3
```

#### Kafka 配置
```yaml
kafka:
  image: confluentinc/cp-kafka:7.8.0
  environment:
    KAFKA_BROKER_ID: 1
    KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
    KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://localhost:9102
    KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
  ports:
    - "9102:9092"
  depends_on:
    - zookeeper
```

### 微服务配置

#### API Gateway
```yaml
api-gateway:
  build:
    context: .
    dockerfile: services/api-gateway/Dockerfile
  ports:
    - "8090:8090"
  environment:
    NODE_ENV: development
    PORT: 8090
    DB_HOST: postgresql
    DB_PORT: 5432
    REDIS_HOST: redis
    REDIS_PORT: 6379
  depends_on:
    postgresql:
      condition: service_healthy
    redis:
      condition: service_healthy
  healthcheck:
    test: ["CMD", "curl", "-f", "http://localhost:8090/health"]
    interval: 30s
    timeout: 10s
    retries: 3
```

## 环境变量配置

### 必需的环境变量
```bash
# 数据库配置
DB_HOST=postgresql
DB_PORT=5432
DB_USERNAME=imagine_user
DB_PASSWORD=your_secure_password
DB_NAME=imagine_db

# Redis配置
REDIS_HOST=redis
REDIS_PORT=6379

# JWT配置（生产环境必须更改）
JWT_SECRET=your-32-plus-character-secret-key-here
JWT_REFRESH_SECRET=your-32-plus-character-refresh-secret-here

# Kafka配置
KAFKA_BROKERS=kafka:9092

# MinIO配置
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=your_secure_minio_password
MINIO_ENDPOINT=minio:9000

# 日志级别
LOG_LEVEL=debug
```

### 可选的环境变量
```bash
# 监控配置
PROMETHEUS_ENABLED=true
GRAFANA_ADMIN_PASSWORD=admin

# 开发工具
DEBUG=*
NODE_ENV=development
```

## 开发工作流

### 日常开发流程
1. **启动基础设施**
   ```bash
   docker-compose up -d postgresql redis kafka minio
   ```

2. **启动特定服务**
   ```bash
   # 只启动后端服务
   npm run dev:backend
   
   # 只启动前端
   npm run dev:web
   ```

3. **查看日志**
   ```bash
   # 查看所有服务日志
   docker-compose logs -f
   
   # 查看特定服务日志
   docker-compose logs -f api-gateway
   ```

4. **重启服务**
   ```bash
   # 重启特定服务
   docker-compose restart user-service
   
   # 重新构建并启动
   docker-compose up -d --build user-service
   ```

### 数据库操作

#### 连接数据库
```bash
# 使用psql连接
docker exec -it imagecreator_postgresql_1 psql -U imagine_user -d imagine_db

# 或者使用docker-compose
docker-compose exec postgresql psql -U imagine_user -d imagine_db
```

#### 运行迁移
```bash
# 在主机上运行迁移
npm run db:migrate

# 或者在容器中运行
docker-compose exec user-service npm run migration:run
```

#### 重置数据库
```bash
# 停止服务并删除数据卷
docker-compose down -v

# 重新启动（会重新初始化数据库）
docker-compose up -d
```

## 故障排除

### 常见问题

#### 1. 端口冲突
```bash
# 检查端口占用
lsof -i :5442
lsof -i :6389

# 停止冲突的服务或修改端口映射
```

#### 2. 数据库连接失败
```bash
# 检查PostgreSQL服务状态
docker-compose ps postgresql

# 查看PostgreSQL日志
docker-compose logs postgresql

# 测试连接
docker-compose exec postgresql pg_isready -U imagine_user
```

#### 3. 内存不足
```bash
# 检查Docker资源使用
docker stats

# 增加Docker Desktop内存限制
# 在Docker Desktop设置中调整内存分配
```

#### 4. 容器启动失败
```bash
# 查看失败的容器日志
docker-compose logs <service-name>

# 检查环境变量配置
docker-compose config

# 重新构建镜像
docker-compose build --no-cache <service-name>
```

### 性能优化

#### 容器资源限制
```yaml
services:
  api-gateway:
    deploy:
      resources:
        limits:
          cpus: '1.0'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 512M
```

#### 卷挂载优化
```yaml
volumes:
  # 使用命名卷而不是绑定挂载提升性能
  postgres_data:
    driver: local
  redis_data:
    driver: local
```

## 清理和维护

### 清理未使用的资源
```bash
# 清理未使用的镜像
docker image prune

# 清理未使用的卷
docker volume prune

# 完全清理（谨慎使用）
docker system prune -a --volumes
```

### 备份重要数据
```bash
# 备份PostgreSQL数据
docker exec imagecreator_postgresql_1 pg_dump -U imagine_user imagine_db > backup.sql

# 备份Redis数据
docker exec imagecreator_redis_1 redis-cli BGSAVE
```

## 下一步

- [Kubernetes部署指南](./kubernetes-guide.md) - 生产环境容器编排
- [CI/CD流水线配置](./ci-cd-pipeline.md) - 自动化部署
- [监控系统配置](./monitoring-setup.md) - 服务监控和告警

---

**相关链接**:
- [Docker官方文档](https://docs.docker.com/)
- [Docker Compose参考](https://docs.docker.com/compose/)
- [项目架构文档](../technical/ARCHITECTURE.md)