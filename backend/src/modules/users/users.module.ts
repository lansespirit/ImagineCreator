import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';

// Repository module
import { UsersRepositoryModule } from './repositories/users-repository.module';

// Controllers
import { UsersController } from './controllers/users.controller';

// Services
import { UsersService } from './services/users.service';

// Strategies
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';

// Guards & Decorators (imported from common)
import { RolesGuard } from './guards/roles.guard';

@Module({
  imports: [
    // Repository layer for data access
    UsersRepositoryModule,
    
    // Passport for authentication strategies
    PassportModule,
    
    // JWT is already configured globally in app.module.ts
  ],
  controllers: [UsersController],
  providers: [
    UsersService,
    LocalStrategy,
    JwtStrategy,
    RolesGuard,
  ],
  exports: [
    UsersService, // Export for other modules to use
    UsersRepositoryModule, // Export repository module for inter-service communication
  ],
})
export class UsersModule {}