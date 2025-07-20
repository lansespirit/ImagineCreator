# 身份认证系统指南

## 概述

ImagineCreator采用多层身份认证体系，结合JWT、OAuth 2.0和多因素认证(MFA)，为不同类型的用户和服务提供安全可靠的身份验证机制。

## 认证架构

### 认证流程概览
```mermaid
sequenceDiagram
    participant User as 用户
    participant Web as 前端应用
    participant Gateway as API网关
    participant Auth as 认证服务
    participant DB as 用户数据库
    
    User->>Web: 登录请求
    Web->>Gateway: 认证请求
    Gateway->>Auth: 验证凭据
    Auth->>DB: 查询用户信息
    DB->>Auth: 返回用户数据
    Auth->>Gateway: 返回JWT Token
    Gateway->>Web: 返回认证结果
    Web->>User: 登录成功
```

### 支持的认证方式

#### 1. 用户名密码认证
- **适用场景**: 普通用户登录
- **安全措施**: 密码加盐哈希、登录失败锁定
- **实现**: Passport.js Local Strategy

#### 2. JWT Token认证
- **适用场景**: API访问、会话保持
- **特性**: 无状态、可扩展、支持刷新
- **算法**: RS256 (推荐) 或 HS256

#### 3. OAuth 2.0第三方登录
- **支持平台**: Google、GitHub、Microsoft
- **流程**: Authorization Code Flow
- **范围**: 基本信息、邮箱验证

#### 4. 多因素认证(MFA)
- **方式**: TOTP (Time-based OTP)、短信验证码
- **强制场景**: 管理员账户、敏感操作
- **实现**: speakeasy库、Google Authenticator兼容

## JWT Token系统

### Token结构设计
```typescript
// JWT Payload 结构
interface JWTPayload {
  sub: string;        // 用户ID
  email: string;      // 用户邮箱
  roles: string[];    // 用户角色
  permissions: string[]; // 用户权限
  iat: number;        // 签发时间
  exp: number;        // 过期时间
  jti: string;        // Token唯一标识
  type: 'access' | 'refresh'; // Token类型
}

// 示例Payload
{
  "sub": "user_123456",
  "email": "user@example.com",
  "roles": ["user", "creator"],
  "permissions": ["create:image", "view:template"],
  "iat": 1642694400,
  "exp": 1642698000,
  "jti": "token_abc123",
  "type": "access"
}
```

### Token生命周期管理
```typescript
// Token配置
const TOKEN_CONFIG = {
  ACCESS_TOKEN_EXPIRY: '15m',      // 访问Token：15分钟
  REFRESH_TOKEN_EXPIRY: '7d',      // 刷新Token：7天
  REMEMBER_ME_EXPIRY: '30d',       // 记住我：30天
  
  // 密钥配置
  PRIVATE_KEY: process.env.JWT_PRIVATE_KEY,
  PUBLIC_KEY: process.env.JWT_PUBLIC_KEY,
  ALGORITHM: 'RS256'
};

// Token生成服务
@Injectable()
export class JWTService {
  generateTokenPair(user: User): TokenPair {
    const payload = this.buildPayload(user);
    
    const accessToken = jwt.sign(
      { ...payload, type: 'access' },
      TOKEN_CONFIG.PRIVATE_KEY,
      { 
        algorithm: TOKEN_CONFIG.ALGORITHM,
        expiresIn: TOKEN_CONFIG.ACCESS_TOKEN_EXPIRY 
      }
    );
    
    const refreshToken = jwt.sign(
      { ...payload, type: 'refresh' },
      TOKEN_CONFIG.PRIVATE_KEY,
      { 
        algorithm: TOKEN_CONFIG.ALGORITHM,
        expiresIn: TOKEN_CONFIG.REFRESH_TOKEN_EXPIRY 
      }
    );
    
    return { accessToken, refreshToken };
  }
  
  refreshAccessToken(refreshToken: string): string {
    const decoded = this.validateToken(refreshToken);
    
    if (decoded.type !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token');
    }
    
    const user = this.getUserById(decoded.sub);
    return this.generateAccessToken(user);
  }
}
```

## 认证中间件实现

### NestJS JWT Guard
```typescript
// jwt-auth.guard.ts
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }
  
  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    // 检查是否为公开端点
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      'isPublic',
      [context.getHandler(), context.getClass()]
    );
    
    if (isPublic) {
      return true;
    }
    
    return super.canActivate(context);
  }
  
  handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
    if (err || !user) {
      throw err || new UnauthorizedException('Invalid token');
    }
    
    // 添加请求上下文信息
    const request = context.switchToHttp().getRequest();
    request.user = user;
    
    return user;
  }
}

// JWT策略配置
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private userService: UserService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_PUBLIC_KEY,
      algorithms: ['RS256']
    });
  }
  
  async validate(payload: JWTPayload): Promise<User> {
    const user = await this.userService.findById(payload.sub);
    
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }
    
    // 验证Token是否在黑名单中
    const isBlacklisted = await this.isTokenBlacklisted(payload.jti);
    if (isBlacklisted) {
      throw new UnauthorizedException('Token has been revoked');
    }
    
    return user;
  }
  
  private async isTokenBlacklisted(jti: string): Promise<boolean> {
    // Redis中检查Token黑名单
    const result = await this.redisService.get(`blacklist:${jti}`);
    return !!result;
  }
}
```

### API网关认证中间件
```typescript
// auth.middleware.ts
@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(
    private jwtService: JWTService,
    private rateLimitService: RateLimitService
  ) {}
  
  async use(req: Request, res: Response, next: NextFunction) {
    try {
      // 提取Token
      const token = this.extractToken(req);
      
      if (!token) {
        throw new UnauthorizedException('Token not provided');
      }
      
      // 验证Token
      const decoded = await this.jwtService.verifyToken(token);
      
      // 速率限制检查
      await this.checkRateLimit(decoded.sub, req.ip);
      
      // 添加用户信息到请求对象
      req.user = decoded;
      
      next();
    } catch (error) {
      this.handleAuthError(error, res);
    }
  }
  
  private extractToken(req: Request): string | null {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }
    
    // 支持从Cookie中提取Token
    return req.cookies?.accessToken || null;
  }
  
  private async checkRateLimit(userId: string, ip: string): Promise<void> {
    const key = `auth:${userId}:${ip}`;
    const limit = await this.rateLimitService.checkLimit(key, 100, 3600); // 100次/小时
    
    if (!limit.allowed) {
      throw new TooManyRequestsException('Rate limit exceeded');
    }
  }
}
```

## 多因素认证(MFA)

### TOTP实现
```typescript
// totp.service.ts
@Injectable()
export class TOTPService {
  generateSecret(userEmail: string): TOTPSecret {
    const secret = speakeasy.generateSecret({
      name: `ImagineCreator (${userEmail})`,
      issuer: 'ImagineCreator',
      length: 32
    });
    
    return {
      secret: secret.base32,
      qrCode: secret.otpauth_url,
      backupCodes: this.generateBackupCodes()
    };
  }
  
  verifyToken(secret: string, token: string): boolean {
    return speakeasy.totp.verify({
      secret: secret,
      encoding: 'base32',
      token: token,
      window: 1 // 允许前后30秒的时间窗口
    });
  }
  
  private generateBackupCodes(): string[] {
    const codes = [];
    for (let i = 0; i < 10; i++) {
      codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
    }
    return codes;
  }
}

// MFA启用流程
@Controller('auth/mfa')
export class MFAController {
  @Post('enable')
  @UseGuards(JwtAuthGuard)
  async enableMFA(@User() user: UserEntity) {
    // 生成TOTP密钥
    const totpSecret = this.totpService.generateSecret(user.email);
    
    // 临时存储密钥（等待验证）
    await this.redisService.setex(
      `mfa:pending:${user.id}`,
      600, // 10分钟过期
      JSON.stringify(totpSecret)
    );
    
    return {
      qrCode: totpSecret.qrCode,
      manualEntryKey: totpSecret.secret
    };
  }
  
  @Post('verify')
  @UseGuards(JwtAuthGuard)
  async verifyMFA(
    @User() user: UserEntity,
    @Body() verifyDto: VerifyMFADto
  ) {
    // 获取待验证的密钥
    const pendingSecretData = await this.redisService.get(`mfa:pending:${user.id}`);
    
    if (!pendingSecretData) {
      throw new BadRequestException('No pending MFA setup found');
    }
    
    const { secret, backupCodes } = JSON.parse(pendingSecretData);
    
    // 验证TOTP码
    const isValid = this.totpService.verifyToken(secret, verifyDto.token);
    
    if (!isValid) {
      throw new UnauthorizedException('Invalid TOTP code');
    }
    
    // 保存MFA配置到用户账户
    await this.userService.enableMFA(user.id, secret, backupCodes);
    
    // 清除临时数据
    await this.redisService.del(`mfa:pending:${user.id}`);
    
    return { message: 'MFA enabled successfully', backupCodes };
  }
}
```

### MFA登录流程
```typescript
// 两步验证登录
@Post('login-mfa')
async loginWithMFA(@Body() loginDto: LoginMFADto) {
  // 第一步：验证用户名密码
  const user = await this.authService.validateUser(
    loginDto.email,
    loginDto.password
  );
  
  if (!user) {
    throw new UnauthorizedException('Invalid credentials');
  }
  
  // 检查是否启用MFA
  if (!user.mfaEnabled) {
    // 直接登录
    return this.authService.generateTokenPair(user);
  }
  
  // 第二步：验证MFA代码
  const isMFAValid = this.totpService.verifyToken(
    user.mfaSecret,
    loginDto.mfaCode
  );
  
  if (!isMFAValid) {
    // 检查是否为备用代码
    const isBackupCodeValid = await this.validateBackupCode(
      user.id,
      loginDto.mfaCode
    );
    
    if (!isBackupCodeValid) {
      throw new UnauthorizedException('Invalid MFA code');
    }
  }
  
  // 生成Token
  return this.authService.generateTokenPair(user);
}
```

## OAuth 2.0集成

### Google OAuth配置
```typescript
// google.strategy.ts
@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(private authService: AuthService) {
    super({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
      scope: ['email', 'profile']
    });
  }
  
  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any
  ): Promise<User> {
    const { id, name, emails, photos } = profile;
    
    // 查找或创建用户
    let user = await this.authService.findUserByGoogleId(id);
    
    if (!user) {
      user = await this.authService.createUserFromGoogle({
        googleId: id,
        email: emails[0].value,
        firstName: name.givenName,
        lastName: name.familyName,
        avatar: photos[0].value,
        isEmailVerified: true // Google账户邮箱已验证
      });
    }
    
    return user;
  }
}

// OAuth控制器
@Controller('auth/oauth')
export class OAuthController {
  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {
    // 重定向到Google OAuth页面
  }
  
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(@Req() req, @Res() res) {
    const user = req.user;
    
    // 生成JWT Token
    const tokens = await this.authService.generateTokenPair(user);
    
    // 重定向到前端，携带Token
    const redirectUrl = `${process.env.FRONTEND_URL}/auth/callback?token=${tokens.accessToken}`;
    res.redirect(redirectUrl);
  }
}
```

## 前端认证集成

### React认证Hook
```typescript
// useAuth.ts
interface AuthContextType {
  user: User | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export const useAuth = (): AuthContextType => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // 初始化时检查本地存储的Token
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      validateAndSetUser(token);
    } else {
      setIsLoading(false);
    }
  }, []);
  
  const login = async (credentials: LoginCredentials) => {
    try {
      const response = await authAPI.login(credentials);
      
      // 存储Token
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
      
      // 设置用户信息
      setUser(response.user);
      
      // 设置API默认头部
      apiClient.defaults.headers.common['Authorization'] = 
        `Bearer ${response.accessToken}`;
        
    } catch (error) {
      throw new Error('Login failed');
    }
  };
  
  const logout = async () => {
    try {
      await authAPI.logout();
    } finally {
      // 清除本地存储
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      
      // 清除用户状态
      setUser(null);
      
      // 清除API头部
      delete apiClient.defaults.headers.common['Authorization'];
    }
  };
  
  const refreshToken = async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }
    
    try {
      const response = await authAPI.refresh(refreshToken);
      
      // 更新Token
      localStorage.setItem('accessToken', response.accessToken);
      
      // 更新API头部
      apiClient.defaults.headers.common['Authorization'] = 
        `Bearer ${response.accessToken}`;
        
      return response.accessToken;
    } catch (error) {
      // 刷新失败，需要重新登录
      await logout();
      throw error;
    }
  };
  
  return {
    user,
    login,
    logout,
    refreshToken,
    isAuthenticated: !!user,
    isLoading
  };
};
```

### API拦截器配置
```typescript
// api-interceptor.ts
export const setupAuthInterceptors = (authHook: AuthHookType) => {
  // 请求拦截器 - 自动添加Token
  apiClient.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );
  
  // 响应拦截器 - 自动刷新Token
  apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;
      
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        
        try {
          const newToken = await authHook.refreshToken();
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return apiClient(originalRequest);
        } catch (refreshError) {
          // 刷新失败，重定向到登录页
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      }
      
      return Promise.reject(error);
    }
  );
};
```

## 安全最佳实践

### 1. 密码安全策略
```typescript
// password.service.ts
@Injectable()
export class PasswordService {
  private readonly SALT_ROUNDS = 12;
  
  // 密码复杂度要求
  private readonly PASSWORD_REQUIREMENTS = {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    maxConsecutiveChars: 2,
    preventCommonPasswords: true
  };
  
  async hashPassword(password: string): Promise<string> {
    // 验证密码强度
    this.validatePasswordStrength(password);
    
    // 生成盐值并哈希
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }
  
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
  
  validatePasswordStrength(password: string): void {
    const requirements = this.PASSWORD_REQUIREMENTS;
    
    if (password.length < requirements.minLength) {
      throw new BadRequestException(`Password must be at least ${requirements.minLength} characters long`);
    }
    
    if (requirements.requireUppercase && !/[A-Z]/.test(password)) {
      throw new BadRequestException('Password must contain at least one uppercase letter');
    }
    
    if (requirements.requireLowercase && !/[a-z]/.test(password)) {
      throw new BadRequestException('Password must contain at least one lowercase letter');
    }
    
    if (requirements.requireNumbers && !/\d/.test(password)) {
      throw new BadRequestException('Password must contain at least one number');
    }
    
    if (requirements.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      throw new BadRequestException('Password must contain at least one special character');
    }
    
    // 检查常见密码
    if (requirements.preventCommonPasswords) {
      this.checkCommonPasswords(password);
    }
  }
}
```

### 2. 登录保护机制
```typescript
// login-protection.service.ts
@Injectable()
export class LoginProtectionService {
  constructor(private redisService: RedisService) {}
  
  async checkLoginAttempts(identifier: string): Promise<void> {
    const key = `login_attempts:${identifier}`;
    const attempts = await this.redisService.get(key);
    const attemptCount = attempts ? parseInt(attempts) : 0;
    
    if (attemptCount >= 5) {
      const lockoutTime = await this.redisService.ttl(key);
      throw new TooManyRequestsException(
        `Account locked. Try again in ${Math.ceil(lockoutTime / 60)} minutes`
      );
    }
  }
  
  async recordFailedAttempt(identifier: string): Promise<void> {
    const key = `login_attempts:${identifier}`;
    const current = await this.redisService.get(key);
    const attempts = current ? parseInt(current) + 1 : 1;
    
    // 5次失败后锁定30分钟
    const lockoutDuration = attempts >= 5 ? 1800 : 300;
    
    await this.redisService.setex(key, lockoutDuration, attempts.toString());
  }
  
  async clearFailedAttempts(identifier: string): Promise<void> {
    await this.redisService.del(`login_attempts:${identifier}`);
  }
}
```

### 3. 会话管理
```typescript
// session.service.ts
@Injectable()
export class SessionService {
  async createSession(user: User, deviceInfo: DeviceInfo): Promise<Session> {
    const session = {
      id: uuid(),
      userId: user.id,
      deviceInfo,
      createdAt: new Date(),
      lastAccessAt: new Date(),
      isActive: true
    };
    
    // 存储到Redis
    await this.redisService.setex(
      `session:${session.id}`,
      7 * 24 * 3600, // 7天过期
      JSON.stringify(session)
    );
    
    return session;
  }
  
  async validateSession(sessionId: string): Promise<Session | null> {
    const sessionData = await this.redisService.get(`session:${sessionId}`);
    
    if (!sessionData) {
      return null;
    }
    
    const session = JSON.parse(sessionData);
    
    // 更新最后访问时间
    session.lastAccessAt = new Date();
    await this.redisService.setex(
      `session:${sessionId}`,
      7 * 24 * 3600,
      JSON.stringify(session)
    );
    
    return session;
  }
  
  async revokeSession(sessionId: string): Promise<void> {
    await this.redisService.del(`session:${sessionId}`);
  }
  
  async revokeAllUserSessions(userId: string): Promise<void> {
    // 获取用户所有会话
    const keys = await this.redisService.keys(`session:*`);
    
    for (const key of keys) {
      const sessionData = await this.redisService.get(key);
      if (sessionData) {
        const session = JSON.parse(sessionData);
        if (session.userId === userId) {
          await this.redisService.del(key);
        }
      }
    }
  }
}
```

## 测试策略

### 认证集成测试
```typescript
// auth.integration.spec.ts
describe('Authentication Integration', () => {
  let app: INestApplication;
  let userService: UserService;
  let jwtService: JWTService;
  
  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AuthModule, TestDatabaseModule],
    }).compile();
    
    app = moduleFixture.createNestApplication();
    await app.init();
    
    userService = moduleFixture.get<UserService>(UserService);
    jwtService = moduleFixture.get<JWTService>(JWTService);
  });
  
  describe('POST /auth/login', () => {
    it('should login with valid credentials', async () => {
      // 创建测试用户
      const user = await userService.create({
        email: 'test@example.com',
        password: 'SecurePass123!',
        firstName: 'Test',
        lastName: 'User'
      });
      
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'SecurePass123!'
        })
        .expect(200);
      
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user.email).toBe('test@example.com');
    });
    
    it('should reject invalid credentials', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'wrongpassword'
        })
        .expect(401);
    });
    
    it('should enforce rate limiting', async () => {
      const loginRequest = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };
      
      // 模拟5次失败登录
      for (let i = 0; i < 5; i++) {
        await request(app.getHttpServer())
          .post('/auth/login')
          .send(loginRequest)
          .expect(401);
      }
      
      // 第6次应该被锁定
      await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginRequest)
        .expect(429);
    });
  });
  
  describe('JWT Token Validation', () => {
    it('should accept valid token', async () => {
      const user = await userService.create({
        email: 'test@example.com',
        password: 'SecurePass123!'
      });
      
      const tokens = await jwtService.generateTokenPair(user);
      
      await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .expect(200);
    });
    
    it('should reject expired token', async () => {
      // 创建已过期的Token
      const expiredToken = jwt.sign(
        { sub: 'test', exp: Math.floor(Date.now() / 1000) - 3600 },
        process.env.JWT_PRIVATE_KEY,
        { algorithm: 'RS256' }
      );
      
      await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);
    });
  });
});
```

## 监控和日志

### 认证事件日志
```typescript
// auth-logger.service.ts
@Injectable()
export class AuthLoggerService {
  private readonly logger = new Logger(AuthLoggerService.name);
  
  logLoginSuccess(user: User, request: Request): void {
    this.logger.log({
      event: 'LOGIN_SUCCESS',
      userId: user.id,
      email: user.email,
      ip: request.ip,
      userAgent: request.get('user-agent'),
      timestamp: new Date().toISOString()
    });
  }
  
  logLoginFailure(email: string, request: Request, reason: string): void {
    this.logger.warn({
      event: 'LOGIN_FAILURE',
      email,
      reason,
      ip: request.ip,
      userAgent: request.get('user-agent'),
      timestamp: new Date().toISOString()
    });
  }
  
  logTokenRefresh(userId: string, request: Request): void {
    this.logger.log({
      event: 'TOKEN_REFRESH',
      userId,
      ip: request.ip,
      timestamp: new Date().toISOString()
    });
  }
  
  logMFAEvent(userId: string, event: string, success: boolean): void {
    this.logger.log({
      event: `MFA_${event}`,
      userId,
      success,
      timestamp: new Date().toISOString()
    });
  }
}
```

### 认证指标监控
```typescript
// auth-metrics.service.ts
@Injectable()
export class AuthMetricsService {
  private loginAttemptsCounter = new Counter({
    name: 'auth_login_attempts_total',
    help: 'Total number of login attempts',
    labelNames: ['status', 'method']
  });
  
  private activeSessionsGauge = new Gauge({
    name: 'auth_active_sessions',
    help: 'Number of active user sessions'
  });
  
  recordLoginAttempt(status: 'success' | 'failure', method: string): void {
    this.loginAttemptsCounter.inc({ status, method });
  }
  
  updateActiveSessionsCount(count: number): void {
    this.activeSessionsGauge.set(count);
  }
}
```

## 相关文档

- [权限控制系统](./authorization.md) - RBAC权限管理
- [API安全策略](./api-security.md) - API认证和保护
- [数据加密策略](./data-encryption.md) - 敏感数据加密
- [安全监控告警](./security-monitoring.md) - 认证事件监控

---

**最后更新**: 2025-07-19  
**维护团队**: 安全架构组