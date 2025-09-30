---
research_date: 2025-09-13
version_analyzed: "11.x"
authority_level: high
---

# Error Handling & Logging in NestJS

## Overview

Robust error handling and comprehensive logging are crucial for production-ready NestJS applications. Proper implementation ensures graceful error recovery, debugging capabilities, and security through controlled error exposure.

## Exception Filters

### Built-in Exception Filters

NestJS provides a built-in global exception filter that handles all unhandled exceptions:

```typescript
// Built-in HTTP exceptions
import {
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';

@Injectable()
export class UserService {
  async findUser(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    
    return user;
  }
}
```

### Custom Exception Filters

```typescript
import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();
    
    const error = typeof exceptionResponse === 'string'
      ? { message: exceptionResponse }
      : (exceptionResponse as object);
    
    response.status(status).json({
      ...error,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
    });
  }
}

// Apply globally
app.useGlobalFilters(new HttpExceptionFilter());
```

### All-Exceptions Filter

```typescript
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(
    private readonly httpAdapterHost: HttpAdapterHost,
    private readonly logger: LoggerService
  ) {}
  
  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();
    
    const httpStatus = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
    
    const message = exception instanceof Error 
      ? exception.message 
      : 'Internal server error';
    
    // Log the full error internally
    this.logger.error({
      message: 'Unhandled exception',
      error: exception,
      stack: exception instanceof Error ? exception.stack : undefined,
    });
    
    // Return sanitized error to client
    const responseBody = {
      statusCode: httpStatus,
      message: this.sanitizeErrorMessage(message),
      timestamp: new Date().toISOString(),
      path: httpAdapter.getRequestUrl(ctx.getRequest()),
    };
    
    httpAdapter.reply(ctx.getResponse(), responseBody, httpStatus);
  }
  
  private sanitizeErrorMessage(message: string): string {
    // Remove sensitive information from error messages
    if (process.env.NODE_ENV === 'production') {
      return 'An error occurred while processing your request';
    }
    return message;
  }
}
```

## Custom Exceptions

### Domain-Specific Exceptions

```typescript
export class DomainException extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode: number = 400
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class ValidationException extends DomainException {
  constructor(
    message: string,
    public readonly errors: ValidationError[]
  ) {
    super(message, 'VALIDATION_ERROR', 400);
  }
}

export class BusinessRuleException extends DomainException {
  constructor(message: string) {
    super(message, 'BUSINESS_RULE_VIOLATION', 422);
  }
}

export class ResourceNotFoundException extends DomainException {
  constructor(resource: string, id: string) {
    super(
      `${resource} with ID ${id} not found`,
      'RESOURCE_NOT_FOUND',
      404
    );
  }
}

// Usage
if (order.status !== OrderStatus.DRAFT) {
  throw new BusinessRuleException(
    'Only draft orders can be modified'
  );
}
```

### Exception Factory Pattern

```typescript
export class ExceptionFactory {
  static badRequest(message: string, errors?: any): BadRequestException {
    return new BadRequestException({
      statusCode: 400,
      message,
      errors,
      timestamp: new Date().toISOString(),
    });
  }
  
  static unauthorized(message = 'Unauthorized'): UnauthorizedException {
    return new UnauthorizedException({
      statusCode: 401,
      message,
      timestamp: new Date().toISOString(),
    });
  }
  
  static businessRule(rule: string, context?: any): HttpException {
    return new HttpException(
      {
        statusCode: 422,
        error: 'Business Rule Violation',
        message: rule,
        context,
        timestamp: new Date().toISOString(),
      },
      422
    );
  }
}
```

## Logging Implementation

### Built-in Logger

```typescript
import { Logger } from '@nestjs/common';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);
  
  async createUser(dto: CreateUserDto): Promise<User> {
    this.logger.log(`Creating user with email: ${dto.email}`);
    
    try {
      const user = await this.userRepository.create(dto);
      this.logger.log(`User created successfully: ${user.id}`);
      return user;
    } catch (error) {
      this.logger.error(
        `Failed to create user: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }
}
```

### Custom Logger Service

```typescript
import { LoggerService } from '@nestjs/common';
import * as winston from 'winston';

@Injectable()
export class WinstonLoggerService implements LoggerService {
  private logger: winston.Logger;
  
  constructor() {
    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL || 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      transports: [
        new winston.transports.File({
          filename: 'logs/error.log',
          level: 'error',
        }),
        new winston.transports.File({
          filename: 'logs/combined.log',
        }),
      ],
    });
    
    if (process.env.NODE_ENV !== 'production') {
      this.logger.add(
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple()
          ),
        })
      );
    }
  }
  
  log(message: string, context?: string): void {
    this.logger.info(message, { context });
  }
  
  error(message: string, trace?: string, context?: string): void {
    this.logger.error(message, { trace, context });
  }
  
  warn(message: string, context?: string): void {
    this.logger.warn(message, { context });
  }
  
  debug(message: string, context?: string): void {
    this.logger.debug(message, { context });
  }
  
  verbose(message: string, context?: string): void {
    this.logger.verbose(message, { context });
  }
}

// Apply custom logger
app.useLogger(new WinstonLoggerService());
```

### Structured Logging

```typescript
interface LogContext {
  userId?: string;
  requestId?: string;
  action?: string;
  resource?: string;
  duration?: number;
  metadata?: Record<string, any>;
}

@Injectable()
export class StructuredLogger {
  private logger: winston.Logger;
  
  log(level: string, message: string, context: LogContext = {}): void {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...context,
      environment: process.env.NODE_ENV,
      service: 'nestjs-api',
    };
    
    this.logger.log(level, logEntry);
  }
  
  info(message: string, context?: LogContext): void {
    this.log('info', message, context);
  }
  
  error(message: string, error: Error, context?: LogContext): void {
    this.log('error', message, {
      ...context,
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
      },
    });
  }
  
  audit(action: string, userId: string, metadata?: any): void {
    this.log('info', 'Audit log', {
      action,
      userId,
      metadata,
      timestamp: new Date().toISOString(),
    });
  }
}
```

## Error Interceptors

```typescript
@Injectable()
export class ErrorsInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ErrorsInterceptor.name);
  
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      catchError((err) => {
        const request = context.switchToHttp().getRequest();
        
        this.logger.error({
          message: err.message,
          method: request.method,
          url: request.url,
          body: request.body,
          stack: err.stack,
        });
        
        // Transform error based on type
        if (err instanceof ValidationException) {
          throw new BadRequestException({
            message: err.message,
            errors: err.errors,
          });
        }
        
        if (err instanceof BusinessRuleException) {
          throw new UnprocessableEntityException(err.message);
        }
        
        // Default error
        throw new InternalServerErrorException(
          'An unexpected error occurred'
        );
      })
    );
  }
}
```

## Validation Pipe Error Handling

```typescript
@Injectable()
export class CustomValidationPipe extends ValidationPipe {
  constructor() {
    super({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors: ValidationError[]) => {
        const messages = errors.map((error) => ({
          field: error.property,
          errors: Object.values(error.constraints || {}),
        }));
        
        return new BadRequestException({
          statusCode: 400,
          error: 'Validation Failed',
          message: 'Input validation failed',
          errors: messages,
        });
      },
    });
  }
}

// Apply globally
app.useGlobalPipes(new CustomValidationPipe());
```

## Database Error Handling

```typescript
@Catch(QueryFailedError)
export class DatabaseExceptionFilter implements ExceptionFilter {
  catch(exception: QueryFailedError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse();
    
    let status = 500;
    let message = 'Database error occurred';
    
    // Handle specific database errors
    if (exception.message.includes('duplicate key')) {
      status = 409;
      message = 'Resource already exists';
    } else if (exception.message.includes('foreign key constraint')) {
      status = 400;
      message = 'Invalid reference to related resource';
    }
    
    response.status(status).json({
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}
```

## Security-Conscious Error Handling

```typescript
@Injectable()
export class SecureErrorHandler {
  handleError(error: Error, context: string): HttpException {
    // Log full error internally
    this.logger.error({
      context,
      error: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
    });
    
    // Return generic error in production
    if (process.env.NODE_ENV === 'production') {
      return new InternalServerErrorException({
        statusCode: 500,
        message: 'An error occurred processing your request',
        errorId: this.generateErrorId(), // For support reference
      });
    }
    
    // Return detailed error in development
    return new InternalServerErrorException({
      statusCode: 500,
      message: error.message,
      stack: error.stack,
    });
  }
  
  private generateErrorId(): string {
    return `ERR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
```

## Monitoring and Alerting

```typescript
@Injectable()
export class ErrorMonitoringService {
  constructor(
    private readonly logger: LoggerService,
    private readonly metricsService: MetricsService,
    private readonly alertingService: AlertingService
  ) {}
  
  async handleCriticalError(error: Error, context: any): Promise<void> {
    // Log error
    this.logger.error(error.message, error.stack, context);
    
    // Update metrics
    this.metricsService.incrementErrorCount(error.constructor.name);
    
    // Send alert for critical errors
    if (this.isCriticalError(error)) {
      await this.alertingService.sendAlert({
        level: 'critical',
        message: `Critical error: ${error.message}`,
        context,
        stack: error.stack,
      });
    }
  }
  
  private isCriticalError(error: Error): boolean {
    const criticalErrors = [
      'DatabaseConnectionError',
      'PaymentProcessingError',
      'AuthenticationError',
    ];
    
    return criticalErrors.includes(error.constructor.name);
  }
}
```

## Best Practices (2024-2025)

### 1. Centralized Error Handling
- Use global exception filters for consistent error responses
- Implement domain-specific exceptions
- Maintain error code catalog

### 2. Structured Logging
- Use JSON format for logs
- Include correlation IDs for request tracing
- Implement log levels appropriately

### 3. Security Considerations
- Never expose sensitive data in error messages
- Sanitize error responses in production
- Log security events separately

### 4. Performance Impact
- Use async logging to avoid blocking
- Implement log rotation
- Consider log aggregation services

## Key Takeaways

1. **Defense in Depth**: Multiple layers of error handling
2. **Information Security**: Don't leak sensitive data in errors
3. **Observability**: Comprehensive logging for debugging
4. **User Experience**: Meaningful error messages for clients
5. **Operational Excellence**: Monitoring and alerting for critical errors

## References

- NestJS Exception Filters Documentation
- Error Handling and Logging Best Practices
- Winston Logger Integration with NestJS
- Production-Ready Error Handling Patterns