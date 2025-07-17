# ImagineCreator Testing Guide

## 概述

本指南提供了ImagineCreator平台的全面测试策略，涵盖自动化测试和手动测试两个方面。项目采用**Nx monorepo**架构，支持智能测试和增量测试。

## 自动化测试

### 测试架构

基于Nx monorepo的测试架构，按照以下层次组织：

#### 测试目录结构（强制要求）

```
project/
├── apps/
│   └── web/
│       ├── __tests__/
│       │   ├── components/         # 组件测试
│       │   ├── pages/             # 页面测试
│       │   ├── hooks/             # 自定义Hook测试
│       │   └── utils/             # 工具函数测试
│       └── jest.config.cjs        # Jest配置
├── services/
│   └── service-name/
│       ├── __tests__/
│       │   ├── unit/              # 单元测试
│       │   │   ├── service.spec.ts
│       │   │   └── controller.spec.ts
│       │   ├── integration/       # 集成测试
│       │   │   └── service.integration.spec.ts
│       │   ├── strategies/        # 策略测试
│       │   │   ├── jwt.strategy.spec.ts
│       │   │   └── local.strategy.spec.ts
│       │   └── e2e/              # 端到端测试
│       │       └── service.e2e-spec.ts
│       ├── jest.config.json       # 单元/集成测试配置
│       └── jest.e2e.config.json   # E2E测试配置
└── packages/
    └── package-name/
        ├── __tests__/
        │   ├── unit/              # 单元测试
        │   └── integration/       # 集成测试
        └── jest.config.json
```

#### 测试层次和职责

1. **单元测试（Unit Tests）**
   - **目的**: 测试单个组件的隔离功能
   - **特点**: 快速、无外部依赖、使用Mock
   - **示例**: Service方法、工具函数、单个组件

2. **集成测试（Integration Tests）**
   - **目的**: 测试服务间交互和数据库操作
   - **特点**: 使用真实数据库、测试服务交互
   - **示例**: Service + Repository + Database工作流

3. **端到端测试（E2E Tests）**
   - **目的**: 测试完整的用户工作流
   - **特点**: 测试真实场景、使用主要基础设施
   - **示例**: 注册 → 登录 → 创建模板 → 使用模板

### 测试命令

#### 基本测试命令

```bash
# 运行所有测试
npm run test

# 运行特定层次的测试
npm run test:packages        # 共享包测试
npm run test:services        # 微服务测试
npm run test:web            # 前端应用测试

# 运行覆盖率测试
npm run test:coverage

# 监视模式运行测试
npm run test:watch
```

#### Nx智能测试

```bash
# 仅测试受影响的项目
npm run affected:test

# 显示受影响的测试
nx affected:dep-graph

# 并行运行测试
nx run-many --target=test --all --parallel
```

#### 按项目标签测试

```bash
# 测试所有库
nx run-many --target=test --projects=tag:lib

# 测试所有服务
nx run-many --target=test --projects=tag:service

# 测试所有应用
nx run-many --target=test --projects=tag:app
```

### Jest配置要求

#### 后端服务配置

```json
// jest.config.json
{
  "preset": "ts-jest",
  "testEnvironment": "node",
  "testMatch": [
    "**/__tests__/**/*.spec.ts",
    "**/?(*.)+(spec|test).ts"
  ],
  "collectCoverageFrom": [
    "src/**/*.ts",
    "!src/**/*.d.ts"
  ],
  "coverageThreshold": {
    "global": {
      "branches": 80,
      "functions": 80,
      "lines": 80,
      "statements": 80
    }
  }
}
```

#### 前端配置（ES模块）

```javascript
// jest.config.cjs
const nextJest = require('next/jest')

const createJestConfig = nextJest({
  dir: './',
})

const customJestConfig = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testMatch: [
    '**/__tests__/**/*.{js,jsx,ts,tsx}',
    '**/?(*.)+(spec|test).{js,jsx,ts,tsx}'
  ],
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts'
  ]
}

module.exports = createJestConfig(customJestConfig)
```

### 测试最佳实践

#### 必须遵循的规则

❌ **禁止**:
- 在`test/`目录中放置测试文件
- 创建过于复杂的测试隔离
- 在同一文件中混合不同类型的测试
- 过度设计测试基础设施

✅ **必须**:
- 使用`__tests__/`目录结构
- 保持测试层次专注于特定职责
- 为单元测试使用适当的测试替身（Mock、Stub）
- 编写有意义的测试描述
- 维护测试简洁性和可读性

#### 测试编写标准

1. **描述性测试名称**
   ```typescript
   describe('UserService', () => {
     it('should create user with valid data', () => {
       // 测试逻辑
     })
   
     it('should throw error when email already exists', () => {
       // 测试逻辑
     })
   })
   ```

2. **TypeScript严格模式合规**
   ```typescript
   // 所有测试文件必须符合TypeScript严格模式
   interface TestUser {
     id: string;
     email: string;
     firstName: string;
   }
   ```

3. **正确的Mock使用**
   ```typescript
   // 单元测试中使用Mock
   const mockUserRepository = {
     findOne: jest.fn(),
     save: jest.fn(),
   };
   
   // 集成测试中使用真实依赖
   const userService = new UserService(realUserRepository);
   ```

### 测试状态参考

#### 用户服务（参考实现）
- ✅ 56个单元/集成测试通过
- ✅ 17个E2E测试通过
- ✅ 正确的`__tests__/`目录结构
- ✅ TypeScript严格模式合规
- ✅ 79.62%测试覆盖率

## 手动测试

### 🚀 测试前准备

#### 启动所有服务

```bash
# 方式1: 使用Nx命令
nx run-many --target=serve --projects=api-gateway,user-service,template-service --parallel

# 方式2: 使用npm scripts
npm run dev:services    # 启动基础设施
npm run dev:backend     # 启动后端服务
npm run dev:web         # 启动前端应用

# 方式3: 使用Makefile
make dev                # 启动完整开发环境
```

#### 服务端点

- **API Gateway**: http://localhost:8090
- **User Service**: http://localhost:8091
- **Template Service**: http://localhost:8093
- **Frontend**: http://localhost:3010
- **MinIO Console**: http://localhost:9011
- **Grafana**: http://localhost:3011

### 🔧 测试工具

#### 推荐工具

1. **API测试**: Postman、Insomnia、curl
2. **前端测试**: Chrome DevTools、React Developer Tools
3. **数据库**: pgAdmin、DBeaver、psql
4. **监控**: Grafana、Prometheus
5. **性能**: Apache Bench (ab)、wrk

### 📋 测试场景

#### 1. 用户认证测试

**A. 用户注册**

```bash
curl -X POST http://localhost:8090/users/register \
    -H "Content-Type: application/json" \
    -d '{
      "email": "test@example.com",
      "password": "SecurePass123!",
      "firstName": "Test",
      "lastName": "User"
    }'

```

**预期结果**:
- 状态码: 201 Created
- 响应: 包含ID、email、role的用户对象

**B. 用户登录**

```bash
curl -X POST http://localhost:8090/users/login \
    -H "Content-Type: application/json" \
    -d '{
      "email": "test@example.com",
      "password": "SecurePass123!"
    }'

```

**预期结果**:
- 状态码: 200 OK
- 响应: JWT令牌 (access_token, refresh_token)

**C. 受保护路由访问**

```bash
# 获取用户资料 (需要认证)
curl -X GET http://localhost:8090/users/profile \
    -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

```

#### 2. 模板服务测试

**A. 创建模板**

```bash
curl -X POST http://localhost:8090/templates \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
    -d '{
      "title": "Cyberpunk Character",
      "description": "Generate cyberpunk-style characters",
      "promptText": "A {{character_type}} in cyberpunk style with {{lighting}} lighting",
      "parameters": {
        "character_type": {"type": "string", "options": ["warrior", "hacker"]},
        "lighting": {"type": "string", "options": ["neon", "dramatic"]}
      },
      "price": 4.99,
      "isPublic": true,
      "metadata": {
        "tags": {
          "industryDomain": ["gaming", "entertainment"],
          "artisticStyle": ["cyberpunk", "futuristic"],
          "subjectContent": ["character"]
        }
      }
    }'

```

**B. 搜索模板 (基于标签)**

```bash
curl -X POST http://localhost:8090/templates/search \
    -H "Content-Type: application/json" \
    -d '{
      "query": "cyberpunk character design",
      "tags": {
        "artisticStyle": ["cyberpunk"],
        "subjectContent": ["character"]
      },
      "page": 1,
      "limit": 10
    }'

```

**C. AI分析测试**

```bash
curl -X POST http://localhost:8090/templates/ai-analysis \
    -H "Content-Type: application/json" \
    -d '{
      "userInput": "I need a template for creating futuristic city landscapes for my video game"
    }'

```

**预期结果**:
- AI应该提取：行业领域（游戏）、主题内容（城市景观）、艺术风格（未来主义）

#### 3. 端到端工作流测试

**A. 完整用户旅程**

1. 注册 → 登录 → 浏览模板 → 搜索 → 购买/使用

**B. 模板创建者旅程**

1. 登录 → 创建模板 → 测试模板 → 发布

#### 4. 错误处理测试

**A. 无效认证**

```bash
# 缺少令牌
curl -X GET http://localhost:8090/users/profile

# 无效令牌
curl -X GET http://localhost:8090/users/profile \
    -H "Authorization: Bearer invalid_token"

```

**B. 验证错误**

```bash
# 无效邮箱格式
curl -X POST http://localhost:8090/users/register \
    -H "Content-Type: application/json" \
    -d '{
      "email": "invalid-email",
      "password": "weak"
    }'

```

### 🔍 健康检查

#### 服务健康端点

```bash
# API Gateway健康检查
curl http://localhost:8090/health

# User Service健康检查
curl http://localhost:8091/health

# Template Service健康检查
curl http://localhost:8093/health
```

### 📊 数据库验证

#### 直接检查数据

```sql
-- 连接到PostgreSQL (端口 5442)
-- 数据库: imagine_creator
-- 用户: imagine_user

-- 检查用户表
SELECT * FROM users;

-- 检查模板表
SELECT * FROM prompt_templates;

-- 检查模板元数据
SELECT title, metadata FROM prompt_templates
WHERE metadata->'tags'->>'artisticStyle' ? 'cyberpunk';
```

### 🐛 常见问题与故障排除

#### 1. 服务启动失败

```bash
# 检查端口占用
netstat -tulpn | grep :8090

# 检查Docker服务
docker ps

# 检查日志
docker logs imagine-postgres
```

#### 2. 数据库连接问题

```bash
# 测试PostgreSQL连接
psql -h localhost -p 5442 -U imagine_user -d imagine_creator

# 检查Redis连接
redis-cli -h localhost -p 6389 ping
```

#### 3. 认证问题

- 验证JWT令牌未过期
- 检查用户在数据库中存在
- 确保Authorization头部格式正确

### 📝 测试清单

#### ✅ 基本功能

- [ ] 用户注册正常工作
- [ ] 用户登录返回有效JWT
- [ ] 受保护路由需要认证
- [ ] 模板创建正常工作
- [ ] 模板搜索正常工作
- [ ] AI分析正确提取标签

#### ✅ 边界情况

- [ ] 重复邮箱注册优雅失败
- [ ] 无效凭证返回401
- [ ] 空搜索查询被正确处理
- [ ] 大型模板元数据正常工作
- [ ] 模板中的特殊字符处理

#### ✅ 性能

- [ ] 搜索在2秒内响应
- [ ] AI分析在5秒内响应
- [ ] 多个并发用户正常工作
- [ ] 大型结果集正确分页

#### ✅ 安全性

- [ ] 密码已加密存储
- [ ] JWT令牌适当过期
- [ ] 私有模板不被他人访问
- [ ] 输入验证防止注入攻击

### 📈 监控

#### 检查服务指标

```bash
# 使用Nx查看项目状态
nx show projects

# 检查受影响的项目
nx affected:dep-graph

# 查看构建状态
nx run-many --target=build --verbose
```

#### 关键指标

- 响应时间
- 错误率
- 活跃用户数
- 数据库查询性能
- 内存使用情况
- CPU使用率

## 持续集成/持续部署 (CI/CD)

### GitHub Actions配置

```yaml
# .github/workflows/test.yml
name: Test
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
      - run: npm ci
      - run: npm run affected:test
      - run: npm run affected:build
```

### 测试报告

```bash
# 生成测试覆盖率报告
npm run test:coverage

# 生成HTML报告
npm run test:coverage:html

# 查看报告
open coverage/lcov-report/index.html
```

## 最佳实践

### 测试开发工作流

1. **编写测试先行**
   - 先编写失败的测试
   - 实现功能使测试通过
   - 重构代码保持测试通过

2. **使用智能测试**
   - 使用`npm run affected:test`而不是`npm run test`
   - 定期运行完整测试套件
   - 在CI/CD中运行受影响的测试

3. **保持测试简洁**
   - 每个测试只验证一个行为
   - 使用描述性测试名称
   - 避免复杂的测试设置

### 调试技巧

```bash
# 调试特定测试
npm run test -- --testNamePattern="should create user"

# 在监视模式下运行
npm run test:watch

# 仅运行失败的测试
npm run test -- --onlyFailures
```

## 更新日志

- **2024-07-17**: 迁移到Nx monorepo测试架构
- **2024-07-15**: 建立初始测试策略和手动测试指南