# 项目架构与开发规范

## 文档概述

本目录包含ImagineCreator项目的技术栈最佳实践文档，基于最新的技术版本和官方推荐规范。

## 技术栈版本

- **NestJS**: 11.1.3
- **TypeScript**: 5.8.3
- **Jest**: 30.0.4
- **Node.js**: >=18.0.0
- **Next.js**: 15.4
- **React**: 19

## 文档结构

### 1. [NestJS 最佳实践](./nestjs-best-practices.md)

- NestJS 11.x 新特性详解
- 模块化架构设计原则
- 依赖注入最佳实践
- 性能优化策略
- 安全实践指南
- 监控和健康检查

### 2. [TypeScript 最佳实践](./typescript-best-practices.md)

- TypeScript 5.8 新特性
- 严格模式配置
- 类型安全最佳实践
- 高级类型技巧
- 装饰器和元数据
- 性能优化

### 3. [Jest 测试最佳实践](./jest-best-practices.md)

- Jest 30.x 新特性
- 单元测试最佳实践
- 集成测试策略
- E2E测试指南
- 性能测试和基准测试
- 测试工具和辅助函数

## 开发规范

### 代码风格

- 遵循ESLint和Prettier配置
- 使用TypeScript严格模式
- 强制类型注解
- 英文命名和注释

### 提交规范

```bash
<type>(<scope>): <subject>

# 示例:
feat(user): add user registration functionality
fix(auth): resolve JWT token expiration issue
test(user): add unit tests for user service
```

### 架构原则

- SOLID原则
- 依赖注入
- 模块化设计
- 接口驱动开发
- 测试驱动开发

## 开发流程

### 1. 功能开发

1. 创建功能分支
2. 编写测试
3. 实现功能
4. 运行测试和代码检查
5. 创建Pull Request

### 2. 代码检查

```bash
npm run lint        # ESLint检查
npm run format      # Prettier格式化
npm run type-check  # TypeScript检查
npm run test        # 运行测试
npm run test:e2e    # E2E测试
```

### 3. 部署准备

```bash
npm run build       # 构建项目
npm run test:cov    # 生成覆盖率报告
```

## 项目结构

```
ImagineCreator/
├── docs/                           # 技术文档
│   ├── nestjs-best-practices.md   # NestJS最佳实践
│   ├── typescript-best-practices.md # TypeScript最佳实践
│   └── jest-best-practices.md     # Jest测试最佳实践
├── frontend/                      # Next.js前端
├── backend/                       # NestJS微服务
│   ├── api-gateway/              # API网关
│   ├── user-service/             # 用户服务
│   ├── ai-agent-service/         # AI代理服务
│   ├── template-service/         # 模板服务
│   ├── generation-service/       # 生成服务
│   └── shared/                   # 共享模块
└── infrastructure/               # 基础设施
    └── docker/                   # Docker配置
```

## 测试策略

### 测试金字塔

- **单元测试**: 70% - 快速、独立、专注
- **集成测试**: 20% - 模块间协作
- **E2E测试**: 10% - 完整用户流程

### 测试覆盖率要求

- 语句覆盖率: ≥80%
- 分支覆盖率: ≥80%
- 函数覆盖率: ≥80%
- 行覆盖率: ≥80%

### 测试文件组织

```
src/
├── **/*.spec.ts          # 单元测试
├── **/*.integration.spec.ts # 集成测试
└── test/                 # 测试工具
    ├── utils/           # 测试工具
    ├── fixtures/        # 测试数据
    └── mocks/           # 模拟对象

test/
├── **/*.e2e-spec.ts     # E2E测试
└── setup.ts             # 测试设置
```

## 性能指标

### 构建性能

- 开发构建: <30秒
- 生产构建: <5分钟
- 热重载: <3秒

### 运行时性能

- API响应时间: <200ms (95th percentile)
- 数据库查询: <100ms
- 内存使用: <512MB per service

### 测试性能

- 单元测试: <30秒
- 集成测试: <2分钟
- E2E测试: <5分钟

## 持续集成

### GitHub Actions工作流

```yaml
# 自动化流程
1. 代码检查 (ESLint, Prettier) 2. 类型检查 (TypeScript) 3. 单元测试 4. 集成测试
5. E2E测试 6. 构建验证 7. 部署 (仅main分支)
```

### 质量门禁

- 所有测试必须通过
- 代码覆盖率≥80%
- 无TypeScript错误
- 无ESLint错误
- 构建成功

## 监控和日志

### 应用监控

- 性能指标 (Prometheus)
- 日志聚合 (ELK Stack)
- 错误跟踪 (Sentry)
- 健康检查端点

### 日志规范

```typescript
// 结构化日志
logger.log({
  message: 'User created',
  userId: user.id,
  email: user.email,
  timestamp: new Date().toISOString(),
  context: 'UserService.createUser',
});
```

## 安全考虑

### 身份验证

- JWT令牌机制
- 角色基础访问控制
- 令牌刷新策略
- 会话管理

### 数据保护

- 输入验证和清理
- SQL注入防护
- XSS防护
- CSRF保护
- 敏感数据加密

### API安全

- 速率限制
- 请求大小限制
- 安全头部
- HTTPS强制

## 部署架构

### 容器化

- Docker容器
- 多阶段构建
- 资源限制
- 健康检查

### 微服务部署

- 独立可扩展
- 服务发现
- 负载均衡
- 故障隔离

### 数据库

- 主从复制
- 连接池
- 查询优化
- 备份策略

## 维护和更新

### 依赖管理

- 定期更新依赖
- 安全漏洞扫描
- 兼容性测试
- 回滚策略

### 文档维护

- 代码变更同步更新文档
- API文档自动生成
- 架构决策记录
- 最佳实践更新

---

## 联系和支持

如有技术问题或改进建议，请：

1. 查阅相关最佳实践文档
2. 在项目仓库创建Issue
3. 联系架构团队

遵循这些最佳实践将确保项目的可维护性、可扩展性和高质量。
