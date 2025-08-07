import { Module, Global } from '@nestjs/common';

// Services
import { DatabaseService } from './services/database.service';
import { CacheService } from './services/cache.service';
import { EmailService } from './services/email.service';
import { FileUploadService } from './services/file-upload.service';
import { ModuleCoordinatorService } from './services/module-coordinator.service';
import { WebSocketCoordinatorService } from './services/websocket-coordinator.service';

// Import modules needed for coordination
import { NotificationsModule } from '../modules/notifications/notifications.module';
import { AnalyticsModule } from '../modules/analytics/analytics.module';
import { UsersModule } from '../modules/users/users.module';

// Interceptors, Filters, etc. are imported globally in main.ts
// This module focuses on shared services that other modules depend on

@Global() // Makes this module's exports available globally
@Module({
  imports: [
    NotificationsModule,
    AnalyticsModule, 
    UsersModule,
  ],
  providers: [
    DatabaseService,
    CacheService,
    EmailService,
    FileUploadService,
    ModuleCoordinatorService,
    WebSocketCoordinatorService,
  ],
  exports: [
    DatabaseService,
    CacheService,
    EmailService,
    FileUploadService,
    ModuleCoordinatorService,
    WebSocketCoordinatorService,
  ],
})
export class SharedModule {}