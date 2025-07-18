/**
 * Internationalization Configuration
 * Using nestjs-i18n for backend and next-i18next for frontend
 */

export interface I18nConfig {
  defaultLocale: string;
  supportedLocales: string[];
  fallbackLocale: string;
  namespace: string;
  loaderOptions: {
    path: string;
    watch: boolean;
  };
  resolverOptions: {
    cookieName: string;
    headerName: string;
    queryParam: string;
  };
}

export const i18nConfig: I18nConfig = {
  defaultLocale: 'en',
  supportedLocales: ['en', 'zh-CN', 'zh-TW', 'ja', 'ko', 'es', 'fr', 'de', 'ru'],
  fallbackLocale: 'en',
  namespace: 'messages',
  loaderOptions: {
    path: './i18n/',
    watch: true,
  },
  resolverOptions: {
    cookieName: 'locale',
    headerName: 'accept-language',
    queryParam: 'lang',
  },
};

export const localeMapping = {
  'en': {
    name: 'English',
    nativeName: 'English',
    code: 'en',
    direction: 'ltr',
    flag: '🇺🇸',
  },
  'zh-CN': {
    name: 'Chinese (Simplified)',
    nativeName: '简体中文',
    code: 'zh-CN',
    direction: 'ltr',
    flag: '🇨🇳',
  },
  'zh-TW': {
    name: 'Chinese (Traditional)',
    nativeName: '繁體中文',
    code: 'zh-TW',
    direction: 'ltr',
    flag: '🇹🇼',
  },
  'ja': {
    name: 'Japanese',
    nativeName: '日本語',
    code: 'ja',
    direction: 'ltr',
    flag: '🇯🇵',
  },
  'ko': {
    name: 'Korean',
    nativeName: '한국어',
    code: 'ko',
    direction: 'ltr',
    flag: '🇰🇷',
  },
  'es': {
    name: 'Spanish',
    nativeName: 'Español',
    code: 'es',
    direction: 'ltr',
    flag: '🇪🇸',
  },
  'fr': {
    name: 'French',
    nativeName: 'Français',
    code: 'fr',
    direction: 'ltr',
    flag: '🇫🇷',
  },
  'de': {
    name: 'German',
    nativeName: 'Deutsch',
    code: 'de',
    direction: 'ltr',
    flag: '🇩🇪',
  },
  'ru': {
    name: 'Russian',
    nativeName: 'Русский',
    code: 'ru',
    direction: 'ltr',
    flag: '🇷🇺',
  },
} as const;

export type SupportedLocale = keyof typeof localeMapping;
export type LocaleInfo = typeof localeMapping[SupportedLocale];

export const getLocaleInfo = (locale: string): LocaleInfo => {
  return localeMapping[locale as SupportedLocale] || localeMapping.en;
};

export const isValidLocale = (locale: string): locale is SupportedLocale => {
  return Object.keys(localeMapping).includes(locale);
};