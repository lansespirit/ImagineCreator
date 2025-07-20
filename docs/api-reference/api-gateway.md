# API Gateway 文档

## 概述

API Gateway是ImagineCreator的统一入口点，负责路由、认证、限流、监控等核心功能。所有客户端请求都通过API Gateway进行处理和转发到相应的微服务。

## 服务信息

- **服务名称**: API Gateway
- **版本**: v1.0
- **端口**: 8090
- **基础URL**: `/api/v1`
- **健康检查**: `GET /health`
- **管理端口**: 8091 (内部管理接口)

## 核心功能

### 路由和代理
API Gateway将客户端请求智能路由到适当的后端微服务：

```
/api/v1/users/*          → User Service (8091)
/api/v1/templates/*      → Template Service (8093)
/api/v1/ai-agents/*      → AI Agent Service (8092)
/api/v1/generation/*     → Generation Service (8094)
/api/v1/analytics/*      → Analytics Service (8095)
```

### 认证和授权
- **JWT Token验证**: 验证所有受保护的API请求
- **权限检查**: 基于用户角色和权限进行访问控制
- **API Key管理**: 支持第三方开发者API Key认证

### 请求限流
- **用户级别限流**: 基于用户ID进行请求频率控制
- **IP级别限流**: 防止恶意IP攻击
- **端点级别限流**: 针对不同API端点设置不同限制

### 监控和日志
- **请求追踪**: 为每个请求生成唯一追踪ID
- **性能监控**: 记录响应时间、错误率等指标
- **访问日志**: 详细记录所有API访问信息

## 路由配置

### 用户服务路由
```http
# 认证相关
POST   /api/v1/auth/login              → user-service:8091/auth/login
POST   /api/v1/auth/register           → user-service:8091/auth/register
POST   /api/v1/auth/refresh            → user-service:8091/auth/refresh
POST   /api/v1/auth/logout             → user-service:8091/auth/logout

# 用户管理
GET    /api/v1/users/profile           → user-service:8091/users/profile
PUT    /api/v1/users/profile           → user-service:8091/users/profile
POST   /api/v1/users/avatar            → user-service:8091/users/avatar

# 多因素认证
POST   /api/v1/users/mfa/enable        → user-service:8091/users/mfa/enable
POST   /api/v1/users/mfa/verify        → user-service:8091/users/mfa/verify
```

### 模板服务路由
```http
# 模板管理
GET    /api/v1/templates               → template-service:8093/templates
POST   /api/v1/templates               → template-service:8093/templates
GET    /api/v1/templates/{id}          → template-service:8093/templates/{id}
PUT    /api/v1/templates/{id}          → template-service:8093/templates/{id}

# 模板搜索
GET    /api/v1/templates/search        → template-service:8093/templates/search
GET    /api/v1/templates/recommendations → template-service:8093/templates/recommendations

# 分类管理
GET    /api/v1/templates/categories    → template-service:8093/templates/categories
```

### AI代理服务路由
```http
# AI代理管理
GET    /api/v1/ai-agents               → ai-agent-service:8092/ai-agents
GET    /api/v1/ai-agents/{id}          → ai-agent-service:8092/ai-agents/{id}

# AI任务管理
POST   /api/v1/ai-agents/tasks         → ai-agent-service:8092/ai-agents/tasks
GET    /api/v1/ai-agents/tasks/{id}    → ai-agent-service:8092/ai-agents/tasks/{id}

# 专业AI服务
POST   /api/v1/ai-agents/optimize-prompt → ai-agent-service:8092/ai-agents/optimize-prompt
POST   /api/v1/ai-agents/analyze-style   → ai-agent-service:8092/ai-agents/analyze-style
```

### 生成服务路由
```http
# 图像生成
POST   /api/v1/generation/tasks        → generation-service:8094/generation/tasks
GET    /api/v1/generation/tasks/{id}   → generation-service:8094/generation/tasks/{id}
GET    /api/v1/generation/tasks/{id}/results → generation-service:8094/generation/tasks/{id}/results

# 图像编辑
POST   /api/v1/generation/image-to-image → generation-service:8094/generation/image-to-image
POST   /api/v1/generation/inpaint      → generation-service:8094/generation/inpaint
POST   /api/v1/generation/upscale      → generation-service:8094/generation/upscale

# 模型管理
GET    /api/v1/generation/models       → generation-service:8094/generation/models
```

## 中间件配置

### 认证中间件
```typescript
export class AuthenticationMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {
    const token = this.extractToken(req);
    
    if (this.isPublicEndpoint(req.path)) {
      return next();
    }
    
    if (!token) {
      throw new UnauthorizedException('Token required');
    }
    
    try {
      const decoded = await this.jwtService.verifyAsync(token);
      req.user = decoded;
      next();
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
  
  private isPublicEndpoint(path: string): boolean {
    const publicPaths = [
      '/api/v1/auth/login',
      '/api/v1/auth/register',
      '/api/v1/templates',  // 公开模板浏览
      '/health',
      '/api-docs'
    ];
    
    return publicPaths.some(publicPath => 
      path.startsWith(publicPath)
    );
  }
}
```

### 限流中间件
```typescript
export class RateLimitMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {
    const key = this.generateKey(req);
    const limit = this.getLimit(req);
    
    const current = await this.redisService.incr(key);
    
    if (current === 1) {
      await this.redisService.expire(key, limit.window);
    }
    
    if (current > limit.requests) {
      throw new TooManyRequestsException(
        `Rate limit exceeded: ${limit.requests} requests per ${limit.window} seconds`
      );
    }
    
    // 添加限流头部
    res.setHeader('X-RateLimit-Limit', limit.requests);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, limit.requests - current));
    res.setHeader('X-RateLimit-Reset', await this.redisService.ttl(key));
    
    next();
  }
  
  private getLimit(req: Request): RateLimit {
    const user = req.user;
    const endpoint = req.path;
    
    // 基于用户类型的限制
    if (user?.roles?.includes('premium')) {
      return { requests: 1000, window: 3600 };
    } else if (user?.roles?.includes('user')) {
      return { requests: 100, window: 3600 };
    } else {
      return { requests: 20, window: 3600 };
    }
  }
}
```

### 日志中间件
```typescript
export class LoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger(LoggingMiddleware.name);
  
  use(req: Request, res: Response, next: NextFunction) {
    const requestId = randomUUID();
    const startTime = Date.now();
    
    // 添加请求ID到请求对象
    req.requestId = requestId;
    res.setHeader('X-Request-ID', requestId);
    
    // 记录请求开始
    this.logger.log({
      requestId,
      method: req.method,
      path: req.path,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      userId: req.user?.sub,
      timestamp: new Date().toISOString(),
      type: 'request_start'
    });
    
    // 监听响应完成
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      
      this.logger.log({
        requestId,
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        duration,
        userId: req.user?.sub,
        timestamp: new Date().toISOString(),
        type: 'request_complete'
      });
    });
    
    next();
  }
}
```

## 错误处理

### 全局异常过滤器
```typescript
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);
  
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    
    let status = 500;
    let message = 'Internal server error';
    let code = 'INTERNAL_ERROR';
    
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      
      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        message = (exceptionResponse as any).message || message;
        code = (exceptionResponse as any).code || code;
      }
    }
    
    // 记录错误日志
    this.logger.error({
      requestId: request.requestId,
      method: request.method,
      path: request.path,
      statusCode: status,
      error: message,
      stack: exception instanceof Error ? exception.stack : undefined,
      userId: request.user?.sub,
      timestamp: new Date().toISOString()
    });
    
    // 返回标准错误响应
    response.status(status).json({
      success: false,
      error: {
        code,
        message,
        statusCode: status
      },
      meta: {
        requestId: request.requestId,
        timestamp: new Date().toISOString()
      }
    });
  }
}
```

## 健康检查和监控

### 健康检查端点
```http
GET /health
```

**响应示例**:
```json
{
  "status": "ok",
  "timestamp": "2025-07-19T10:30:00Z",
  "uptime": 86400,
  "version": "1.0.0",
  "services": {
    "user-service": {
      "status": "up",
      "responseTime": 15,
      "lastCheck": "2025-07-19T10:29:55Z"
    },
    "template-service": {
      "status": "up", 
      "responseTime": 23,
      "lastCheck": "2025-07-19T10:29:55Z"
    },
    "ai-agent-service": {
      "status": "up",
      "responseTime": 31,
      "lastCheck": "2025-07-19T10:29:55Z"
    },
    "generation-service": {
      "status": "degraded",
      "responseTime": 1200,
      "lastCheck": "2025-07-19T10:29:55Z",
      "message": "High response time detected"
    }
  },
  "dependencies": {
    "redis": {
      "status": "up",
      "responseTime": 2
    },
    "postgres": {
      "status": "up",
      "responseTime": 8
    }
  }
}
```

### 性能指标端点
```http
GET /metrics
Authorization: Bearer <admin-token>
```

**响应示例**:
```json
{
  "requests": {
    "total": 45672,
    "rate": 156.2,
    "errors": 23,
    "errorRate": 0.0005
  },
  "latency": {
    "p50": 45,
    "p95": 156,
    "p99": 324,
    "avg": 67
  },
  "services": {
    "user-service": {
      "requests": 12345,
      "errors": 5,
      "avgLatency": 32
    },
    "template-service": {
      "requests": 8976,
      "errors": 2,
      "avgLatency": 28
    }
  },
  "system": {
    "cpu": 0.45,
    "memory": 0.67,
    "connections": 234
  }
}
```

## 缓存策略

### Redis缓存配置
```typescript
export class CacheMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {
    if (req.method !== 'GET' || !this.isCacheable(req.path)) {
      return next();
    }
    
    const cacheKey = this.generateCacheKey(req);
    const cached = await this.redisService.get(cacheKey);
    
    if (cached) {
      res.setHeader('X-Cache', 'HIT');
      return res.json(JSON.parse(cached));
    }
    
    // 缓存响应
    const originalSend = res.json;
    res.json = function(data) {
      if (res.statusCode === 200) {
        redisService.setex(cacheKey, 300, JSON.stringify(data)); // 5分钟缓存
      }
      res.setHeader('X-Cache', 'MISS');
      return originalSend.call(this, data);
    };
    
    next();
  }
  
  private isCacheable(path: string): boolean {
    const cacheablePaths = [
      '/api/v1/templates',
      '/api/v1/templates/categories',
      '/api/v1/generation/models'
    ];
    
    return cacheablePaths.some(cachePath => 
      path.startsWith(cachePath)
    );
  }
}
```

## API版本管理

### 版本路由
```typescript
@Controller()
export class VersionController {
  @Get('/api/v1/*')
  async handleV1Request(@Req() req: Request, @Res() res: Response) {
    // 处理v1.0 API请求
    return this.proxyToService(req, res, 'v1');
  }
  
  @Get('/api/v2/*')
  async handleV2Request(@Req() req: Request, @Res() res: Response) {
    // 处理v2.0 API请求
    return this.proxyToService(req, res, 'v2');
  }
  
  private async proxyToService(req: Request, res: Response, version: string) {
    const serviceUrl = this.getServiceUrl(req.path, version);
    return this.httpService.request({
      method: req.method,
      url: serviceUrl,
      headers: req.headers,
      data: req.body
    });
  }
}
```

## 安全配置

### CORS配置
```typescript
const corsOptions = {
  origin: [
    'https://app.imagecreator.com',
    'https://admin.imagecreator.com',
    /^http:\/\/localhost:\d+$/  // 开发环境
  ],
  credentials: true,
  allowedHeaders: [
    'Authorization',
    'Content-Type',
    'X-Request-ID',
    'X-Client-Version'
  ],
  maxAge: 86400  // 24小时
};
```

### 安全头部
```typescript
export class SecurityHeadersMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // 安全头部
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    // API特定头部
    res.setHeader('X-API-Version', '1.0.0');
    res.setHeader('X-Gateway-Instance', process.env.INSTANCE_ID || 'unknown');
    
    next();
  }
}
```

## 配置管理

### 环境变量
```bash
# 服务配置
NODE_ENV=production
PORT=8090
GATEWAY_NAME=imagine-creator-api-gateway

# 微服务地址
USER_SERVICE_URL=http://user-service:8091
TEMPLATE_SERVICE_URL=http://template-service:8093
AI_AGENT_SERVICE_URL=http://ai-agent-service:8092
GENERATION_SERVICE_URL=http://generation-service:8094

# Redis配置
REDIS_HOST=redis-cluster
REDIS_PORT=6379
REDIS_PASSWORD=secure_password

# JWT配置
JWT_PUBLIC_KEY=...
JWT_ALGORITHM=RS256

# 限流配置
DEFAULT_RATE_LIMIT=100
PREMIUM_RATE_LIMIT=1000
RATE_LIMIT_WINDOW=3600

# 监控配置
METRICS_ENABLED=true
LOGGING_LEVEL=info
JAEGER_ENDPOINT=http://jaeger:14268/api/traces
```

## 部署配置

### Docker配置
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY dist/ ./dist/

EXPOSE 8090 8091

CMD ["node", "dist/main.js"]
```

### Kubernetes配置
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-gateway
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api-gateway
  template:
    metadata:
      labels:
        app: api-gateway
    spec:
      containers:
      - name: api-gateway
        image: imagine-creator/api-gateway:v1.0.0
        ports:
        - containerPort: 8090
        env:
        - name: NODE_ENV
          value: "production"
        - name: REDIS_HOST
          value: "redis-cluster"
        livenessProbe:
          httpGet:
            path: /health
            port: 8090
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 8090
          initialDelaySeconds: 5
          periodSeconds: 5
```

## 故障排除

### 常见问题

#### 服务不可达
```bash
# 检查服务连接
curl -f http://user-service:8091/health

# 检查DNS解析
nslookup user-service

# 检查网络策略
kubectl get networkpolicy
```

#### 认证失败
```bash
# 验证JWT Token
echo "your-jwt-token" | base64 -d | jq .

# 检查Token是否过期
date -d @$(echo "your-jwt-token" | base64 -d | jq .exp)

# 验证密钥配置
openssl rsa -in jwt_private_key.pem -pubout
```

#### 限流问题
```bash
# 检查Redis连接
redis-cli -h redis-cluster ping

# 查看限流键
redis-cli -h redis-cluster keys "rate_limit:*"

# 重置用户限流
redis-cli -h redis-cluster del "rate_limit:user:123"
```

## 相关文档

- [User Service API](./user-service.md) - 用户管理接口
- [Template Service API](./template-service.md) - 模板管理接口  
- [AI Agent Service API](./ai-agent-service.md) - AI代理服务接口
- [Generation Service API](./generation-service.md) - 图像生成接口
- [部署指南](../deployment/kubernetes-guide.md) - Kubernetes部署配置

---

**服务负责人**: 网关架构团队  
**文档版本**: v1.0  
**最后更新**: 2025-07-19