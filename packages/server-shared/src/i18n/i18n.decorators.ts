import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { I18nContext } from 'nestjs-i18n';

/**
 * Decorator to get the current locale from the request
 */
export const Locale = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const i18n = I18nContext.current(ctx);
    return i18n?.lang || 'en';
  },
);

/**
 * Decorator to get the I18n context
 */
export const I18nCtx = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): I18nContext => {
    return I18nContext.current(ctx);
  },
);

/**
 * Decorator to get a specific translation
 */
export const Translate = createParamDecorator(
  (key: string, ctx: ExecutionContext): string => {
    const i18n = I18nContext.current(ctx);
    return i18n?.translate(key) || key;
  },
);

/**
 * Decorator for localized responses
 */
export const LocalizedResponse = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const i18n = I18nContext.current(ctx);
    const locale = i18n?.lang || 'en';
    
    return {
      locale,
      translate: (key: string, args?: any) => i18n?.translate(key, { args }) || key,
      formatDate: (date: Date, options?: Intl.DateTimeFormatOptions) => {
        return new Intl.DateTimeFormat(locale, options).format(date);
      },
      formatCurrency: (amount: number, currency = 'USD') => {
        return new Intl.NumberFormat(locale, {
          style: 'currency',
          currency,
        }).format(amount);
      },
      formatNumber: (number: number, options?: Intl.NumberFormatOptions) => {
        return new Intl.NumberFormat(locale, options).format(number);
      },
    };
  },
);