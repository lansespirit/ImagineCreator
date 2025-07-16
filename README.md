# ImagineCreator - AI智能图像创作平台

## 项目概述
ImagineCreator是一个AI驱动的智能图像创作服务平台，通过多个专业AI Agent的协作，为用户提供从需求分析到成品交付的一站式图像创作解决方案。

## 技术栈
- **前端**: Next.js 15.4, React 19, TypeScript 5.8, TailwindCSS 4.1
- **后端**: Node.js 22 LTS, NestJS 11, TypeScript 5.8
- **数据库**: PostgreSQL 17 + pgvector 0.8, Redis 8
- **消息队列**: Apache Kafka 4.0 (KRaft mode)
- **部署**: Docker, Docker Compose
- **监控**: Prometheus, Grafana

## 项目结构
```
imagine-creator/
├── frontend/              # Next.js 15 前端应用
├── backend/              
│   ├── api-gateway/      # API网关服务
│   ├── user-service/     # 用户管理服务
│   ├── ai-agent-service/ # AI Agent服务
│   ├── template-service/ # 模板管理服务
│   ├── generation-service/ # 图像生成服务
│   └── shared/           # 共享库和工具
├── infrastructure/       # 基础设施配置
│   ├── docker/          # Docker配置文件
│   └── monitoring/      # 监控配置
├── docs/                # 项目文档
└── README.md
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

2. **启动开发环境**
```bash
# 启动基础服务（数据库、Redis、Kafka）
docker-compose -f infrastructure/docker/docker-compose.dev.yml up -d

# 安装依赖
npm run install:all

# 启动开发服务器
npm run dev
```

3. **访问应用**
- 前端应用: http://localhost:3010
- API网关: http://localhost:8090
- Kafka UI: http://localhost:8091
- MinIO Console: http://localhost:9011

### 环境变量配置

复制环境变量模板：
```bash
cp .env.example .env
```

根据需要修改环境变量配置。

## 开发指南

### 代码规范
- 使用TypeScript进行类型安全开发
- 遵循ESLint和Prettier规范
- 提交前必须通过所有测试

### 测试
```bash
# 运行所有测试
npm run test

# 运行特定服务测试
npm run test:frontend
npm run test:backend
```

### 部署
```bash
# 构建生产镜像
npm run build

# 部署到VPS
npm run deploy
```

## 贡献指南
1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 许可证
MIT License

## 联系方式
- 项目主页: [GitHub Repository]
- 问题反馈: [GitHub Issues]
- 技术文档: [docs/](./docs/)