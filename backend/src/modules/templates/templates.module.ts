import { Module } from '@nestjs/common';

// Repository module
import { TemplatesRepositoryModule } from './repositories/templates-repository.module';

// Controllers
import { TemplatesController } from './controllers/templates.controller';

// Services
import { TemplatesService } from './services/templates.service';

@Module({
  imports: [
    // Repository layer for data access
    TemplatesRepositoryModule,
  ],
  controllers: [TemplatesController],
  providers: [
    TemplatesService,
  ],
  exports: [
    TemplatesService, // Export for other modules to use
    TemplatesRepositoryModule, // Export repository module for inter-service communication
  ],
})
export class TemplatesModule {}