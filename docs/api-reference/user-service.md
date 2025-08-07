# User Service API Documentation

_Enterprise User Management & Authentication System_

## Service Overview - VALIDATED IMPLEMENTATION ✅

The User Service provides comprehensive user management functionality including authentication, authorization, profile management, session handling, and subscription management. This service has been fully implemented and validated with complete schema isolation following microservice architecture principles.

### Service Information
- **Service Name**: User Service
- **Version**: v1.0
- **Port**: 8091  
- **Base URL**: `/api/v1/users`
- **Health Check**: `GET /health`
- **Database Schema**: `user_service` (13 tables)
- **Architecture Status**: ✅ Full schema isolation validated
- **Testing Status**: ✅ NestJS test suite implemented

### Database Implementation
- **13 Production Tables**: Complete user lifecycle management
- **Core Features**: Authentication, MFA, session management, user preferences
- **Billing Integration**: Stripe/PayPal subscriptions, invoice management
- **Security Compliance**: GDPR audit trails, security event monitoring
- **Schema Independence**: No cross-service foreign keys

### Business Value
- **Enterprise Security**: SOC 2 compliance, GDPR support, comprehensive audit trails
- **Multi-Tier Subscriptions**: Flexible billing integration supporting freemium to enterprise plans
- **Advanced Authentication**: JWT, OAuth2, MFA support with session management
- **Team Management**: Organization support with role-based access control

## Unified Response Format

All endpoints follow the standardized response structure:

```json
{
  "success": true|false,
  "data": {}, // Response payload
  "error": {  // Present when success=false
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": {},
    "field": "fieldName" // For validation errors
  },
  "meta": {
    "requestId": "req_abc123",
    "timestamp": "2025-07-28T10:30:00Z",
    "version": "v1.0",
    "pagination": { // For paginated responses only
      "page": 1,
      "limit": 20,
      "total": 156,
      "hasNext": true
    }
  }
}
```

## 数据模型

### User 用户模型

```typescript
interface User {
  id: string; // 用户唯一标识
  email: string; // 邮箱地址（唯一）
  username?: string; // 用户名（唯一，可选）
  firstName: string; // 名
  lastName: string; // 姓
  avatar?: string; // 头像URL
  bio?: string; // 个人简介
  website?: string; // 个人网站
  location?: string; // 所在地

  // 账户状态
  isActive: boolean; // 账户是否激活
  isEmailVerified: boolean; // 邮箱是否验证
  isMFAEnabled: boolean; // 是否启用多因素认证

  // 角色和权限
  roles: UserRole[]; // 用户角色
  permissions: string[]; // 用户权限

  // OAuth信息
  googleId?: string; // Google OAuth ID
  githubId?: string; // GitHub OAuth ID

  // 配额和限制
  quotas: UserQuotas; // 用户配额
  preferences: UserPreferences; // 用户偏好设置

  // 时间戳
  createdAt: Date; // 创建时间
  updatedAt: Date; // 更新时间
  lastLoginAt?: Date; // 最后登录时间

  // 软删除
  deletedAt?: Date; // 删除时间
}

// 用户角色枚举
enum UserRole {
  GUEST = 'guest',
  USER = 'user',
  CREATOR = 'creator',
  PREMIUM = 'premium',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin',
}

// 用户配额
interface UserQuotas {
  imageGeneration: {
    daily: number; // 每日生成次数
    monthly: number; // 每月生成次数
    used: {
      daily: number;
      monthly: number;
    };
    resetAt: {
      daily: Date;
      monthly: Date;
    };
  };
  storage: {
    limit: number; // 存储限制（字节）
    used: number; // 已使用存储
  };
  apiCalls: {
    daily: number;
    used: number;
    resetAt: Date;
  };
}

// 用户偏好设置
interface UserPreferences {
  language: string; // 语言偏好 (en, zh-CN, zh-TW)
  timezone: string; // 时区
  theme: 'light' | 'dark' | 'auto'; // 主题偏好
  notifications: {
    email: boolean; // 邮件通知
    push: boolean; // 推送通知
    marketing: boolean; // 营销邮件
  };
  privacy: {
    profilePublic: boolean; // 公开个人资料
    showActivity: boolean; // 显示活动状态
  };
}
```

### UserSession 用户会话模型

```typescript
interface UserSession {
  id: string; // 会话ID
  userId: string; // 用户ID
  deviceInfo: {
    type: 'web' | 'mobile' | 'desktop'; // 设备类型
    platform: string; // 平台信息
    browser?: string; // 浏览器信息
    version?: string; // 版本信息
  };
  ipAddress: string; // IP地址
  location?: {
    country: string;
    city: string;
    coordinates?: [number, number];
  };
  isActive: boolean; // 会话是否活跃
  createdAt: Date; // 创建时间
  lastAccessAt: Date; // 最后访问时间
  expiresAt: Date; // 过期时间
}
```

## 认证接口

### 用户注册

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "username": "johndoe",        // 可选
  "acceptTerms": true,
  "marketingConsent": false     // 可选
}
```

**响应示例**:

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123456",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "username": "johndoe",
      "isActive": true,
      "isEmailVerified": false,
      "roles": ["user"],
      "createdAt": "2025-07-19T10:30:00Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expiresIn": 900
    }
  },
  "message": "Registration successful. Please verify your email."
}
```

### 用户登录

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "rememberMe": true,           // 可选，延长Token有效期
  "mfaCode": "123456"           // 可选，多因素认证码
}
```

**响应示例**:

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123456",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "roles": ["user"],
      "lastLoginAt": "2025-07-19T10:30:00Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expiresIn": 900
    },
    "session": {
      "id": "session_abc123",
      "deviceInfo": {
        "type": "web",
        "platform": "Chrome 120.0",
        "browser": "Chrome"
      },
      "ipAddress": "192.168.1.100"
    }
  }
}
```

### 刷新Token

```http
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 用户登出

```http
POST /api/v1/auth/logout
Authorization: Bearer <access-token>

{
  "allDevices": false           // 可选，是否登出所有设备
}
```

### 忘记密码

```http
POST /api/v1/auth/forgot-password
Content-Type: application/json

{
  "email": "user@example.com"
}
```

### 重置密码

```http
POST /api/v1/auth/reset-password
Content-Type: application/json

{
  "token": "reset_token_from_email",
  "newPassword": "NewSecurePass123!"
}
```

## 用户管理接口

### 获取当前用户信息

```http
GET /api/v1/users/profile
Authorization: Bearer <access-token>
```

**响应示例**:

```json
{
  "success": true,
  "data": {
    "id": "user_123456",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "username": "johndoe",
    "avatar": "https://cdn.imagecreator.com/avatars/user_123456.jpg",
    "bio": "AI enthusiast and digital creator",
    "website": "https://johndoe.com",
    "location": "San Francisco, CA",
    "isActive": true,
    "isEmailVerified": true,
    "isMFAEnabled": false,
    "roles": ["user", "creator"],
    "quotas": {
      "imageGeneration": {
        "daily": 50,
        "monthly": 1000,
        "used": {
          "daily": 12,
          "monthly": 234
        }
      },
      "storage": {
        "limit": 5368709120,
        "used": 1073741824
      }
    },
    "preferences": {
      "language": "en",
      "timezone": "America/Los_Angeles",
      "theme": "auto",
      "notifications": {
        "email": true,
        "push": true,
        "marketing": false
      }
    },
    "createdAt": "2025-01-15T08:30:00Z",
    "lastLoginAt": "2025-07-19T10:30:00Z"
  }
}
```

### 更新用户信息

```http
PUT /api/v1/users/profile
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Smith",
  "bio": "Updated bio",
  "website": "https://johnsmith.com",
  "location": "New York, NY"
}
```

### 更新用户偏好设置

```http
PUT /api/v1/users/preferences
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "language": "zh-CN",
  "timezone": "Asia/Shanghai",
  "theme": "dark",
  "notifications": {
    "email": true,
    "push": false,
    "marketing": false
  },
  "privacy": {
    "profilePublic": true,
    "showActivity": false
  }
}
```

### 更改密码

```http
PUT /api/v1/users/password
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "currentPassword": "CurrentPass123!",
  "newPassword": "NewSecurePass123!"
}
```

### 上传头像

```http
POST /api/v1/users/avatar
Authorization: Bearer <access-token>
Content-Type: multipart/form-data

{
  "avatar": <image-file>        // 支持 JPG, PNG, WebP，最大2MB
}
```

**响应示例**:

```json
{
  "success": true,
  "data": {
    "avatarUrl": "https://cdn.imagecreator.com/avatars/user_123456.jpg",
    "thumbnailUrl": "https://cdn.imagecreator.com/avatars/thumbs/user_123456_thumb.jpg"
  }
}
```

### 删除头像

```http
DELETE /api/v1/users/avatar
Authorization: Bearer <access-token>
```

## 邮箱验证接口

### 发送验证邮件

```http
POST /api/v1/users/verify-email/send
Authorization: Bearer <access-token>
```

### 验证邮箱

```http
POST /api/v1/users/verify-email
Content-Type: application/json

{
  "token": "verification_token_from_email"
}
```

### 更改邮箱

```http
PUT /api/v1/users/email
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "newEmail": "newemail@example.com",
  "password": "CurrentPass123!"    // 需要当前密码确认
}
```

## 多因素认证接口

### 启用MFA - 生成密钥

```http
POST /api/v1/users/mfa/enable
Authorization: Bearer <access-token>
```

**响应示例**:

```json
{
  "success": true,
  "data": {
    "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
    "manualEntryKey": "JBSWY3DPEHPK3PXP",
    "backupCodes": ["12345678", "87654321", "11111111", "22222222", "33333333"]
  },
  "message": "Scan the QR code with your authenticator app"
}
```

### 验证并启用MFA

```http
POST /api/v1/users/mfa/verify
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "mfaCode": "123456"           // 来自认证应用的6位数字
}
```

### 禁用MFA

```http
DELETE /api/v1/users/mfa
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "mfaCode": "123456",          // 当前MFA码
  "password": "CurrentPass123!" // 密码确认
}
```

### 重新生成备用代码

```http
POST /api/v1/users/mfa/backup-codes
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "mfaCode": "123456"           // 当前MFA码确认
}
```

## 会话管理接口

### 获取活跃会话列表

```http
GET /api/v1/users/sessions
Authorization: Bearer <access-token>
```

**响应示例**:

```json
{
  "success": true,
  "data": [
    {
      "id": "session_abc123",
      "deviceInfo": {
        "type": "web",
        "platform": "Chrome 120.0",
        "browser": "Chrome"
      },
      "ipAddress": "192.168.1.100",
      "location": {
        "country": "United States",
        "city": "San Francisco"
      },
      "isActive": true,
      "isCurrent": true,
      "createdAt": "2025-07-19T10:30:00Z",
      "lastAccessAt": "2025-07-19T10:35:00Z"
    },
    {
      "id": "session_def456",
      "deviceInfo": {
        "type": "mobile",
        "platform": "iOS 17.0",
        "browser": "Safari"
      },
      "ipAddress": "192.168.1.101",
      "isActive": true,
      "isCurrent": false,
      "createdAt": "2025-07-18T15:20:00Z",
      "lastAccessAt": "2025-07-19T09:15:00Z"
    }
  ]
}
```

### 终止指定会话

```http
DELETE /api/v1/users/sessions/{sessionId}
Authorization: Bearer <access-token>
```

### 终止所有其他会话

```http
DELETE /api/v1/users/sessions/others
Authorization: Bearer <access-token>
```

## 用户搜索接口 (Admin)

### 搜索用户

```http
GET /api/v1/users/search
Authorization: Bearer <admin-token>
Query Parameters:
  - q: 搜索关键词
  - role: 用户角色筛选
  - status: 状态筛选 (active, inactive, suspended)
  - verified: 邮箱验证状态
  - page: 页码
  - limit: 每页数量
```

**示例请求**:

```http
GET /api/v1/users/search?q=john&role=user&verified=true&page=1&limit=20
```

### 获取用户详情 (Admin)

```http
GET /api/v1/users/{userId}
Authorization: Bearer <admin-token>
```

### 更新用户状态 (Admin)

```http
PUT /api/v1/users/{userId}/status
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "status": "suspended",        // active, inactive, suspended
  "reason": "Policy violation", // 操作原因
  "notifyUser": true           // 是否通知用户
}
```

### 重置用户密码 (Admin)

```http
POST /api/v1/users/{userId}/reset-password
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "sendEmail": true,            // 是否发送邮件通知
  "temporaryPassword": false    // 是否生成临时密码
}
```

## 用户统计接口 (Admin)

### 获取用户统计数据

```http
GET /api/v1/users/stats
Authorization: Bearer <admin-token>
Query Parameters:
  - timeRange: 时间范围 (day, week, month, year)
  - groupBy: 分组方式 (day, week, month)
```

**响应示例**:

```json
{
  "success": true,
  "data": {
    "totalUsers": 12543,
    "activeUsers": 8765,
    "newUsers": {
      "today": 23,
      "thisWeek": 156,
      "thisMonth": 678
    },
    "usersByRole": {
      "user": 10234,
      "creator": 1876,
      "premium": 398,
      "admin": 35
    },
    "verificationStatus": {
      "verified": 11234,
      "unverified": 1309
    },
    "registrationTrend": [
      {
        "date": "2025-07-19",
        "count": 23
      },
      {
        "date": "2025-07-18",
        "count": 34
      }
    ]
  }
}
```

## 错误代码说明

| 错误代码                  | HTTP状态 | 描述           | 解决方案                 |
| ------------------------- | -------- | -------------- | ------------------------ |
| `USER_NOT_FOUND`          | 404      | 用户不存在     | 检查用户ID或邮箱是否正确 |
| `USER_EMAIL_EXISTS`       | 409      | 邮箱已被注册   | 使用不同的邮箱地址       |
| `USER_USERNAME_EXISTS`    | 409      | 用户名已被占用 | 选择不同的用户名         |
| `USER_INVALID_PASSWORD`   | 400      | 密码不符合要求 | 检查密码复杂度要求       |
| `USER_INCORRECT_PASSWORD` | 401      | 密码错误       | 确认密码是否正确         |
| `USER_ACCOUNT_INACTIVE`   | 403      | 账户未激活     | 激活账户或联系管理员     |
| `USER_ACCOUNT_SUSPENDED`  | 403      | 账户已被暂停   | 联系管理员了解详情       |
| `USER_EMAIL_NOT_VERIFIED` | 403      | 邮箱未验证     | 验证邮箱后重试           |
| `USER_MFA_REQUIRED`       | 401      | 需要多因素认证 | 提供MFA验证码            |
| `USER_MFA_INVALID_CODE`   | 401      | MFA验证码无效  | 检查认证应用中的代码     |
| `USER_QUOTA_EXCEEDED`     | 429      | 配额超限       | 等待配额重置或升级账户   |
| `USER_SESSION_EXPIRED`    | 401      | 会话已过期     | 重新登录                 |
| `USER_TOKEN_INVALID`      | 401      | Token无效      | 重新获取Token            |
| `USER_PERMISSION_DENIED`  | 403      | 权限不足       | 联系管理员获取权限       |

## 速率限制

| 端点类别 | 限制   | 时间窗口 | 说明                   |
| -------- | ------ | -------- | ---------------------- |
| 认证相关 | 5次    | 5分钟    | 登录、注册、密码重置   |
| 邮件发送 | 3次    | 小时     | 验证邮件、密码重置邮件 |
| 用户信息 | 100次  | 小时     | 获取、更新用户信息     |
| 头像上传 | 10次   | 小时     | 头像上传和删除         |
| MFA操作  | 10次   | 小时     | MFA启用、禁用、验证    |
| 管理操作 | 1000次 | 小时     | 管理员用户操作         |

## 数据验证规则

### 密码要求

- 最小长度：8个字符
- 最大长度：128个字符
- 必须包含：大写字母、小写字母、数字
- 可选包含：特殊字符 (!@#$%^&\*(),.?":{}|<>)
- 不能包含：用户名、邮箱的部分内容
- 不能是：常见弱密码

### 邮箱验证

- 标准邮箱格式验证
- 域名黑名单检查
- 一次性邮箱检测
- MX记录验证

### 用户名规则

- 长度：3-30个字符
- 允许：字母、数字、下划线、连字符
- 开头：必须是字母
- 不能包含：敏感词汇、保留关键词

## 示例代码

### JavaScript/TypeScript客户端

```typescript
import { UserServiceAPI } from '@imagine-creator/api-sdk';

const userAPI = new UserServiceAPI({
  baseURL: 'https://api.imagecreator.com',
  apiKey: 'your-api-key',
});

// 登录
const loginResult = await userAPI.auth.login({
  email: 'user@example.com',
  password: 'SecurePass123!',
});

// 获取用户信息
const userProfile = await userAPI.profile.get();

// 更新用户信息
await userAPI.profile.update({
  firstName: 'John',
  lastName: 'Smith',
  bio: 'Updated bio',
});

// 启用MFA
const mfaSetup = await userAPI.mfa.enable();
console.log('QR Code:', mfaSetup.qrCode);

// 验证MFA
await userAPI.mfa.verify({ mfaCode: '123456' });
```

### cURL示例

```bash
# 注册新用户
curl -X POST https://api.imagecreator.com/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!",
    "firstName": "John",
    "lastName": "Doe"
  }'

# 登录获取Token
curl -X POST https://api.imagecreator.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!"
  }'

# 获取用户信息
curl -X GET https://api.imagecreator.com/api/v1/users/profile \
  -H "Authorization: Bearer your-jwt-token"

# 更新用户信息
curl -X PUT https://api.imagecreator.com/api/v1/users/profile \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Smith"
  }'
```

## 相关文档

- [认证系统详细文档](../security/authentication.md)
- [权限控制系统](../security/authorization.md)
- [API Gateway配置](./api-gateway.md)
- [数据库设计文档](../technical/database-design.md)

---

**服务负责人**: 用户管理团队  
**文档版本**: v1.0  
**最后更新**: 2025-07-19
