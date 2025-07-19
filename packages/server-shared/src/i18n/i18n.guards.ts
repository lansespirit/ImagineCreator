import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { I18nContext } from 'nestjs-i18n';
import { isValidLocale, SupportedLocale } from '@imagine-creator/config';

export const SUPPORTED_LOCALES_KEY = 'supportedLocales';

/**
 * Decorator to specify supported locales for a route
 */
export const SupportedLocales = (locales: SupportedLocale[]) => {
  return Reflector.createDecorator<SupportedLocale[]>({
    key: SUPPORTED_LOCALES_KEY,
    value: locales,
  });
};

@Injectable()
export class I18nGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const supportedLocales = this.reflector.getAllAndOverride<SupportedLocale[]>(
      SUPPORTED_LOCALES_KEY,
      [context.getHandler(), context.getClass()]
    );

    // If no specific locales are required, allow all
    if (!supportedLocales || supportedLocales.length === 0) {
      return true;
    }

    const i18n = I18nContext.current(context);
    const currentLocale = i18n?.lang;

    // Check if current locale is supported
    if (!currentLocale || !isValidLocale(currentLocale)) {
      return false;
    }

    return supportedLocales.includes(currentLocale as SupportedLocale);
  }
}

@Injectable()
export class LocaleValidationGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const i18n = I18nContext.current(context);
    const locale = i18n?.lang;

    // Validate locale format
    if (!locale || !isValidLocale(locale)) {
      // Set default locale if invalid
      request.locale = 'en';
      return true;
    }

    request.locale = locale;
    return true;
  }
}

@Injectable()
export class RegionRestrictedGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const restrictedRegions = this.reflector.get<string[]>(
      'restrictedRegions',
      context.getHandler()
    );

    if (!restrictedRegions || restrictedRegions.length === 0) {
      return true;
    }

    const i18n = I18nContext.current(context);
    const locale = i18n?.lang;

    // Check if current locale is from a restricted region
    const regionCode = this.getRegionFromLocale(locale);

    return !restrictedRegions.includes(regionCode);
  }

  private getRegionFromLocale(locale: string): string {
    const regionMapping: Record<string, string> = {
      en: 'US',
      'zh-CN': 'CN',
      'zh-TW': 'TW',
      ja: 'JP',
      ko: 'KR',
      es: 'ES',
      fr: 'FR',
      de: 'DE',
      ru: 'RU',
    };

    return regionMapping[locale] || 'US';
  }
}

/**
 * Decorator to restrict access from certain regions
 */
export const RestrictedRegions = (regions: string[]) => {
  return Reflector.createDecorator<string[]>({ key: 'restrictedRegions', value: regions });
};
