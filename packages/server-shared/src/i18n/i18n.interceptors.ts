import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { I18nContext } from 'nestjs-i18n';

export interface LocalizedResponse<T = any> {
  data: T;
  message?: string;
  locale: string;
  timestamp: string;
}

@Injectable()
export class I18nResponseInterceptor<T> implements NestInterceptor<T, LocalizedResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<LocalizedResponse<T>> {
    const i18n = I18nContext.current(context);
    const locale = i18n?.lang || 'en';
    
    return next.handle().pipe(
      map((data) => ({
        data,
        locale,
        timestamp: new Date().toISOString(),
        ...(data?.message && {
          message: i18n?.translate(data.message) || data.message,
        }),
      })),
    );
  }
}

@Injectable()
export class I18nErrorInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const i18n = I18nContext.current(context);
    
    return next.handle().pipe(
      map((data) => {
        if (data?.error) {
          const errorMessage = i18n?.translate(`errors.${data.error.code}`) || data.error.message;
          return {
            ...data,
            error: {
              ...data.error,
              message: errorMessage,
            },
          };
        }
        return data;
      }),
    );
  }
}

@Injectable()
export class I18nValidationInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const i18n = I18nContext.current(context);
    
    return next.handle().pipe(
      map((data) => {
        if (data?.validationErrors) {
          const localizedErrors = data.validationErrors.map((error: any) => ({
            ...error,
            message: i18n?.translate(`validation.${error.code}`, { args: error.args }) || error.message,
          }));
          
          return {
            ...data,
            validationErrors: localizedErrors,
          };
        }
        return data;
      }),
    );
  }
}