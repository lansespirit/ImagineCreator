/**
 * I18n Configuration for Future Implementation
 * 
 * This configuration will be used when implementing multilingual support.
 * Currently, the application uses English as the default and only language.
 */

export interface I18nImplementationConfig {
  enabled: boolean;
  defaultLocale: string;
  supportedLocales: string[];
  fallbackLocale: string;
  detection: {
    order: string[];
    caches: string[];
    lookupCookie: string;
    lookupHeader: string;
    lookupQuery: string;
    lookupLocalStorage: string;
    lookupFromPathIndex: number;
    lookupFromSubdomainIndex: number;
  };
  backend: {
    loadPath: string;
    addPath: string;
    allowMultiLoading: boolean;
    crossDomain: boolean;
  };
  frontend: {
    loadPath: string;
    contextSeparator: string;
    keySeparator: string;
    pluralSeparator: string;
    nsSeparator: string;
    returnObjects: boolean;
    returnEmptyString: boolean;
    returnNull: boolean;
    joinArrays: string;
    interpolation: {
      escapeValue: boolean;
      format: (value: any, format: string, lng: string) => string;
    };
  };
  cache: {
    enabled: boolean;
    ttl: number;
    maxSize: number;
    strategy: 'memory' | 'redis' | 'filesystem';
  };
  validation: {
    enabled: boolean;
    strict: boolean;
    reportMissing: boolean;
    reportMissingKey: boolean;
  };
  performance: {
    lazyLoad: boolean;
    preloadLocales: string[];
    chunkSize: number;
    compression: boolean;
    cacheTranslations: boolean;
  };
}

/**
 * Configuration for when i18n is implemented
 */
export const i18nImplementationConfig: I18nImplementationConfig = {
  enabled: false, // Currently disabled - English only
  defaultLocale: 'en',
  supportedLocales: [
    'en',    // English
    'zh-CN', // Chinese Simplified
    'zh-TW', // Chinese Traditional
    'ja',    // Japanese
    'ko',    // Korean
    'es',    // Spanish
    'fr',    // French
    'de',    // German
    'ru',    // Russian
  ],
  fallbackLocale: 'en',
  
  detection: {
    order: ['query', 'cookie', 'header', 'localStorage', 'path', 'subdomain'],
    caches: ['localStorage', 'cookie'],
    lookupCookie: 'locale',
    lookupHeader: 'accept-language',
    lookupQuery: 'lang',
    lookupLocalStorage: 'locale',
    lookupFromPathIndex: 0,
    lookupFromSubdomainIndex: 0,
  },
  
  backend: {
    loadPath: '/i18n/{{lng}}.json',
    addPath: '/i18n/add/{{lng}}',
    allowMultiLoading: true,
    crossDomain: true,
  },
  
  frontend: {
    loadPath: '/i18n/{{lng}}.json',
    contextSeparator: '_',
    keySeparator: '.',
    pluralSeparator: '_',
    nsSeparator: ':',
    returnObjects: true,
    returnEmptyString: false,
    returnNull: false,
    joinArrays: ' ',
    interpolation: {
      escapeValue: false,
      format: (value: any, format: string, lng: string) => {
        if (format === 'uppercase') return value.toUpperCase();
        if (format === 'lowercase') return value.toLowerCase();
        if (format === 'currency') {
          return new Intl.NumberFormat(lng, {
            style: 'currency',
            currency: 'USD'
          }).format(value);
        }
        if (format === 'date') {
          return new Intl.DateTimeFormat(lng).format(new Date(value));
        }
        return value;
      }
    },
  },
  
  cache: {
    enabled: true,
    ttl: 3600, // 1 hour
    maxSize: 1000,
    strategy: 'memory',
  },
  
  validation: {
    enabled: true,
    strict: false,
    reportMissing: true,
    reportMissingKey: true,
  },
  
  performance: {
    lazyLoad: true,
    preloadLocales: ['en'],
    chunkSize: 1000,
    compression: true,
    cacheTranslations: true,
  },
};

/**
 * Current configuration (English only)
 */
export const currentI18nConfig = {
  enabled: false,
  defaultLocale: 'en',
  supportedLocales: ['en'],
  fallbackLocale: 'en',
  
  // Messages for future implementation
  messages: {
    implementation: {
      whenEnabled: 'When enabled, this system will support full multilingual capabilities',
      currentState: 'Currently running in English-only mode',
      futureFeatures: [
        'Dynamic locale switching',
        'Server-side locale detection',
        'Localized validation messages',
        'Currency and date formatting',
        'RTL language support preparation',
        'Translation management workflow'
      ]
    }
  }
};

/**
 * Feature flags for gradual rollout
 */
export const i18nFeatureFlags = {
  enableLocaleDetection: false,
  enableLanguageSelector: false,
  enableLocalizedValidation: false,
  enableLocalizedErrors: false,
  enableLocalizedDates: false,
  enableLocalizedCurrency: false,
  enableRTLSupport: false,
  enableTranslationManagement: false,
  enableA11ySupport: false,
  enableSEOOptimization: false,
};

/**
 * Migration plan for implementing i18n
 */
export const i18nMigrationPlan = {
  phases: [
    {
      phase: 1,
      name: 'Infrastructure Setup',
      tasks: [
        'Install and configure nestjs-i18n',
        'Set up translation file structure',
        'Implement basic locale detection',
        'Add language selector component'
      ],
      duration: '1-2 weeks',
      priority: 'high'
    },
    {
      phase: 2,
      name: 'Content Translation',
      tasks: [
        'Extract hardcoded strings to translation files',
        'Translate UI components',
        'Localize validation messages',
        'Translate error messages'
      ],
      duration: '2-3 weeks',
      priority: 'high'
    },
    {
      phase: 3,
      name: 'Advanced Features',
      tasks: [
        'Implement date/currency formatting',
        'Add RTL language support',
        'Optimize performance',
        'Add translation management tools'
      ],
      duration: '1-2 weeks',
      priority: 'medium'
    },
    {
      phase: 4,
      name: 'Testing & Optimization',
      tasks: [
        'Write comprehensive tests',
        'Performance optimization',
        'SEO optimization for multilingual content',
        'User acceptance testing'
      ],
      duration: '1 week',
      priority: 'medium'
    }
  ],
  totalEstimatedTime: '5-8 weeks',
  prerequisites: [
    'Stable English version',
    'Translation resources available',
    'Design system updates for text expansion',
    'Performance monitoring setup'
  ]
};

export default {
  implementation: i18nImplementationConfig,
  current: currentI18nConfig,
  features: i18nFeatureFlags,
  migration: i18nMigrationPlan
};