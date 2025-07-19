import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { MetricsController, AdminMetricsController } from './metrics.controller';
import { MetricsService } from './metrics.service';
import { MetricsExportService } from './services/metrics-export.service';
import { MetricsWebSocketGateway } from './gateways/metrics-websocket.gateway';
import { MetricsEventListener } from './listeners/metrics-event.listener';
import { UserMetric } from './entities/user-metric.entity';
import { JwtStrategy } from './auth/strategies/jwt.strategy';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { TypeSafeConfigService } from './config/type-safe-config.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: TypeSafeConfigService) => {
        const dbConfig = configService.getDatabaseConfig();
        return {
          type: 'postgres',
          host: dbConfig.host,
          port: dbConfig.port,
          username: dbConfig.username,
          password: dbConfig.password,
          database: dbConfig.database,
          entities: [UserMetric],
          synchronize: !configService.isProduction(),
          logging: configService.isDevelopment(),
        };
      },
      inject: [TypeSafeConfigService],
    }),
    TypeOrmModule.forFeature([UserMetric]),
    EventEmitterModule.forRoot(),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: TypeSafeConfigService) => {
        const jwtConfig = configService.getJwtConfig();
        return {
          secret: jwtConfig.secret,
          signOptions: { expiresIn: jwtConfig.expiresIn },
        };
      },
      inject: [TypeSafeConfigService],
    }),
  ],
  controllers: [MetricsController, AdminMetricsController],
  providers: [
    TypeSafeConfigService,
    MetricsService,
    MetricsExportService,
    MetricsEventListener,
    MetricsWebSocketGateway,
    JwtStrategy,
    JwtAuthGuard,
  ],
  exports: [MetricsService, MetricsExportService],
})
export class MetricsModule {}
