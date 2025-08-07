# 大型企业级NestJS项目结构

```
my-enterprise-app/
├── src/
│   ├── main.ts                          # 应用入口文件
│   ├── app.module.ts                    # 根模块
│   ├── app.controller.ts                # 根控制器
│   ├── app.service.ts                   # 根服务
│   │
│   ├── modules/                         # 业务模块目录
│   │   ├── auth/                        # 认证授权模块
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── guards/
│   │   │   │   ├── jwt-auth.guard.ts
│   │   │   │   └── roles.guard.ts
│   │   │   ├── strategies/
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   └── local.strategy.ts
│   │   │   └── dto/
│   │   │       ├── login.dto.ts
│   │   │       └── register.dto.ts
│   │   │
│   │   ├── users/                       # 用户模块
│   │   │   ├── users.module.ts
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   ├── entities/
│   │   │   │   └── user.entity.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-user.dto.ts
│   │   │   │   └── update-user.dto.ts
│   │   │   └── repositories/
│   │   │       └── user.repository.ts
│   │   │
│   │   ├── products/                    # 产品模块
│   │   ├── orders/                      # 订单模块
│   │   ├── payments/                    # 支付模块
│   │   └── notifications/               # 通知模块
│   │
│   ├── shared/                          # 共享模块
│   │   ├── shared.module.ts
│   │   ├── services/                    # 共享服务
│   │   │   ├── database.service.ts
│   │   │   ├── redis.service.ts
│   │   │   ├── email.service.ts
│   │   │   └── file-upload.service.ts
│   │   ├── middlewares/                 # 中间件
│   │   │   ├── logger.middleware.ts
│   │   │   ├── cors.middleware.ts
│   │   │   └── rate-limit.middleware.ts
│   │   ├── interceptors/                # 拦截器
│   │   │   ├── response.interceptor.ts
│   │   │   ├── timeout.interceptor.ts
│   │   │   └── cache.interceptor.ts
│   │   ├── pipes/                       # 管道
│   │   │   ├── validation.pipe.ts
│   │   │   └── parse-int.pipe.ts
│   │   ├── filters/                     # 过滤器
│   │   │   ├── http-exception.filter.ts
│   │   │   └── all-exceptions.filter.ts
│   │   └── decorators/                  # 装饰器
│   │       ├── roles.decorator.ts
│   │       ├── user.decorator.ts
│   │       └── api-response.decorator.ts
│   │
│   ├── common/                          # 通用工具
│   │   ├── constants/                   # 常量
│   │   │   ├── app.constants.ts
│   │   │   ├── error-codes.constants.ts
│   │   │   └── roles.constants.ts
│   │   ├── enums/                       # 枚举
│   │   │   ├── user-status.enum.ts
│   │   │   └── order-status.enum.ts
│   │   ├── interfaces/                  # 接口定义
│   │   │   ├── user.interface.ts
│   │   │   └── api-response.interface.ts
│   │   ├── types/                       # 类型定义
│   │   │   └── index.ts
│   │   └── utils/                       # 工具函数
│   │       ├── crypto.util.ts
│   │       ├── date.util.ts
│   │       └── validation.util.ts
│   │
│   ├── config/                          # 配置文件
│   │   ├── configuration.ts             # 主配置
│   │   ├── database.config.ts           # 数据库配置
│   │   ├── redis.config.ts              # Redis配置
│   │   ├── jwt.config.ts                # JWT配置
│   │   └── swagger.config.ts            # API文档配置
│   │
│   ├── database/                        # 数据库相关
│   │   ├── migrations/                  # 数据库迁移
│   │   │   ├── 001_create_users_table.ts
│   │   │   └── 002_create_products_table.ts
│   │   ├── seeds/                       # 种子数据
│   │   │   ├── user.seed.ts
│   │   │   └── product.seed.ts
│   │   └── factories/                   # 数据工厂
│   │       ├── user.factory.ts
│   │       └── product.factory.ts
│   │
│   └── health/                          # 健康检查
│       ├── health.module.ts
│       ├── health.controller.ts
│       └── indicators/
│           ├── database.health.ts
│           └── redis.health.ts
│
├── test/                                # 测试文件
│   ├── unit/                            # 单元测试
│   │   ├── users/
│   │   │   ├── users.service.spec.ts
│   │   │   └── users.controller.spec.ts
│   │   └── auth/
│   ├── integration/                     # 集成测试
│   │   ├── auth.e2e-spec.ts
│   │   └── users.e2e-spec.ts
│   └── fixtures/                        # 测试数据
│       └── users.fixture.ts
│
├── docs/                                # 文档
│   ├── API.md                          # API文档
│   ├── DEPLOYMENT.md                   # 部署文档
│   └── ARCHITECTURE.md                 # 架构文档
│
├── docker/                              # Docker配置
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── docker-compose.prod.yml
│
├── scripts/                             # 脚本文件
│   ├── build.sh
│   ├── deploy.sh
│   └── seed-data.ts
│
├── .env                                 # 环境变量
├── .env.example                         # 环境变量示例
├── .gitignore                          # Git忽略文件
├── .eslintrc.js                        # ESLint配置
├── .prettierrc                         # Prettier配置
├── jest.config.js                      # Jest测试配置
├── tsconfig.json                       # TypeScript配置
├── tsconfig.build.json                 # 构建TypeScript配置
├── nest-cli.json                       # NestJS CLI配置
├── package.json                        # 项目依赖
└── README.md                           # 项目说明
```

## 关键设计原则

### 1. 模块化架构
- 每个业务领域独立成模块
- 模块间通过定义清晰的接口通信
- 支持微服务拆分和独立部署

### 2. 分层架构
```
Controller Layer    -> 处理HTTP请求/响应
Service Layer       -> 业务逻辑处理
Repository Layer    -> 数据访问抽象
Entity Layer        -> 数据模型定义
```

### 3. 共享资源管理
- `shared/` - 跨模块共享的服务和组件
- `common/` - 通用工具、常量、类型定义
- `config/` - 集中化配置管理

### 4. 数据传输对象(DTO)
- 输入验证和数据转换
- API接口标准化
- 类型安全保障

### 5. 中间件和拦截器
- 全局错误处理
- 请求日志记录
- 响应格式统一
- 性能监控

### 6. 测试策略
- 单元测试覆盖核心业务逻辑
- 集成测试验证模块间交互
- E2E测试确保用户场景正常

### 7. 部署和运维
- Docker容器化部署
- 健康检查端点
- 配置外部化
- 日志和监控集成

## 技术栈建议

- **框架**: NestJS + TypeScript
- **数据库**: PostgreSQL/MySQL + TypeORM/Prisma
- **缓存**: Redis
- **认证**: JWT + Passport
- **API文档**: Swagger/OpenAPI
- **测试**: Jest + Supertest
- **部署**: Docker + Kubernetes
- **监控**: Prometheus + Grafana