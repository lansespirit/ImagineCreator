import { z } from 'zod';
import { Logger } from '@nestjs/common';

/**
 * Environment validation utility with comprehensive error handling
 * 环境变量验证工具，包含全面的错误处理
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
      this.logConfigSummary(validatedEnv, serviceName);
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
    errorMessages.push('Refer to .env.example for required variables.');

    const fullErrorMessage = errorMessages.join('\n');

    this.logger.error(fullErrorMessage);

    throw new EnvironmentValidationError(fullErrorMessage, missingVariables, invalidVariables);
  }

  /**
   * Log configuration summary (without sensitive data)
   * 记录配置摘要（不包含敏感数据）
   */
  private static logConfigSummary(config: any, serviceName: string): void {
    const summary: Record<string, any> = {};

    Object.keys(config).forEach(key => {
      if (this.isSensitiveKey(key)) {
        summary[key] = '***';
      } else {
        summary[key] = config[key];
      }
    });

    this.logger.debug(`Configuration summary for ${serviceName}:`, summary);
  }

  /**
   * Check if a configuration key contains sensitive information
   * 检查配置键是否包含敏感信息
   */
  private static isSensitiveKey(key: string): boolean {
    const sensitivePatterns = [/password/i, /secret/i, /key$/i, /token/i, /credential/i, /auth/i];

    return sensitivePatterns.some(pattern => pattern.test(key));
  }

  /**
   * Generate .env.example content from schema
   * 从模式生成 .env.example 内容
   */
  static generateEnvExample<T extends z.ZodSchema>(
    schema: T,
    comments?: Record<string, string>
  ): string {
    const shape = (schema as any)._def.shape();
    const lines: string[] = [];

    lines.push('# Environment Configuration');
    lines.push('# Copy this file to .env and fill in the actual values');
    lines.push('');

    Object.keys(shape).forEach(key => {
      const fieldSchema = shape[key];

      // Add comment if provided
      if (comments?.[key]) {
        lines.push(`# ${comments[key]}`);
      }

      // Generate example value based on schema type
      const exampleValue = this.generateExampleValue(fieldSchema, key);
      lines.push(`${key}=${exampleValue}`);
      lines.push('');
    });

    return lines.join('\n');
  }

  /**
   * Generate example value for a schema field
   * 为模式字段生成示例值
   */
  private static generateExampleValue(fieldSchema: any, key: string): string {
    const def = fieldSchema._def;

    // Handle optional fields
    if (def.typeName === 'ZodOptional') {
      return `# Optional: ${this.generateExampleValue(def.innerType, key)}`;
    }

    // Handle default values
    if (def.defaultValue !== undefined) {
      return def.defaultValue().toString();
    }

    // Handle enums
    if (def.typeName === 'ZodEnum') {
      return def.values[0];
    }

    // Handle coercion (numbers)
    if (
      def.typeName === 'ZodNumber' ||
      (def.typeName === 'ZodEffects' && def.schema._def.typeName === 'ZodNumber')
    ) {
      if (key.toLowerCase().includes('port')) return '3000';
      return '0';
    }

    // Handle strings
    if (def.typeName === 'ZodString') {
      if (key.toLowerCase().includes('secret') || key.toLowerCase().includes('password')) {
        return 'your-secret-key-here';
      }
      if (key.toLowerCase().includes('url') || key.toLowerCase().includes('host')) {
        return 'localhost';
      }
      if (key.toLowerCase().includes('name')) {
        return 'example-name';
      }
      return 'example-value';
    }

    return 'example-value';
  }
}
