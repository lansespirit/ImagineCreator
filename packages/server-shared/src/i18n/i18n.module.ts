import { Module } from '@nestjs/common';
import {
  I18nModule,
  AcceptLanguageResolver,
  QueryResolver,
  HeaderResolver,
  CookieResolver,
} from 'nestjs-i18n';
import { join } from 'path';
import { i18nConfig } from '@imagine-creator/config';

@Module({
  imports: [
    I18nModule.forRoot({
      fallbackLanguage: i18nConfig.fallbackLocale,
      loaderOptions: {
        path: join(__dirname, '../../../i18n/'),
        watch: true,
      },
      resolvers: [
        { use: QueryResolver, options: ['lang'] },
        { use: HeaderResolver, options: ['accept-language'] },
        { use: CookieResolver, options: ['locale'] },
        AcceptLanguageResolver,
      ],
    }),
  ],
  exports: [I18nModule],
})
export class I18nConfigModule {}
