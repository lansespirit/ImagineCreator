import { Injectable } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { SupportedLocale } from '@imagine-creator/config';

export interface TranslationOptions {
  args?: Record<string, any>;
  defaultValue?: string;
  locale?: string;
}

export interface I18nContext {
  locale: SupportedLocale;
  fallbackLocale: SupportedLocale;
  namespace?: string;
}

@Injectable()
export class I18nTranslationService {
  constructor(private readonly i18nService: I18nService) {}

  /**
   * Translate a key with optional arguments
   */
  async translate(
    key: string,
    options: TranslationOptions = {},
    context?: I18nContext
  ): Promise<string> {
    const locale = context?.locale || options.locale || 'en';
    
    try {
      return await this.i18nService.translate(key, {
        lang: locale,
        args: options.args,
        defaultValue: options.defaultValue,
      });
    } catch (error) {
      console.warn(`Translation failed for key: ${key}`, error);
      return options.defaultValue || key;
    }
  }

  /**
   * Translate multiple keys at once
   */
  async translateBatch(
    keys: string[],
    options: TranslationOptions = {},
    context?: I18nContext
  ): Promise<Record<string, string>> {
    const translations: Record<string, string> = {};
    
    for (const key of keys) {
      translations[key] = await this.translate(key, options, context);
    }
    
    return translations;
  }

  /**
   * Get localized error message
   */
  async getErrorMessage(
    errorCode: string,
    args?: Record<string, any>,
    locale?: string
  ): Promise<string> {
    return this.translate(`errors.${errorCode}`, { args, locale });
  }

  /**
   * Get localized success message
   */
  async getSuccessMessage(
    messageCode: string,
    args?: Record<string, any>,
    locale?: string
  ): Promise<string> {
    return this.translate(`messages.${messageCode}`, { args, locale });
  }

  /**
   * Get localized validation message
   */
  async getValidationMessage(
    validationCode: string,
    args?: Record<string, any>,
    locale?: string
  ): Promise<string> {
    return this.translate(`validation.${validationCode}`, { args, locale });
  }

  /**
   * Get available locales
   */
  getAvailableLocales(): string[] {
    return this.i18nService.getSupportedLanguages();
  }

  /**
   * Format currency based on locale
   */
  formatCurrency(
    amount: number,
    currency: string = 'USD',
    locale: string = 'en'
  ): string {
    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currency,
      }).format(amount);
    } catch (error) {
      // Fallback to USD format
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(amount);
    }
  }

  /**
   * Format date based on locale
   */
  formatDate(
    date: Date,
    locale: string = 'en',
    options: Intl.DateTimeFormatOptions = {}
  ): string {
    try {
      return new Intl.DateTimeFormat(locale, options).format(date);
    } catch (error) {
      // Fallback to English format
      return new Intl.DateTimeFormat('en-US', options).format(date);
    }
  }

  /**
   * Format number based on locale
   */
  formatNumber(
    number: number,
    locale: string = 'en',
    options: Intl.NumberFormatOptions = {}
  ): string {
    try {
      return new Intl.NumberFormat(locale, options).format(number);
    } catch (error) {
      // Fallback to English format
      return new Intl.NumberFormat('en-US', options).format(number);
    }
  }
}