import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { APP_GUARD } from '@nestjs/core';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TemplateModule } from './modules/template.module';
import { CategoryModule } from './modules/category.module';
import { IntelligentSearchModule } from './modules/intelligent-search.module';
import { HealthController } from './controllers/health.controller';
import { JwtStrategy } from './auth/jwt.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import appConfig, { AppConfig } from './config/app.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig],
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService<{ app: AppConfig }>) => {
        const dbConfig = configService.get('app.database', { infer: true });
        if (!dbConfig) {
          throw new Error('Database configuration is required');
        }
        return dbConfig;
      },
      inject: [ConfigService],
    }),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService<{ app: AppConfig }>) => {
        const jwtConfig = configService.get('app.jwt', { infer: true });
        if (!jwtConfig) {
          throw new Error('JWT configuration is required');
        }
        return {
          secret: jwtConfig.secret,
          signOptions: { expiresIn: jwtConfig.expiresIn },
        };
      },
      inject: [ConfigService],
    }),
    TemplateModule,
    CategoryModule,
    IntelligentSearchModule,
  ],
  controllers: [AppController, HealthController],
  providers: [
    AppService,
    JwtStrategy,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
