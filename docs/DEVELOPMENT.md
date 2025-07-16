# 开发环境搭建指南

## 快速开始

### 1. 环境要求
- Node.js 18+
- Docker & Docker Compose
- Git
- 至少 8GB RAM
- 至少 20GB 可用磁盘空间

### 2. 项目克隆
```bash
git clone <repository-url>
cd ImagineCreator
```

### 3. 一键启动开发环境
```bash
# 使用自动化脚本
./scripts/dev-setup.sh

# 或手动启动
npm run dev:services  # 启动基础服务
npm run install:all   # 安装所有依赖
```

### 4. 配置环境变量
```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env 文件，添加必要的 API keys
nano .env
```

### 5. 启动应用
```bash
# 启动前端 (端口 3010)
cd frontend && npm run dev

# 启动后端 (端口 8090)
cd backend && npm run dev
```

## 服务说明

### 基础服务
- **PostgreSQL**: 5442端口，数据库名 `imagine_creator`
- **Redis**: 6389端口，缓存服务
- **Kafka**: 9102端口，消息队列
- **Kafka UI**: 8091端口，Kafka管理界面
- **MinIO**: 9010端口(API), 9011端口(管理界面)

### 应用服务
- **Frontend**: 3010端口，Next.js应用
- **API Gateway**: 8090端口，API网关
- **各微服务**: 8091-8100端口

## 开发工具

### 数据库管理
```bash
# 连接PostgreSQL
docker exec -it imagine-postgres psql -U imagine_user -d imagine_creator

# 查看数据库状态
docker-compose -f infrastructure/docker/docker-compose.dev.yml logs postgres
```

### 缓存管理
```bash
# 连接Redis
docker exec -it imagine-redis redis-cli -a redis_pass

# 查看缓存状态
docker exec -it imagine-redis redis-cli -a redis_pass info
```

### 消息队列管理
- 访问 http://localhost:8091 查看Kafka管理界面
- 查看topics、消费者组、消息等

### 对象存储管理
- 访问 http://localhost:9011 查看MinIO管理界面
- 用户名: `minio_user`, 密码: `minio_pass`

## 开发流程

### 1. 代码规范
```bash
# 代码检查
npm run lint

# 代码格式化
npm run format

# 类型检查
npm run type-check
```

### 2. 测试
```bash
# 运行所有测试
npm run test

# 测试覆盖率
npm run test:coverage

# 监听模式
npm run test:watch
```

### 3. 构建
```bash
# 构建所有服务
npm run build

# 构建前端
npm run build:frontend

# 构建后端
npm run build:backend
```

## 故障排除

### 常见问题

1. **端口冲突**
   ```bash
   # 检查端口占用
   lsof -i :5432
   lsof -i :3000
   
   # 修改 docker-compose.dev.yml 中的端口映射
   ```

2. **Docker 服务启动失败**
   ```bash
   # 查看服务日志
   docker-compose -f infrastructure/docker/docker-compose.dev.yml logs
   
   # 重新启动服务
   docker-compose -f infrastructure/docker/docker-compose.dev.yml down
   docker-compose -f infrastructure/docker/docker-compose.dev.yml up -d
   ```

3. **数据库连接失败**
   ```bash
   # 检查数据库状态
   docker exec -it imagine-postgres pg_isready
   
   # 重新初始化数据库
   docker-compose -f infrastructure/docker/docker-compose.dev.yml down -v
   docker-compose -f infrastructure/docker/docker-compose.dev.yml up -d
   ```

4. **依赖安装失败**
   ```bash
   # 清除缓存
   npm cache clean --force
   
   # 删除 node_modules 重新安装
   rm -rf node_modules frontend/node_modules
   npm run install:all
   ```

### 日志查看
```bash
# 查看所有服务日志
docker-compose -f infrastructure/docker/docker-compose.dev.yml logs -f

# 查看特定服务日志
docker-compose -f infrastructure/docker/docker-compose.dev.yml logs -f postgres
docker-compose -f infrastructure/docker/docker-compose.dev.yml logs -f redis
docker-compose -f infrastructure/docker/docker-compose.dev.yml logs -f kafka
```

### 清理环境
```bash
# 停止所有服务
npm run stop:services

# 清理 Docker 资源
docker system prune -a

# 清理数据卷（注意：会删除数据）
docker-compose -f infrastructure/docker/docker-compose.dev.yml down -v
```

## 生产部署

### 构建生产镜像
```bash
# 构建前端镜像
docker build -t imagine-creator-frontend ./frontend

# 构建后端镜像
docker build -t imagine-creator-backend ./backend
```

### 部署到VPS
```bash
# 使用生产配置
docker-compose -f infrastructure/docker/docker-compose.prod.yml up -d
```

## 贡献指南

1. 创建功能分支
2. 遵循代码规范
3. 添加必要的测试
4. 提交 Pull Request
5. 通过代码审查

## 联系方式

- 技术问题: 创建 GitHub Issue
- 紧急问题: 联系技术负责人
- 文档问题: 更新此 README