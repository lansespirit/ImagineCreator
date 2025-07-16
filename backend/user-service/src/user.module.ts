import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { User } from '@shared/index';
import {
  AppConfig,
  appConfigFactory,
  configValidationSchema,
} from './config/app.config';
import { CustomLoggerService } from './loggers/logger.config';
import { LoggingInterceptor } from './interceptors/logging.interceptor';
import { HealthController } from './controllers/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfigFactory],
      validationSchema: configValidationSchema,
      validationOptions: {
        allowUnknown: true,
        abortEarly: true,
      },
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<AppConfig>) => {
        const dbConfig = configService.get('database', { infer: true })!;
        return {
          type: 'postgres' as const,
          host: dbConfig.host,
          port: dbConfig.port,
          username: dbConfig.username,
          password: dbConfig.password,
          database: dbConfig.database,
          entities: [User],
          synchronize: dbConfig.synchronize,
          logging: dbConfig.logging,
          // Connection pool configuration
          extra: {
            max: 20,
            min: 5,
            acquire: 30000,
            idle: 10000,
          },
        };
      },
    }),
    TypeOrmModule.forFeature([User]),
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
