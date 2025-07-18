/**
 * I18n Implementation Guide for ImagineCreator
 * 
 * This guide demonstrates how to implement the i18n system across
 * frontend and backend components when ready for multilingual support.
 */

// ========================
// 1. BACKEND IMPLEMENTATION
// ========================

// Example: User Controller with i18n support
import { Controller, Get, Post, Body, UseGuards, UseInterceptors } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { Locale, LocalizedResponse, I18nCtx } from '@imagine-creator/server-shared/i18n';
import { I18nResponseInterceptor, I18nErrorInterceptor } from '@imagine-creator/server-shared/i18n';
import { I18nGuard, SupportedLocales } from '@imagine-creator/server-shared/i18n';

@Controller('users')
@UseInterceptors(I18nResponseInterceptor, I18nErrorInterceptor)
export class UserController {
  constructor(private readonly i18nService: I18nService) {}

  @Get('profile')
  @UseGuards(I18nGuard)
  @SupportedLocales(['en', 'zh-CN', 'zh-TW', 'ja', 'ko'])
  async getProfile(
    @Locale() locale: string,
    @LocalizedResponse() i18n: any
  ) {
    const user = await this.userService.getProfile();
    
    return {
      user,
      message: i18n.translate('messages.profileLoaded'),
      formattedDate: i18n.formatDate(user.createdAt, {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      locale
    };
  }

  @Post('update')
  async updateProfile(
    @Body() updateDto: UpdateProfileDto,
    @I18nCtx() i18n: I18nContext
  ) {
    try {
      const user = await this.userService.updateProfile(updateDto);
      
      return {
        user,
        message: await i18n.translate('messages.profileUpdateSuccess'),
        success: true
      };
    } catch (error) {
      return {
        error: {
          code: 'PROFILE_UPDATE_FAILED',
          message: await i18n.translate('errors.profileUpdateFailed')
        },
        success: false
      };
    }
  }

  // Example with validation errors
  @Post('validate')
  async validateData(
    @Body() data: any,
    @I18nCtx() i18n: I18nContext
  ) {
    const validationErrors = [];
    
    if (!data.firstName) {
      validationErrors.push({
        field: 'firstName',
        code: 'REQUIRED',
        message: await i18n.translate('forms.firstName.required')
      });
    }
    
    if (!data.email) {
      validationErrors.push({
        field: 'email',
        code: 'REQUIRED',
        message: await i18n.translate('forms.email.required')
      });
    }
    
    if (validationErrors.length > 0) {
      return {
        validationErrors,
        success: false
      };
    }
    
    return {
      message: await i18n.translate('messages.validationSuccess'),
      success: true
    };
  }
}

// ========================
// 2. FRONTEND IMPLEMENTATION
// ========================

// Example: App Layout with i18n provider
import { I18nProvider } from '@imagine-creator/shared/i18n/i18n.context';
import { LanguageSelector } from '@imagine-creator/shared/components/LanguageSelector';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <body>
        <I18nProvider initialLocale="en">
          <header>
            <nav>
              <h1>ImagineCreator</h1>
              <LanguageSelector 
                variant="default" 
                showFlag={true}
                showNativeName={true}
              />
            </nav>
          </header>
          <main>{children}</main>
        </I18nProvider>
      </body>
    </html>
  );
}

// Example: Login Form with i18n
import { useTranslation } from '@imagine-creator/shared/i18n/i18n.context';

export default function LoginForm() {
  const { t } = useTranslation('auth');
  
  return (
    <form>
      <h2>{t('signIn')}</h2>
      
      <div>
        <label>{t('email')}</label>
        <input 
          type="email" 
          placeholder={t('forms.email.placeholder')}
          required
        />
      </div>
      
      <div>
        <label>{t('password')}</label>
        <input 
          type="password" 
          placeholder={t('forms.password.placeholder')}
          required
        />
      </div>
      
      <button type="submit">
        {t('signIn')}
      </button>
    </form>
  );
}

// Example: Dashboard with localized content
import { useI18n } from '@imagine-creator/shared/i18n/i18n.context';

export default function Dashboard() {
  const { t, formatDate, formatCurrency, locale } = useI18n();
  
  const user = {
    name: 'John Doe',
    joinDate: new Date('2023-01-15'),
    credits: 100
  };
  
  return (
    <div>
      <h1>{t('app.dashboard.title')}</h1>
      <p>{t('app.dashboard.welcome')}</p>
      
      <div>
        <h2>{t('navigation.profile')}</h2>
        <p>{t('common.name')}: {user.name}</p>
        <p>{t('auth.joinDate')}: {formatDate(user.joinDate, { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}</p>
        <p>{t('common.credits')}: {formatCurrency(user.credits)}</p>
      </div>
      
      <div>
        <p>{t('common.currentLocale')}: {locale}</p>
      </div>
    </div>
  );
}

// ========================
// 3. VALIDATION WITH I18N
// ========================

// Example: Zod schema with i18n validation messages
import { z } from 'zod';
import { useTranslation } from '@imagine-creator/shared/i18n/i18n.context';

export const useLoginSchema = () => {
  const { t } = useTranslation('forms');
  
  return z.object({
    email: z
      .string()
      .min(1, t('email.required'))
      .email(t('email.invalid')),
    password: z
      .string()
      .min(6, t('password.minLength', { min: 6 }))
      .max(100, t('password.maxLength', { max: 100 }))
  });
};

// ========================
// 4. API INTEGRATION
// ========================

// Example: API client with locale headers
export class ApiClient {
  private baseURL = process.env.NEXT_PUBLIC_API_URL;
  
  async request(endpoint: string, options: RequestInit = {}) {
    const locale = localStorage.getItem('locale') || 'en';
    
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers: {
        'Accept-Language': locale,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    
    const data = await response.json();
    
    // Handle localized error responses
    if (!response.ok) {
      throw new Error(data.error?.message || 'Request failed');
    }
    
    return data;
  }
}

// ========================
// 5. MIDDLEWARE INTEGRATION
// ========================

// Example: Next.js middleware for locale detection
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Check if locale is in the pathname
  const pathname = request.nextUrl.pathname;
  const pathnameIsMissingLocale = supportedLocales.every(
    (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  );
  
  if (pathnameIsMissingLocale) {
    // Detect locale from:
    // 1. Cookie
    // 2. Accept-Language header
    // 3. Default to 'en'
    
    const locale = request.cookies.get('locale')?.value ||
                  request.headers.get('accept-language')?.split(',')[0] ||
                  'en';
    
    // Redirect to localized path
    return NextResponse.redirect(
      new URL(`/${locale}${pathname}`, request.url)
    );
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};

// ========================
// 6. TESTING WITH I18N
// ========================

// Example: Test with i18n context
import { render, screen } from '@testing-library/react';
import { I18nProvider } from '@imagine-creator/shared/i18n/i18n.context';
import LoginForm from './LoginForm';

const renderWithI18n = (ui: React.ReactElement, locale = 'en') => {
  return render(
    <I18nProvider initialLocale={locale}>
      {ui}
    </I18nProvider>
  );
};

describe('LoginForm', () => {
  it('renders in English', () => {
    renderWithI18n(<LoginForm />);
    expect(screen.getByText('Sign In')).toBeInTheDocument();
  });
  
  it('renders in Chinese', () => {
    renderWithI18n(<LoginForm />, 'zh-CN');
    expect(screen.getByText('登录')).toBeInTheDocument();
  });
});

// ========================
// 7. DEPLOYMENT CONSIDERATIONS
// ========================

/**
 * Environment Variables:
 * - NEXT_PUBLIC_DEFAULT_LOCALE=en
 * - NEXT_PUBLIC_SUPPORTED_LOCALES=en,zh-CN,zh-TW,ja,ko,es,fr,de,ru
 * - I18N_FALLBACK_LOCALE=en
 * - I18N_CACHE_TTL=3600
 */

/**
 * Build Process:
 * 1. Translation files are bundled with the application
 * 2. Dynamic imports are used for code splitting by locale
 * 3. SSR support for initial locale detection
 * 4. CDN caching strategies for translation files
 */

/**
 * Performance Optimizations:
 * 1. Lazy loading of translation files
 * 2. Translation caching in localStorage
 * 3. Compression of translation files
 * 4. Tree shaking of unused translations
 */

export default {
  // Configuration object for future implementation
  implementation: {
    backend: {
      framework: 'nestjs-i18n',
      features: ['dynamic-loading', 'validation', 'error-handling'],
      storage: 'json-files',
      fallback: 'en'
    },
    frontend: {
      framework: 'custom-react-context',
      features: ['ssr', 'dynamic-imports', 'locale-detection'],
      storage: 'localStorage + cookies',
      fallback: 'en'
    }
  }
};