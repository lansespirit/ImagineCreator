import { Injectable } from '@nestjs/common';
import { LoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppConfig } from '../config/app.config';

export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug',
  VERBOSE = 'verbose',
}

export interface LogMetadata {
  userId?: string;
  requestId?: string;
  correlationId?: string;
  userAgent?: string;
  ip?: string;
  method?: string;
  url?: string;
  statusCode?: number;
  responseTime?: number;
  timestamp?: string;
  stack?: string | undefined;
  [key: string]: unknown;
}

@Injectable()
export class CustomLoggerService implements LoggerService {
  private readonly serviceName: string;
  private readonly logLevel: LogLevel;
  private readonly enableColors: boolean;
  private readonly enableTimestamp: boolean;

  constructor(configService: ConfigService<AppConfig>) {
    this.serviceName = configService.get('serviceName') ?? 'user-service';
    this.logLevel = (
      configService.get('nodeEnv') === 'production'
        ? LogLevel.INFO
        : LogLevel.DEBUG
    ) as LogLevel;
    this.enableColors = configService.get('nodeEnv') !== 'production';
    this.enableTimestamp = true;
  }

  private shouldLog(level: LogLevel): boolean {
    const levels = [
      LogLevel.ERROR,
      LogLevel.WARN,
      LogLevel.INFO,
      LogLevel.DEBUG,
      LogLevel.VERBOSE,
    ];
    return levels.indexOf(level) <= levels.indexOf(this.logLevel);
  }

  private formatMessage(
    level: LogLevel,
    message: string,
    context?: string,
    metadata?: LogMetadata
  ): string {
    const timestamp = this.enableTimestamp ? new Date().toISOString() : '';
    const contextStr = context ? `[${context}]` : '';
    const serviceStr = `[${this.serviceName}]`;
    const levelStr = `[${level.toUpperCase()}]`;

    let formattedMessage = `${timestamp} ${levelStr} ${serviceStr} ${contextStr} ${message}`;

    if (metadata && Object.keys(metadata).length > 0) {
      formattedMessage += ` ${JSON.stringify(metadata)}`;
    }

    return formattedMessage;
  }

  private logWithColor(level: LogLevel, message: string): void {
    if (!this.enableColors) {
      // eslint-disable-next-line no-console
      console.log(message);
      return;
    }

    const colors = {
      [LogLevel.ERROR]: '\x1b[31m', // Red
      [LogLevel.WARN]: '\x1b[33m', // Yellow
      [LogLevel.INFO]: '\x1b[36m', // Cyan
      [LogLevel.DEBUG]: '\x1b[35m', // Magenta
      [LogLevel.VERBOSE]: '\x1b[37m', // White
    };

    const reset = '\x1b[0m';
    const colorCode = colors[level] || '';

    // eslint-disable-next-line no-console
    console.log(`${colorCode}${message}${reset}`);
  }

  log(message: string, context?: string, metadata?: LogMetadata): void {
    if (!this.shouldLog(LogLevel.INFO)) {
      return;
    }

    const formattedMessage = this.formatMessage(
      LogLevel.INFO,
      message,
      context,
      metadata
    );
    this.logWithColor(LogLevel.INFO, formattedMessage);
  }

  error(
    message: string,
    trace?: string,
    context?: string,
    metadata?: LogMetadata
  ): void {
    if (!this.shouldLog(LogLevel.ERROR)) {
      return;
    }

    const errorMetadata = { ...metadata, stack: trace };
    const formattedMessage = this.formatMessage(
      LogLevel.ERROR,
      message,
      context,
      errorMetadata
    );
    this.logWithColor(LogLevel.ERROR, formattedMessage);
  }

  warn(message: string, context?: string, metadata?: LogMetadata): void {
    if (!this.shouldLog(LogLevel.WARN)) {
      return;
    }

    const formattedMessage = this.formatMessage(
      LogLevel.WARN,
      message,
      context,
      metadata
    );
    this.logWithColor(LogLevel.WARN, formattedMessage);
  }

  debug(message: string, context?: string, metadata?: LogMetadata): void {
    if (!this.shouldLog(LogLevel.DEBUG)) {
      return;
    }

    const formattedMessage = this.formatMessage(
      LogLevel.DEBUG,
      message,
      context,
      metadata
    );
    this.logWithColor(LogLevel.DEBUG, formattedMessage);
  }

  verbose(message: string, context?: string, metadata?: LogMetadata): void {
    if (!this.shouldLog(LogLevel.VERBOSE)) {
      return;
    }

    const formattedMessage = this.formatMessage(
      LogLevel.VERBOSE,
      message,
      context,
      metadata
    );
    this.logWithColor(LogLevel.VERBOSE, formattedMessage);
  }

  // Enhanced logging methods
  logRequest(metadata: LogMetadata): void {
    this.log('Incoming request', 'HTTP', metadata);
  }

  logResponse(metadata: LogMetadata): void {
    this.log('Outgoing response', 'HTTP', metadata);
  }

  logDatabase(message: string, metadata?: LogMetadata): void {
    this.debug(message, 'Database', metadata);
  }

  logAuth(message: string, metadata?: LogMetadata): void {
    this.log(message, 'Auth', metadata);
  }

  logSecurity(message: string, metadata?: LogMetadata): void {
    this.warn(message, 'Security', metadata);
  }
}
