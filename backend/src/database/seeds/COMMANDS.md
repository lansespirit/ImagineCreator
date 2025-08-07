# 数据库Seeder系统

专业的数据库种子数据管理系统，支持用户相关实体的数据生成、验证和管理。

## 快速开始

### 基本命令

```bash
# 生成所有实体的种子数据（默认50条记录）
npm run seed:all

# 生成特定实体的种子数据
npm run seed:users

# 清除所有种子数据
npm run seed:clear

# 验证现有数据完整性
npm run seed:validate

# 查看系统状态
npm run seed:status
```

### 高级命令

```bash
# 生成指定数量的用户数据
npm run seed -- seed --entity User --count 100

# 跳过已存在的数据
npm run seed -- seed --skip-existing

# 不验证数据（生产环境推荐）
npm run seed -- seed --no-validate

# 显示详细帮助信息
npm run seed -- --help

# 显示配置信息
npm run seed -- config
```

## 系统架构

### 核心组件

- **ConfigManager**: 统一配置管理
- **DatabaseConfigManager**: 数据库连接配置
- **SeederFactory**: Seeder实例工厂
- **BaseSeeder**: 所有Seeder的抽象基类
- **DataFactory**: 测试数据生成工厂

### 支持的实体

| 实体 | 优先级 | 依赖关系 | 描述 |
|------|--------|----------|------|
| User | 1 | 无 | 用户基础信息 |
| UserAuth | 2 | User | 用户认证信息（密码、2FA） |
| UserPreferences | 3 | User | 用户偏好设置 |
| UserSession | 4 | User | 用户会话记录 |
| EmailVerification | 5 | User | 邮箱验证记录 |

### 配置层次

```
Environment Variables (最高优先级)
    ↓
Command Line Arguments
    ↓
Environment-specific Config (development/test/staging/production)
    ↓
Default Config (最低优先级)
```

## 环境配置

### 数据库配置

通过环境变量配置数据库连接：

```bash
DB_HOST=localhost
DB_PORT=5442
DB_USERNAME=imagine_user
DB_PASSWORD=imagine_pass
DB_NAME=imagine_creator
DB_LOGGING=true
DB_SYNCHRONIZE=true
DB_DROP_SCHEMA=false
```

### Seeder配置

通过环境变量配置Seeder行为：

```bash
SEEDER_BATCH_SIZE=50
SEEDER_TIMEOUT=30000
SEEDER_VALIDATE_DATA=true
SEEDER_SKIP_EXISTING=false
NODE_ENV=development
```

## 数据生成策略

### 用户数据生成

- **管理员用户**: 自动创建admin@imaginecreator.com和superadmin@imaginecreator.com
- **测试用户**: 创建不同状态的测试用户（pending、inactive、suspended）
- **普通用户**: 根据概率分布生成不同角色和会员等级的用户

### 认证数据生成

- **管理员**: 强制启用2FA（100%）
- **高安全级别**: 95%概率启用2FA
- **中等安全级别**: 60%概率启用2FA
- **低安全级别**: 20%概率启用2FA

### 偏好设置生成

- **通知设置**: 基于用户角色和会员等级
- **隐私设置**: 智能化隐私级别分配
- **品牌设置**: 企业用户自动配置品牌元素
- **工作流设置**: 基于用户经验生成复杂度适宜的设置

## 故障排除

### 常见问题

1. **数据库连接失败**
   ```bash
   # 检查数据库服务状态
   npm run seed -- status
   
   # 查看配置信息
   npm run seed -- config
   ```

2. **验证失败**
   ```bash
   # 单独运行验证
   npm run seed:validate
   
   # 跳过验证生成数据
   npm run seed -- seed --no-validate
   ```

3. **权限问题**
   ```bash
   # 确保数据库用户有足够权限
   GRANT ALL PRIVILEGES ON DATABASE imagine_creator TO imagine_user;
   ```

### 日志和调试

- 开发环境自动显示详细日志
- 可通过`DB_LOGGING=true`启用SQL日志
- 使用`--verbose`参数获取更多信息

## 开发指南

### 添加新的Seeder

1. 在`src/seeds/core/`创建新的seeder文件
2. 继承`BaseSeeder`类
3. 实现必要的抽象方法
4. 在`main.ts`中注册seeder
5. 更新依赖关系和优先级

### 自定义数据工厂

1. 继承`BaseDataFactory`类
2. 实现`createOne`方法
3. 添加特殊数据生成方法
4. 配置关联关系

## 安全考虑

- 生产环境不建议使用drop schema
- 敏感数据使用安全的默认值
- 2FA密钥和备份码使用加密存储
- 密码使用bcrypt哈希

## 性能优化

- 批量插入减少数据库压力
- 事务管理确保数据一致性
- 连接池配置优化连接使用
- 索引优化提升查询性能