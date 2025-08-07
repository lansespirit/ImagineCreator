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
│   ├── database/                        # 数据库管理
│   │   ├── migrations/                  # 数据库迁移
│   │   │   ├── user-service/
│   │   │   │   ├── 001_create_users_table.ts
│   │   │   │   └── 002_create_user_auth_table.ts
│   │   │   ├── template-service/
│   │   │   │   └── 001_create_templates_table.ts
│   │   │   └── generation-service/
│   │   ├── seeds/                       # 种子数据
│   │   │   ├── user.seed.ts
│   │   │   └── template.seed.ts
│   │   └── factories/                   # 数据工厂
│   │       ├── user.factory.ts
│   │       └── template.factory.ts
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
├── test/                                # 测试目录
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