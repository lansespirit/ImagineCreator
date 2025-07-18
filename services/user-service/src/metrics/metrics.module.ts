import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MetricsService } from './metrics.service';
import { MetricsExportService } from './services/metrics-export.service';
import { MetricsController, AdminMetricsController } from './metrics.controller';
import { UserMetric } from './entities/user-metric.entity';
import { MetricsEventListener } from './listeners/metrics-event.listener';
import { MetricsWebSocketGateway } from './gateways/metrics-websocket.gateway';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserMetric]),
    EventEmitterModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { expiresIn: '24h' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [MetricsController, AdminMetricsController],
  providers: [
    MetricsService, 
    MetricsExportService, 
    MetricsEventListener,
    MetricsWebSocketGateway,
  ],
  exports: [MetricsService, MetricsExportService],
})
export class MetricsModule {}