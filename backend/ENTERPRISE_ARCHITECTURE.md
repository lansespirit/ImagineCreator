# ImagineCreator Backend - 企业级架构设计

## 🏗️ **重构后的项目结构**

```
backend/
├── src/
│   ├── main.ts                          # 应用入口
│   ├── app.module.ts                    # 根模块
│   ├── app.controller.ts                # 根控制器
│   ├── app.service.ts                   # 根服务
│   │
│   ├── modules/                         # 业务模块目录
│   │   ├── auth/                        # 认证授权模块
│   │   │   ├── auth.module.ts
│   │   │   ├── controllers/
│   │   │   │   └── auth.controller.ts
│   │   │   ├── services/
│   │   │   │   └── auth.service.ts
│   │   │   ├── strategies/
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   └── local.strategy.ts
│   │   │   ├── guards/
│   │   │   │   ├── jwt-auth.guard.ts
│   │   │   │   └── roles.guard.ts
│   │   │   ├── dto/
│   │   │   │   ├── login.dto.ts
│   │   │   │   └── register.dto.ts
│   │   │   └── decorators/
│   │   │       └── roles.decorator.ts
│   │   │
│   │   ├── users/                       # 用户管理模块
│   │   │   ├── users.module.ts
│   │   │   ├── controllers/
│   │   │   │   └── users.controller.ts
│   │   │   ├── services/
│   │   │   │   └── users.service.ts
│   │   │   ├── repositories/            # 数据访问层
│   │   │   │   ├── user.repository.ts
│   │   │   │   ├── user-auth.repository.ts
│   │   │   │   └── user-session.repository.ts
│   │   │   └── dto/
│   │   │       ├── create-user.dto.ts
│   │   │       └── update-user.dto.ts
│   │   │
│   │   ├── templates/                   # 模板管理模块
│   │   │   ├── templates.module.ts
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── repositories/
│   │   │   └── dto/
│   │   │
│   │   ├── generation/                  # 图像生成模块
│   │   │   ├── generation.module.ts
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── repositories/
│   │   │   └── dto/
│   │   │
│   │   ├── ai-agents/                   # AI代理模块
│   │   ├── analytics/                   # 分析模块
│   │   └── notifications/               # 通知模块
│   │
│   ├── shared/                          # 跨模块共享组件
│   │   ├── shared.module.ts
│   │   ├── services/                    # 共享服务
│   │   │   ├── database.service.ts      # 数据库连接管理
│   │   │   ├── cache.service.ts         # 缓存服务
│   │   │   ├── email.service.ts         # 邮件服务
│   │   │   └── file-upload.service.ts   # 文件上传
│   │   ├── middlewares/                 # 中间件
│   │   │   ├── logger.middleware.ts
│   │   │   ├── cors.middleware.ts
│   │   │   └── rate-limit.middleware.ts
│   │   ├── interceptors/                # 拦截器
│   │   │   ├── response.interceptor.ts
│   │   │   ├── timeout.interceptor.ts
│   │   │   └── logging.interceptor.ts
│   │   ├── pipes/                       # 管道
│   │   │   ├── validation.pipe.ts
│   │   │   └── parse-uuid.pipe.ts
│   │   ├── filters/                     # 过滤器
│   │   │   ├── http-exception.filter.ts
│   │   │   └── global-exception.filter.ts
│   │   └── decorators/                  # 装饰器
│   │       ├── current-user.decorator.ts
│   │       └── api-response.decorator.ts
│   │
│   ├── common/                          # 通用工具
│   │   ├── constants/                   # 常量定义
│   │   │   ├── app.constants.ts
│   │   │   ├── error-codes.constants.ts
│   │   │   └── database.constants.ts
│   │   ├── enums/                       # 枚举定义
│   │   │   ├── user-status.enum.ts
│   │   │   ├── user-role.enum.ts
│   │   │   └── session-status.enum.ts
│   │   ├── interfaces/                  # 通用接口
│   │   │   ├── api-response.interface.ts
│   │   │   ├── pagination.interface.ts
│   │   │   └── audit.interface.ts
│   │   ├── types/                       # 类型定义
│   │   │   ├── jwt-payload.type.ts
│   │   │   └── database.types.ts
│   │   └── utils/                       # 工具函数
│   │       ├── crypto.util.ts
│   │       ├── date.util.ts
│   │       └── validation.util.ts
│   │
│   ├── config/                          # 配置管理中心
│   │   ├── configuration.ts             # 主配置文件
│   │   ├── database.config.ts           # 数据库配置
│   │   ├── jwt.config.ts                # JWT配置
│   │   ├── email.config.ts              # 邮件配置
│   │   ├── storage.config.ts            # 存储配置
│   │   └── swagger.config.ts            # API文档配置
│   │
│   ├── database/                        # 数据库管理 (集中式Entity架构)
│   │   ├── entities/                    # 📋 所有Entity集中管理
│   │   │   ├── index.ts                 # Entity导出索引
│   │   │   ├── core/                    # 核心用户数据领域
│   │   │   │   ├── user.entity.ts               # 用户基础信息
│   │   │   │   ├── user-auth.entity.ts          # 用户认证信息
│   │   │   │   ├── user-session.entity.ts       # 用户会话管理
│   │   │   │   ├── user-preferences.entity.ts   # 用户偏好设置
│   │   │   │   ├── user-security.entity.ts      # 用户安全设置
│   │   │   │   ├── user-compliance.entity.ts    # 用户合规信息
│   │   │   │   └── email-verification.entity.ts # 邮箱验证
│   │   │   ├── content/                 # 内容管理领域
│   │   │   │   ├── category.entity.ts           # 分类管理
│   │   │   │   ├── template.entity.ts           # 模板基础信息
│   │   │   │   ├── prompt-template.entity.ts    # 提示词模板
│   │   │   │   ├── prompt-embedding.entity.ts   # 向量嵌入
│   │   │   │   ├── template-tag.entity.ts       # 模板标签
│   │   │   │   ├── template-usage.entity.ts     # 模板使用统计
│   │   │   │   ├── template-version.entity.ts   # 模板版本管理
│   │   │   │   └── generated-image.entity.ts    # 生成图片信息
│   │   │   ├── ai-agents/               # AI代理领域
│   │   │   │   ├── ai-agent.entity.ts           # AI代理基础信息
│   │   │   │   ├── agent-capability.entity.ts   # 代理能力定义
│   │   │   │   ├── agent-configuration.entity.ts # 代理配置
│   │   │   │   ├── agent-interaction.entity.ts  # 交互记录
│   │   │   │   ├── agent-learning.entity.ts     # 学习数据
│   │   │   │   ├── agent-session.entity.ts      # 代理会话
│   │   │   │   ├── ai-model-configuration.entity.ts # 模型配置
│   │   │   │   ├── ai-model-provider.entity.ts  # 模型提供商
│   │   │   │   └── llm-provider.entity.ts       # LLM提供商
│   │   │   ├── generation/              # 图片生成领域
│   │   │   │   ├── generation-task.entity.ts    # 生成任务
│   │   │   │   ├── generation-queue.entity.ts   # 生成队列
│   │   │   │   ├── generation-cost-tracking.entity.ts # 成本跟踪
│   │   │   │   ├── image-enhancement.entity.ts  # 图片增强
│   │   │   │   ├── progress-tracking.entity.ts  # 进度跟踪
│   │   │   │   └── quality-assessment.entity.ts # 质量评估
│   │   │   ├── analytics/               # 分析统计领域
│   │   │   │   ├── analytics-event.entity.ts    # 分析事件
│   │   │   │   ├── analytics-dashboard.entity.ts # 仪表板配置
│   │   │   │   ├── analytics-widget.entity.ts   # 小组件配置
│   │   │   │   ├── user-metrics.entity.ts       # 用户指标
│   │   │   │   ├── system-metrics.entity.ts     # 系统指标
│   │   │   │   └── business-metrics.entity.ts   # 业务指标
│   │   │   ├── subscription/            # 订阅计费领域
│   │   │   │   ├── user-subscription.entity.ts  # 用户订阅
│   │   │   │   ├── user-membership.entity.ts    # 会员等级
│   │   │   │   ├── payment-method.entity.ts     # 支付方式
│   │   │   │   ├── invoice.entity.ts            # 发票记录
│   │   │   │   └── usage-metrics.entity.ts      # 使用量统计
│   │   │   ├── notification/            # 通知领域
│   │   │   │   └── notification.entity.ts       # 通知记录
│   │   │   ├── security/                # 安全审计领域
│   │   │   │   ├── audit-log.entity.ts          # 审计日志
│   │   │   │   └── security-audit-event.entity.ts # 安全事件
│   │   │   └── storage/                 # 存储管理领域
│   │   │       ├── storage-bucket.entity.ts     # 存储桶
│   │   │       ├── storage-object.entity.ts     # 存储对象
│   │   │       └── storage-operation.entity.ts  # 存储操作
│   │   ├── migrations/                  # 数据库迁移文件
│   │   │   ├── 1723000000000-InitialSchemaSetup.ts
│   │   │   ├── 1723001000000-CreateUserServiceTables.ts
│   │   │   └── 1723002000000-CreateTemplateServiceTables.ts
│   │   ├── seeds/                       # 种子数据
│   │   │   ├── base/
│   │   │   │   ├── base.seeder.ts
│   │   │   │   └── interfaces.ts
│   │   │   ├── core/                    # 用户相关种子数据
│   │   │   │   ├── user.seeder.ts
│   │   │   │   ├── user-auth.seeder.ts
│   │   │   │   └── user-session.seeder.ts
│   │   │   ├── factories/               # 数据工厂
│   │   │   │   ├── data.factory.ts
│   │   │   │   └── database.factory.ts
│   │   │   └── main.ts                  # 种子数据入口
│   │   ├── database.module.ts           # 数据库模块配置
│   │   ├── data-source.ts              # TypeORM数据源配置
│   │   └── database.manager.ts         # 数据库连接管理
│   │
│   └── health/                          # 健康检查模块
│       ├── health.module.ts
│       ├── controllers/
│       │   └── health.controller.ts
│       └── indicators/                  # 健康指标
│           ├── database.health.ts
│           ├── memory.health.ts
│           └── disk.health.ts
│
├── __tests__/                                # 测试目录
│   ├── unit/                            # 单元测试
│   │   ├── users/
│   │   │   ├── users.service.spec.ts
│   │   │   └── users.controller.spec.ts
│   │   └── templates/
│   ├── integration/                     # 集成测试
│   │   ├── auth.e2e-spec.ts
│   │   └── users.e2e-spec.ts
│   ├── fixtures/                        # 测试数据
│   │   ├── users.fixture.ts
│   │   └── templates.fixture.ts
│   └── utils/                           # 测试工具
│       └── database-test.util.ts
│
├── docker/                              # Docker配置
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── docker-compose.prod.yml
│
├── scripts/                             # 脚本文件
│   ├── build.sh
│   ├── migrate.ts
│   └── seed-data.ts
│
├── docs/                                # 文档
│   ├── API.md
│   ├── DEPLOYMENT.md
│   └── ARCHITECTURE.md
│
├── .env                                 # 环境变量
├── .env.example                         # 环境变量示例
├── package.json
├── tsconfig.json
├── nest-cli.json
└── README.md
```

## 🎯 **核心架构原则**

### 1. **数据库Schema隔离策略**
```
PostgreSQL Database: imagine_creator
├── user_service          # 用户相关表
├── template_service      # 模板相关表
├── generation_service    # 生成相关表
├── ai_agent_service      # AI代理相关表
├── analytics_service     # 分析相关表
└── notification_service  # 通知相关表
```

### 2. **分层架构实现**
```
HTTP Request
     ↓
Controller Layer      # 处理HTTP请求/响应，参数验证
     ↓
Service Layer        # 业务逻辑处理，事务管理
     ↓
Repository Layer     # 数据访问抽象，查询优化
     ↓
Entity Layer         # 数据模型，关系定义
     ↓
Database
```

### 3. **模块间通信机制**
```typescript
// 直接依赖注入，替代HTTP调用
@Injectable()
export class GenerationService {
  constructor(
    private readonly usersService: UsersService,    // 直接注入
    private readonly templatesService: TemplatesService,
    private readonly aiAgentsService: AIAgentsService,
  ) {}

  async createGeneration(userId: string, templateId: string) {
    const user = await this.usersService.findById(userId);     // 直接调用
    const template = await this.templatesService.findById(templateId);
    // 业务逻辑...
  }
}
```

### 4. **Repository模式实现**
```typescript
// 抽象Repository接口
export interface IUserRepository {
  findById(id: string): Promise<User>;
  findByEmail(email: string): Promise<User>;
  create(userData: CreateUserDto): Promise<User>;
  update(id: string, userData: UpdateUserDto): Promise<User>;
}

// 具体实现
@Injectable()
export class UserRepository implements IUserRepository {
  constructor(
    @InjectRepository(User)
    private readonly userEntity: Repository<User>,
  ) {}
  
  async findById(id: string): Promise<User> {
    return this.userEntity.findOne({ where: { id } });
  }
}
```

## 🔥 **重构优势**

### **架构层面**
- ✅ **清晰分层**: Controller → Service → Repository → Entity
- ✅ **职责分离**: Shared服务 vs Common工具明确区分
- ✅ **配置集中**: 统一配置管理和验证
- ✅ **数据库专业化**: 迁移、种子、工厂分离管理

### **开发体验**
- ✅ **标准化模块**: 每个业务模块结构一致
- ✅ **类型安全**: 完整的TypeScript类型覆盖
- ✅ **测试友好**: 分层测试策略，便于Mock和验证
- ✅ **维护性强**: 企业级代码组织和文档

### **性能优势**
- ✅ **直接调用**: 模块间方法调用，零序列化开销
- ✅ **事务一致性**: 跨模块ACID事务支持
- ✅ **连接池优化**: 统一数据库连接管理
- ✅ **缓存策略**: 共享缓存服务，减少重复查询

## 🚀 **下一步行动计划**

1. **重构核心基础设施**
   - 分离shared和common模块
   - 集中化配置管理
   - 实现Repository层

2. **标准化模块结构**  
   - 重构users模块为标准结构
   - 创建模块模板和生成脚本

3. **完善数据库管理**
   - 设置schema-specific migrations
   - 创建数据工厂和种子系统

这个企业级架构为团队提供了:**可维护性、可扩展性、可测试性**的完美平衡！

要开始重构吗？我建议从**分离shared/common模块**开始，这样不会破坏现有功能。