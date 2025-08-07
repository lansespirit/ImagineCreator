import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MetricsController } from './controllers/metrics.controller';
import { MetricsService } from './services/metrics.service';
import { MetricsExportService } from './services/metrics-export.service';
import { MetricsWebsocketGateway } from './gateways/metrics-websocket.gateway';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
  ],
  controllers: [MetricsController],
  providers: [
    MetricsService,
    MetricsExportService,
    MetricsWebsocketGateway,
  ],
  exports: [
    MetricsService,
    MetricsExportService,
  ],
})
export class AnalyticsModule {}