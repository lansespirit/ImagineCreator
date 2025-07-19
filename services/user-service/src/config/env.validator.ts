import { z } from 'zod';
import { Logger } from '@nestjs/common';

/**
 * Environment validation utility for user service
 * 用户服务环境变量验证工具
 */

export class EnvironmentValidationError extends Error {
  constructor(
    message: string,
    public readonly missingVariables: string[],
    public readonly invalidVariables: Array<{ key: string; error: string }>
  ) {
    super(message);
    this.name = 'EnvironmentValidationError';
  }
}

/**
 * Validates environment variables using Zod schema
 * 使用Zod模式验证环境变量
 */
export class EnvironmentValidator {
  private static readonly logger = new Logger('EnvironmentValidator');

  /**
   * Validate environment variables and return typed configuration
   * 验证环境变量并返回类型化配置
   */
  static validate<T extends z.ZodSchema>(
    schema: T,
    env: Record<string, string | undefined> = process.env,
    serviceName?: string
  ): z.infer<T> {
    const parseResult = schema.safeParse(env);

    if (!parseResult.success) {
      this.handleValidationError(parseResult.error, serviceName);
    }

    const validatedEnv = parseResult.data as z.infer<T>;

    if (serviceName) {
      this.logger.log(`✅ Environment validation successful for ${serviceName}`);
    }

    return validatedEnv;
  }

  /**
   * Handle validation errors with detailed logging
   * 处理验证错误，包含详细日志
   */
  private static handleValidationError(error: z.ZodError, serviceName?: string): never {
    const missingVariables: string[] = [];
    const invalidVariables: Array<{ key: string; error: string }> = [];

    error.issues.forEach(issue => {
      const path = issue.path.join('.');

      if (issue.code === 'invalid_type' && (issue as any).received === 'undefined') {
        missingVariables.push(path);
      } else {
        invalidVariables.push({
          key: path,
          error: issue.message,
        });
      }
    });

    // Create detailed error message
    const errorMessages: string[] = [];

    if (serviceName) {
      errorMessages.push(`❌ Environment validation failed for ${serviceName}`);
    } else {
      errorMessages.push(`❌ Environment validation failed`);
    }

    if (missingVariables.length > 0) {
      errorMessages.push(`Missing required variables: ${missingVariables.join(', ')}`);
    }

    if (invalidVariables.length > 0) {
      errorMessages.push('Invalid variable values:');
      invalidVariables.forEach(({ key, error }) => {
        errorMessages.push(`  - ${key}: ${error}`);
      });
    }

    errorMessages.push('');
    errorMessages.push('Please check your .env file or environment configuration.');

    const fullErrorMessage = errorMessages.join('\n');

    this.logger.error(fullErrorMessage);

    throw new EnvironmentValidationError(fullErrorMessage, missingVariables, invalidVariables);
  }
}
