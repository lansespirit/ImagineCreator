# ImagineCreator - AI智能图像创作平台

[![Nx](https://img.shields.io/badge/Nx-17.1.0-blue.svg)](https://nx.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15.4-black.svg)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11.1.3-red.svg)](https://nestjs.com/)

## 项目概述
ImagineCreator是一个AI驱动的智能图像创作服务平台，采用**Nx monorepo**架构，通过多个专业AI Agent的协作，为用户提供从需求分析到成品交付的一站式图像创作解决方案。

## 技术栈
- **Monorepo**: Nx 21.2.4 (智能缓存、增量构建、依赖图分析)
- **前端**: Next.js 15.4, React 19, TypeScript 5.8, TailwindCSS 4.1
- **后端**: Node.js 22 LTS, NestJS 11, TypeScript 5.8
- **数据库**: PostgreSQL 17 + pgvector 0.8, Redis 8
- **消息队列**: Apache Kafka 4.0 (KRaft mode)
- **部署**: Docker, Kubernetes
- **监控**: Prometheus, Grafana

## 项目结构
```
ImagineCreator/
├── apps/                       # 应用层
│   ├── web/                    # Next.js 15.4 前端应用
│   ├── admin/                  # 管理后台 (待创建)
│   └── ui/                     # UI组件库 (待创建)
├── services/                   # 微服务层
│   ├── api-gateway/           # API网关 (8090)
│   ├── user-service/          # 用户管理 (8091)
│   ├── ai-agent-service/      # AI Agent编排 (8092)
│   ├── template-service/      # 模板管理 (8093)
│   └── generation-service/    # 图像生成 (8094)
├── packages/                  # 共享包
│   ├── shared/                # 前后端共享代码
│   ├── database/              # 数据库相关
│   ├── server-shared/         # 服务端共享代码
│   └── config/                # 配置管理
├── infrastructure/            # 基础设施
│   ├── docker/               # Docker配置
│   ├── k8s/                  # Kubernetes配置
│   └── monitoring/           # 监控配置
├── tools/                    # 构建工具
├── docs/                     # 项目文档
├── nx.json                   # Nx工作空间配置
└── Makefile                  # 便捷命令
```

## 快速开始

### 前置要求
- Node.js 22+ (LTS)
- Docker & Docker Compose
- Git

### 开发环境搭建

1. **克隆项目**
```bash
git clone <repository-url>
cd imagine-creator
```

2. **安装依赖**
```bash
# 安装所有依赖
npm install

# 或使用便捷命令
make install
```

3. **启动开发环境**
```bash
# 方式1: 使用npm scripts
npm run dev:services    # 启动基础设施服务
npm run dev             # 启动应用服务

# 方式2: 使用Makefile (推荐)
make setup              # 初始化完整开发环境
make dev                # 启动开发服务器

# 方式3: 分步启动
npm run dev:services    # Docker基础设施
npm run dev:backend     # 后端微服务
npm run dev:web         # 前端应用
```

4. **访问应用**
- 前端应用: http://localhost:3010
- API网关: http://localhost:8090
- 用户服务: http://localhost:8091
- 模板服务: http://localhost:8093
- MinIO Console: http://localhost:9011

### 环境变量配置

复制环境变量模板：
```bash
cp .env.example .env
```

根据需要修改环境变量配置。

## 开发指南

### Nx Monorepo 命令

```bash
# 开发命令
npm run dev                 # 启动核心服务
npm run dev:web             # 仅启动前端
npm run dev:backend         # 仅启动后端服务

# 构建命令
npm run build               # 构建所有项目
npm run build:web           # 构建前端
npm run build:services      # 构建微服务
npm run affected:build      # 仅构建受影响的项目

# 测试命令
npm run test                # 运行所有测试
npm run test:web            # 前端测试
npm run test:services       # 后端测试
npm run affected:test       # 仅测试受影响的项目

# 代码质量
npm run lint                # 代码检查
npm run format              # 代码格式化
npm run type-check          # 类型检查

# Nx特定命令
npm run graph               # 显示项目依赖图
nx show projects            # 显示所有项目
nx affected:dep-graph       # 显示受影响的项目
```

### Makefile 快捷命令

```bash
make dev                    # 启动开发环境
make build                  # 构建所有项目
make test                   # 运行所有测试
make lint                   # 代码检查
make format                 # 代码格式化
make clean                  # 清理构建产物
make setup                  # 初始化开发环境
make status                 # 显示项目状态
make help                   # 显示所有可用命令
```

### 代码规范
- 使用TypeScript进行类型安全开发
- 遵循ESLint和Prettier规范
- 提交前必须通过所有测试
- 使用Nx提供的代码生成器创建新项目

### 测试策略
```bash
# 按层级测试
npm run test:packages       # 测试共享包
npm run test:services       # 测试微服务
npm run test:web            # 测试前端应用

# 按受影响范围测试
npm run affected:test       # 智能测试

# 按项目标签测试
nx run-many --target=test --projects=tag:lib      # 测试所有库
nx run-many --target=test --projects=tag:service  # 测试所有服务
```

### 部署
```bash
# 构建生产镜像
npm run build

# Docker构建
npm run docker:build

# 部署到环境
npm run deploy
```

## Nx Monorepo 优势

- **🚀 智能缓存**: 避免重复构建，提升开发效率
- **📊 依赖图分析**: 可视化项目依赖关系
- **🎯 受影响分析**: 只构建和测试受变更影响的项目
- **⚡ 并行执行**: 同时运行多个任务
- **🔧 统一工具链**: 一致的构建、测试、代码检查配置
- **📦 代码生成**: 使用标准化模板创建新项目

## 项目依赖关系

| 项目类型 | 允许依赖 |
|---------|----------|
| `apps/web` | `@imagine-creator/shared`, `@imagine-creator/ui` |
| `apps/admin` | `@imagine-creator/shared`, `@imagine-creator/ui` |
| `services/*` | `@imagine-creator/shared`, `@imagine-creator/database`, `@imagine-creator/server-shared`, `@imagine-creator/config` |
| `packages/shared` | 无外部依赖 |
| `packages/database` | `@imagine-creator/shared`, `@imagine-creator/config` |

## 常用调试命令

```bash
# 查看项目信息
nx show projects

# 查看项目依赖图
npm run graph

# 查看受影响的项目
nx affected:dep-graph

# 重置缓存
nx reset

# 查看构建详情
nx run-many --target=build --verbose
```

## 贡献指南
1. Fork 项目
2. 创建功能分支: `git checkout -b feature/amazing-feature`
3. 提交更改: `git commit -m 'Add amazing feature'`
4. 推送到分支: `git push origin feature/amazing-feature`
5. 创建 Pull Request

## 许可证
MIT License

## 联系方式
- 项目主页: [GitHub Repository]
- 问题反馈: [GitHub Issues]
- 技术文档: [docs/](./docs/INDEX.md)

## 更新日志
- **2024-07-17**: 迁移到Nx monorepo架构
- **2024-07-15**: 初始项目设置