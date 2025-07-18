import { createContext, useContext, useEffect, useState } from 'react';
import { SupportedLocale, getLocaleInfo, isValidLocale } from '@imagine-creator/config';

interface I18nContextType {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  t: (key: string, params?: Record<string, any>) => string;
  formatDate: (date: Date, options?: Intl.DateTimeFormatOptions) => string;
  formatCurrency: (amount: number, currency?: string) => string;
  formatNumber: (number: number, options?: Intl.NumberFormatOptions) => string;
  isRTL: boolean;
  localeInfo: ReturnType<typeof getLocaleInfo>;
  availableLocales: SupportedLocale[];
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};

interface I18nProviderProps {
  children: React.ReactNode;
  initialLocale?: SupportedLocale;
  translations?: Record<string, any>;
}

export const I18nProvider: React.FC<I18nProviderProps> = ({
  children,
  initialLocale = 'en',
  translations = {},
}) => {
  const [locale, setLocaleState] = useState<SupportedLocale>(initialLocale);
  const [currentTranslations, setCurrentTranslations] = useState(translations);

  // Load translations for the current locale
  useEffect(() => {
    const loadTranslations = async () => {
      try {
        // Dynamic import for translations
        const translationModule = await import(`../../i18n/${locale}.json`);
        setCurrentTranslations(translationModule.default || translationModule);
      } catch (error) {
        console.warn(`Failed to load translations for locale: ${locale}`, error);
        // Fallback to English if locale file doesn't exist
        if (locale !== 'en') {
          try {
            const fallbackModule = await import(`../../i18n/en.json`);
            setCurrentTranslations(fallbackModule.default || fallbackModule);
          } catch (fallbackError) {
            console.error('Failed to load fallback translations', fallbackError);
          }
        }
      }
    };

    loadTranslations();
  }, [locale]);

  const setLocale = (newLocale: SupportedLocale) => {
    if (isValidLocale(newLocale)) {
      setLocaleState(newLocale);
      
      // Save to localStorage
      localStorage.setItem('locale', newLocale);
      
      // Save to cookie
      document.cookie = `locale=${newLocale}; path=/; max-age=31536000; SameSite=Strict`;
      
      // Update document language
      document.documentElement.lang = newLocale;
      
      // Update document direction
      const localeInfo = getLocaleInfo(newLocale);
      document.documentElement.dir = localeInfo.direction;
    }
  };

  const t = (key: string, params: Record<string, any> = {}): string => {
    const keys = key.split('.');
    let value: any = currentTranslations;
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        // Return the key if translation is not found
        console.warn(`Translation not found for key: ${key}`);
        return key;
      }
    }
    
    if (typeof value !== 'string') {
      console.warn(`Translation value is not a string for key: ${key}`);
      return key;
    }
    
    // Replace parameters in the translation
    return value.replace(/\\{\\{(\\w+)\\}\\}/g, (match, paramName) => {
      return params[paramName] ?? match;
    });
  };

  const formatDate = (
    date: Date,
    options: Intl.DateTimeFormatOptions = {}
  ): string => {
    try {
      return new Intl.DateTimeFormat(locale, options).format(date);
    } catch (error) {
      // Fallback to English format
      return new Intl.DateTimeFormat('en-US', options).format(date);
    }
  };

  const formatCurrency = (
    amount: number,
    currency: string = 'USD'
  ): string => {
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
  };

  const formatNumber = (
    number: number,
    options: Intl.NumberFormatOptions = {}
  ): string => {
    try {
      return new Intl.NumberFormat(locale, options).format(number);
    } catch (error) {
      // Fallback to English format
      return new Intl.NumberFormat('en-US', options).format(number);
    }
  };

  const localeInfo = getLocaleInfo(locale);
  const isRTL = localeInfo.direction === 'rtl';

  const availableLocales: SupportedLocale[] = [
    'en', 'zh-CN', 'zh-TW', 'ja', 'ko', 'es', 'fr', 'de', 'ru'
  ];

  const value: I18nContextType = {
    locale,
    setLocale,
    t,
    formatDate,
    formatCurrency,
    formatNumber,
    isRTL,
    localeInfo,
    availableLocales,
  };

  return (
    <I18nContext.Provider value={value}>
      {children}
    </I18nContext.Provider>
  );
};

// Translation hook with key validation
export const useTranslation = (namespace?: string) => {
  const { t, locale, localeInfo } = useI18n();
  
  const translate = (key: string, params?: Record<string, any>) => {
    const fullKey = namespace ? `${namespace}.${key}` : key;
    return t(fullKey, params);
  };
  
  return {
    t: translate,
    locale,
    localeInfo,
  };
};

// Component for conditional rendering based on locale
export const LocaleConditional: React.FC<{
  locales: SupportedLocale[];
  children: React.ReactNode;
}> = ({ locales, children }) => {
  const { locale } = useI18n();
  
  if (locales.includes(locale)) {
    return <>{children}</>;
  }
  
  return null;
};

// Component for fallback content when translation is missing
export const TranslationFallback: React.FC<{
  fallback: React.ReactNode;
  children: React.ReactNode;
}> = ({ fallback, children }) => {
  try {
    return <>{children}</>;
  } catch (error) {
    return <>{fallback}</>;
  }
};