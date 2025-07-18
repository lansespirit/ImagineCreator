import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { 
  User, 
  Category, 
  PromptTemplate, 
  PromptEmbedding, 
  GenerationTask, 
  GeneratedImage, 
  UserSession 
} from '@imagine-creator/database';
import {
  AppConfig,
  appConfigFactory,
  configValidationSchema,
} from './config/app.config';
import databaseConfig from './config/database.config';
import { CustomLoggerService } from './loggers/logger.config';
import { LoggingInterceptor } from './interceptors/logging.interceptor';
import { HealthController } from './controllers/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfigFactory, databaseConfig],
      validationSchema: configValidationSchema,
      validationOptions: {
        allowUnknown: true,
        abortEarly: true,
      },
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => configService.get('database')!,
    }),
    TypeOrmModule.forFeature([
      User,
      Category,
      PromptTemplate,
      PromptEmbedding,
      GenerationTask,
      GeneratedImage,
      UserSession,
    ]),
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<AppConfig>) => {
        const jwtConfig = configService.get('jwt', { infer: true })!;
        return {
          secret: jwtConfig.secret,
          signOptions: {
            expiresIn: jwtConfig.expiresIn,
            issuer: configService.get('serviceName'),
            audience: 'imagine-creator',
          },
        };
      },
    }),
  ],
  controllers: [UserController, HealthController],
  providers: [
    UserService,
    LocalStrategy,
    JwtStrategy,
    CustomLoggerService,
    LoggingInterceptor,
  ],
  exports: [UserService, CustomLoggerService],
})
export class UserModule {}
