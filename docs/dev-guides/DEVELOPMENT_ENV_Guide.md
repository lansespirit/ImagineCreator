# ImagineCreator 开发环境配置指南

## 概述

本指南将帮助您配置 ImagineCreator 的开发环境。项目采用 **Nx monorepo**
架构，提供智能缓存、增量构建和依赖图分析等现代化开发体验。

## 系统要求

### 必需软件

- **Node.js**: 22.0.0+ (LTS 推荐)
- **npm**: 8.0.0+ (随Node.js安装)
- **Docker**: 20.10.0+
- **Docker Compose**: 2.0.0+
- **Git**: 2.30.0+

### 推荐软件

- **Visual Studio Code**: 支持TypeScript和React开发
- **VS Code 扩展**:
  - Nx Console
  - TypeScript Importer
  - ESLint
  - Prettier
  - Tailwind CSS IntelliSense

## 环境配置

### 1. 克隆项目

```bash
git clone <repository-url>
cd ImagineCreator
```

### 2. 安装依赖

```bash
# 使用npm安装所有依赖
npm install

# 或使用Makefile快捷命令
make install
```

### 3. 环境变量配置

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑环境变量
vim .env  # 或使用其他编辑器
```

#### 主要环境变量

```env
# 数据库配置
DATABASE_URL=postgresql://postgres:password@localhost:5442/imagine_creator
REDIS_URL=redis://localhost:6389

# JWT配置
JWT_SECRET=your-super-secret-key-here
JWT_EXPIRES_IN=7d

# MinIO配置
MINIO_ENDPOINT=localhost:9010
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin

# Kafka配置
KAFKA_BROKERS=localhost:9092
```

## 开发环境启动

### 方式1: 一键启动 (推荐)

```bash
# 使用Makefile快捷命令
make setup    # 初始化完整开发环境
make dev      # 启动开发服务器
```

### 方式2: 分步启动

```bash
# 1. 启动基础设施服务
npm run dev:services
# 或
make dev-infra

# 2. 启动后端微服务
npm run dev:backend

# 3. 启动前端应用
npm run dev:web
```

### 方式3: 使用Nx命令

```bash
# 启动特定项目
nx serve web                    # 启动前端
nx serve user-service           # 启动用户服务
nx serve api-gateway           # 启动API网关

# 并行启动多个项目
nx run-many --target=serve --projects=api-gateway,user-service --parallel
```

## 服务端口配置

### 前端应用

- **Web应用**: http://localhost:3010
- **Admin管理后台**: http://localhost:3020 (待创建)

### 后端微服务

- **API Gateway**: http://localhost:8090
- **User Service**: http://localhost:8091
- **AI Agent Service**: http://localhost:8092
- **Template Service**: http://localhost:8093
- **Generation Service**: http://localhost:8094

### 基础设施服务

- **PostgreSQL**: localhost:5442
- **Redis**: localhost:6389
- **Kafka**: localhost:9092
- **MinIO**: localhost:9010 (API), localhost:9011 (Console)
- **Prometheus**: localhost:9100
- **Grafana**: localhost:3011

## 开发工作流程

### 1. 日常开发

```bash
# 启动开发环境
make dev

# 在另一个终端窗口中进行开发
# 文件变更会自动重新加载
```

### 2. 代码质量检查

```bash
# 代码检查
npm run lint
# 或
make lint

# 代码格式化
npm run format
# 或
make format

# 类型检查
npm run type-check
# 或
make type-check
```

### 3. 运行测试

```bash
# 运行所有测试
npm run test
# 或
make test

# 运行特定项目测试
npm run test:web
npm run test:services
npm run test:packages

# 运行受影响的测试
npm run affected:test
```

### 4. 构建项目

```bash
# 构建所有项目
npm run build
# 或
make build

# 构建特定项目
npm run build:web
npm run build:services
npm run build:packages

# 构建受影响的项目
npm run affected:build
```

## Nx 工作空间管理

### 查看项目信息

```bash
# 显示所有项目
nx show projects

# 显示项目详情
nx show project web
nx show project user-service

# 查看项目依赖图
npm run graph
nx dep-graph
```

### 受影响分析

```bash
# 查看受影响的项目
nx affected:dep-graph

# 仅构建受影响的项目
nx affected:build

# 仅测试受影响的项目
nx affected:test
```

### 缓存管理

```bash
# 重置Nx缓存
nx reset

# 查看缓存状态
nx daemon

# 停止Nx daemon
nx daemon --stop
```

## 指标系统开发配置

### 1. 指标系统概述

新实现的指标系统提供全面的分析和监控功能，包括：

- **使用指标**: 跟踪用户交互和功能使用情况
- **性能指标**: 监控API响应时间和系统性能
- **用户活动指标**: 分析用户行为和会话数据
- **系统指标**: 监控CPU、内存等系统级指标

### 2. 指标系统依赖安装

```bash
# 在user-service目录中安装指标系统依赖
cd services/user-service
npm install @nestjs/event-emitter@^3.0.1 socket.io@^4.8.1 xlsx@^0.18.5 --save
npm install @types/socket.io@^3.0.1 @types/xlsx@^0.0.35 --save-dev
```

### 3. 指标数据库配置

```bash
# 运行指标系统相关的数据库迁移
npm run db:migrate

# 检查指标相关的数据表
psql -h localhost -p 5442 -U imagine_user -d imagine_creator -c "\\dt *metric*"
```

### 4. 指标系统测试

```bash
# 运行指标系统单元测试
cd services/user-service
npm run test -- --testPathPattern=metrics

# 运行指标系统集成测试
npm run test:e2e -- --testPathPattern=metrics

# 运行指标系统测试覆盖率
npm run test:cov -- --testPathPattern=metrics
```

### 5. WebSocket连接测试

```bash
# 启动用户服务
nx serve user-service

# 在另一个终端测试WebSocket连接
curl -X POST http://localhost:8091/api/metrics/usage \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"category": "test", "action": "test_action", "value": 1}'
```

### 6. 指标系统API测试

```bash
# 测试记录使用指标
curl -X POST http://localhost:8091/api/metrics/usage \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"category": "image_generation", "action": "generate_image", "value": 1}'

# 测试查询指标
curl "http://localhost:8091/api/metrics/query?startDate=2024-01-01T00:00:00Z&endDate=2024-12-31T23:59:59Z&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# 测试导出指标
curl "http://localhost:8091/api/metrics/export?format=csv&startDate=2024-01-01T00:00:00Z&endDate=2024-12-31T23:59:59Z" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -o metrics-export.csv
```

### 7. 前端指标组件开发

```bash
# 启动前端开发服务器
nx serve web

# 测试指标仪表板组件
# 访问 http://localhost:3010/dashboard/metrics
```

### 8. 指标系统调试

```bash
# 查看指标服务日志
# 启动user-service时会显示指标相关的日志输出

# 检查数据库中的指标数据
psql -h localhost -p 5442 -U imagine_user -d imagine_creator -c "SELECT * FROM user_metrics ORDER BY timestamp DESC LIMIT 10;"

# 检查WebSocket连接
# 在浏览器控制台中检查Socket.IO连接状态
```

### 9. 指标系统故障排除

```bash
# 如果指标记录失败，检查数据库连接
npm run db:migrate
npm run db:seed

# 如果WebSocket连接失败，检查端口配置
lsof -i :8091

# 如果测试失败，重新安装依赖
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

## 数据库配置

### 1. 数据库迁移

```bash
# 运行数据库迁移
npm run db:migrate
# 或
make db-migrate

# 生成新的迁移文件
npm run db:migration:generate --name=CreateNewTable
```

### 2. 数据库种子

```bash
# 运行数据库种子
npm run db:seed
# 或
make db-seed
```

### 3. 数据库重置

```bash
# 重置数据库
npm run db:reset
```

## 故障排除

### 常见问题

#### 1. 端口冲突

```bash
# 检查端口占用
lsof -i :3010
lsof -i :8090

# 停止占用端口的进程
kill -9 <PID>
```

#### 2. 依赖安装失败

```bash
# 清理缓存
npm cache clean --force

# 删除node_modules重新安装
rm -rf node_modules
npm install
```

#### 3. Docker服务启动失败

```bash
# 检查Docker状态
docker ps
docker-compose ps

# 重启Docker服务
npm run stop:services
npm run dev:services
```

#### 4. Nx缓存问题

```bash
# 重置Nx缓存
nx reset

# 清理所有构建产物
npm run clean
# 或
make clean
```

#### 5. TypeScript编译错误

```bash
# 检查TypeScript配置
nx run-many --target=type-check --all

# 重新构建类型定义
nx build shared
nx build database
```

### 日志查看

```bash
# 查看服务日志
docker-compose -f infrastructure/docker/docker-compose.dev.yml logs
docker-compose -f infrastructure/docker/docker-compose.dev.yml logs -f postgres
docker-compose -f infrastructure/docker/docker-compose.dev.yml logs -f redis

# 查看应用日志
# 各服务的日志输出在控制台
```

## 性能优化

### 1. Nx缓存优化

```bash
# 启用远程缓存 (可选)
# 在nx.json中配置cacheDirectory
```

### 2. 开发服务器优化

```bash
# 使用并行启动
nx run-many --target=serve --projects=api-gateway,user-service --parallel=true
```

### 3. 构建优化

```bash
# 仅构建受影响的项目
nx affected:build

# 并行构建
nx run-many --target=build --all --parallel=true
```

## 调试配置

### VS Code调试配置

创建 `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Web App",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/node_modules/.bin/nx",
      "args": ["serve", "web"],
      "console": "integratedTerminal",
      "restart": true,
      "protocol": "inspector"
    },
    {
      "name": "Debug User Service",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/node_modules/.bin/nx",
      "args": ["serve", "user-service"],
      "console": "integratedTerminal",
      "restart": true,
      "protocol": "inspector"
    }
  ]
}
```

### Chrome DevTools调试

前端应用支持Chrome DevTools调试，启动后访问: http://localhost:3010

## 最佳实践

### 1. 开发习惯

- 使用 `npm run affected:test` 替代 `npm run test`
- 定期运行 `npm run lint` 和 `npm run format`
- 提交前运行 `npm run type-check`

### 2. 项目结构

- 遵循 Nx monorepo 最佳实践
- 使用项目标签管理依赖关系
- 保持共享包的简洁性

### 3. 代码规范

- 启用TypeScript严格模式
- 使用ESLint和Prettier
- 编写有意义的提交消息

## 更新日志

- **2024-07-17**: 迁移到Nx monorepo架构
- **2024-07-15**: 初始开发环境配置
