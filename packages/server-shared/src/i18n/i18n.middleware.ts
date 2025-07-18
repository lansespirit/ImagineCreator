import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { I18nService } from 'nestjs-i18n';
import { isValidLocale, i18nConfig } from '@imagine-creator/config';

export interface I18nRequest extends Request {
  locale?: string;
  i18n?: {
    locale: string;
    translate: (key: string, options?: any) => Promise<string>;
  };
}

@Injectable()
export class I18nMiddleware implements NestMiddleware {
  constructor(private readonly i18nService: I18nService) {}

  use(req: I18nRequest, res: Response, next: NextFunction) {
    // Priority order for locale detection:
    // 1. Query parameter (?lang=en)
    // 2. Cookie (locale=en)
    // 3. Accept-Language header
    // 4. Default locale

    let locale = this.detectLocale(req);
    
    // Validate and set locale
    if (!isValidLocale(locale)) {
      locale = i18nConfig.defaultLocale;
    }

    // Set locale in request
    req.locale = locale;
    
    // Set locale in response headers
    res.setHeader('Content-Language', locale);
    
    // Set locale cookie if not present
    if (!req.cookies?.locale) {
      res.cookie('locale', locale, {
        maxAge: 365 * 24 * 60 * 60 * 1000, // 1 year
        httpOnly: false, // Allow client-side access
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
      });
    }

    // Add i18n helper to request
    req.i18n = {
      locale,
      translate: async (key: string, options?: any) => {
        return this.i18nService.translate(key, {
          lang: locale,
          ...options,
        });
      },
    };

    next();
  }

  private detectLocale(req: I18nRequest): string {
    // 1. Query parameter
    const queryLang = req.query.lang as string;
    if (queryLang && isValidLocale(queryLang)) {
      return queryLang;
    }

    // 2. Cookie
    const cookieLocale = req.cookies?.locale;
    if (cookieLocale && isValidLocale(cookieLocale)) {
      return cookieLocale;
    }

    // 3. Accept-Language header
    const acceptLanguage = req.headers['accept-language'];
    if (acceptLanguage) {
      const preferredLocale = this.parseAcceptLanguage(acceptLanguage);
      if (preferredLocale && isValidLocale(preferredLocale)) {
        return preferredLocale;
      }
    }

    // 4. Default locale
    return i18nConfig.defaultLocale;
  }

  private parseAcceptLanguage(acceptLanguage: string): string | null {
    const languages = acceptLanguage
      .split(',')
      .map(lang => {
        const [locale, q = '1'] = lang.trim().split(';q=');
        return {
          locale: locale.trim(),
          quality: parseFloat(q),
        };
      })
      .sort((a, b) => b.quality - a.quality);

    for (const lang of languages) {
      // Check exact match first
      if (isValidLocale(lang.locale)) {
        return lang.locale;
      }
      
      // Check language part only (e.g., 'en' from 'en-US')
      const langPart = lang.locale.split('-')[0];
      if (isValidLocale(langPart)) {
        return langPart;
      }
      
      // Check with country code mapping
      const mappedLocale = this.mapLanguageToSupportedLocale(lang.locale);
      if (mappedLocale) {
        return mappedLocale;
      }
    }

    return null;
  }

  private mapLanguageToSupportedLocale(language: string): string | null {
    const mappings: Record<string, string> = {
      'en-US': 'en',
      'en-GB': 'en',
      'zh-Hans': 'zh-CN',
      'zh-Hant': 'zh-TW',
      'zh-HK': 'zh-TW',
      'zh-SG': 'zh-CN',
      'ja-JP': 'ja',
      'ko-KR': 'ko',
      'es-ES': 'es',
      'es-MX': 'es',
      'fr-FR': 'fr',
      'fr-CA': 'fr',
      'de-DE': 'de',
      'de-AT': 'de',
      'ru-RU': 'ru',
    };

    return mappings[language] || null;
  }
}