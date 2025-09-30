---
research_date: 2025-09-13
version_analyzed: "11.x"
authority_level: high
---

# Security & Authentication in NestJS

## Overview

Security is paramount in modern web applications. NestJS provides comprehensive security features and integrations for authentication, authorization, and protection against common vulnerabilities.

## Authentication Strategies

### JWT Authentication

```typescript
// Install dependencies
npm install @nestjs/jwt @nestjs/passport passport passport-jwt

// JWT Module Configuration
@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1h' },
    }),
  ],
})
export class AuthModule {}

// JWT Strategy
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    return { userId: payload.sub, email: payload.email };
  }
}

// Auth Service
@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && await bcrypt.compare(password, user.password)) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user.userId };
    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: this.jwtService.sign(payload, { expiresIn: '7d' }),
    };
  }
}
```

### OAuth2 Implementation

```typescript
// Google OAuth Strategy
@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor() {
    super({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: 'http://localhost:3000/auth/google/callback',
      scope: ['email', 'profile'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: VerifyCallback
  ): Promise<any> {
    const { name, emails, photos } = profile;
    const user = {
      email: emails[0].value,
      firstName: name.givenName,
      lastName: name.familyName,
      picture: photos[0].value,
      accessToken,
    };
    done(null, user);
  }
}
```

### Session-Based Authentication

```typescript
// Session configuration
import * as session from 'express-session';

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 3600000, // 1 hour
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    },
    store: new RedisStore({
      client: redisClient,
      prefix: 'session:',
    }),
  }),
);
```

## Authorization

### Role-Based Access Control (RBAC)

```typescript
// Roles decorator
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);

// Roles guard
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (!requiredRoles) {
      return true;
    }
    
    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user.roles?.includes(role));
  }
}

// Usage in controller
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  @Get('users')
  @Roles('admin')
  getUsers() {
    return this.userService.findAll();
  }
}
```

### Policy-Based Authorization

```typescript
// Policy handler interface
export interface IPolicyHandler {
  handle(ability: AppAbility): boolean;
}

// CASL integration
@Injectable()
export class CaslAbilityFactory {
  createForUser(user: User) {
    const { can, cannot, build } = new AbilityBuilder<AppAbility>(
      Ability as AbilityClass<AppAbility>
    );

    if (user.role === 'admin') {
      can('manage', 'all');
    } else {
      can('read', 'Article');
      can('update', 'Article', { authorId: user.id });
      cannot('delete', 'Article');
    }

    return build();
  }
}

// Policy guard
@Injectable()
export class PoliciesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private caslAbilityFactory: CaslAbilityFactory
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const policyHandlers = this.reflector.get<IPolicyHandler[]>(
      'check-policies',
      context.getHandler()
    ) || [];

    const { user } = context.switchToHttp().getRequest();
    const ability = this.caslAbilityFactory.createForUser(user);

    return policyHandlers.every((handler) => handler.handle(ability));
  }
}
```

## Security Best Practices

### Rate Limiting

```typescript
import * as rateLimit from 'express-rate-limit';

// Global rate limiting
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP',
  })
);

// Endpoint-specific rate limiting
@Controller('auth')
export class AuthController {
  @Post('login')
  @UseGuards(
    ThrottlerGuard({
      default: {
        ttl: 60,
        limit: 3, // 3 attempts per minute
      },
    })
  )
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}
```

### CORS Configuration

```typescript
app.enableCors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['X-Total-Count'],
});
```

### Helmet Integration

```typescript
import * as helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
}));
```

### Input Validation & Sanitization

```typescript
import { IsEmail, IsStrongPassword, IsUUID } from 'class-validator';
import * as sanitizeHtml from 'sanitize-html';

export class CreateUserDto {
  @IsEmail()
  @Transform(({ value }) => value.toLowerCase().trim())
  email: string;

  @IsStrongPassword({
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
  })
  password: string;

  @Transform(({ value }) => sanitizeHtml(value))
  bio: string;
}
```

### SQL Injection Prevention

```typescript
// Using parameterized queries with TypeORM
@Injectable()
export class UserRepository {
  async findByEmail(email: string): Promise<User> {
    return this.repository
      .createQueryBuilder('user')
      .where('user.email = :email', { email })
      .getOne();
  }

  // Never use string concatenation
  // BAD: .where(`user.email = '${email}'`)
}
```

### Environment Variables Security

```typescript
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';

ConfigModule.forRoot({
  validationSchema: Joi.object({
    JWT_SECRET: Joi.string().required().min(32),
    DATABASE_PASSWORD: Joi.string().required(),
    ENCRYPTION_KEY: Joi.string().required().length(32),
  }),
  validationOptions: {
    abortEarly: false,
  },
});
```

### Password Hashing

```typescript
import * as bcrypt from 'bcrypt';
import * as argon2 from 'argon2';

@Injectable()
export class PasswordService {
  private readonly saltRounds = 12;

  async hashPassword(password: string): Promise<string> {
    // Option 1: bcrypt
    return bcrypt.hash(password, this.saltRounds);
    
    // Option 2: argon2 (recommended for 2024)
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16,
      timeCost: 3,
      parallelism: 1,
    });
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    // For bcrypt
    return bcrypt.compare(password, hash);
    
    // For argon2
    return argon2.verify(hash, password);
  }
}
```

### Two-Factor Authentication (2FA)

```typescript
import * as speakeasy from 'speakeasy';
import * as qrcode from 'qrcode';

@Injectable()
export class TwoFactorAuthService {
  generateSecret(email: string) {
    const secret = speakeasy.generateSecret({
      name: `MyApp (${email})`,
      length: 32,
    });
    
    return {
      secret: secret.base32,
      qrCode: qrcode.toDataURL(secret.otpauth_url),
    };
  }

  verifyToken(secret: string, token: string): boolean {
    return speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 2,
    });
  }
}
```

### API Key Authentication

```typescript
@Injectable()
export class ApiKeyStrategy extends PassportStrategy(Strategy, 'api-key') {
  constructor(private configService: ConfigService) {
    super({ passReqToCallback: true });
  }

  async validate(req: Request): Promise<any> {
    const apiKey = req.headers['x-api-key'];
    
    if (!apiKey) {
      throw new UnauthorizedException('API key is missing');
    }
    
    const validApiKeys = this.configService.get('API_KEYS').split(',');
    
    if (!validApiKeys.includes(apiKey)) {
      throw new UnauthorizedException('Invalid API key');
    }
    
    return { apiKey };
  }
}
```

## Security Headers

```typescript
@Injectable()
export class SecurityHeadersMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    res.setHeader('Content-Security-Policy', "default-src 'self'");
    res.removeHeader('X-Powered-By');
    next();
  }
}
```

## Audit Logging

```typescript
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private auditService: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const { method, url, body, ip } = request;

    return next.handle().pipe(
      tap((response) => {
        this.auditService.log({
          userId: user?.id,
          action: `${method} ${url}`,
          resource: url,
          ip,
          userAgent: request.headers['user-agent'],
          requestBody: this.sanitizeBody(body),
          responseStatus: 'success',
          timestamp: new Date(),
        });
      }),
      catchError((error) => {
        this.auditService.log({
          userId: user?.id,
          action: `${method} ${url}`,
          resource: url,
          ip,
          error: error.message,
          responseStatus: 'error',
          timestamp: new Date(),
        });
        throw error;
      })
    );
  }

  private sanitizeBody(body: any): any {
    const sanitized = { ...body };
    const sensitiveFields = ['password', 'token', 'secret'];
    
    sensitiveFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = '[REDACTED]';
      }
    });
    
    return sanitized;
  }
}
```

## Key Takeaways

1. **Defense in Depth**: Multiple layers of security
2. **Zero Trust**: Verify everything, trust nothing
3. **Least Privilege**: Grant minimum necessary permissions
4. **Security by Design**: Build security in from the start
5. **Regular Updates**: Keep dependencies and security patches current

## References

- NestJS Security Documentation
- OWASP Top 10 Security Risks
- JWT Best Practices
- OAuth 2.0 Security Best Practices