import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { NotificationController } from './controllers/notification.controller';
import { NotificationService } from './services/notification.service';
import { EmailService } from './services/email.service';
import { TemplateService } from './services/template.service';
import { NotificationGateway } from './gateways/notification.gateway';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
  ],
  controllers: [NotificationController],
  providers: [
    NotificationService,
    EmailService,
    TemplateService,
    NotificationGateway,
  ],
  exports: [
    NotificationService,
    EmailService,
    TemplateService,
  ],
})
export class NotificationsModule {}