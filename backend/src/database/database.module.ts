import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseManager } from './database.manager';
import { BaseSeeder } from './seeders/base.seeder';
import { DevelopmentSeeder } from './seeders/development.seeder';

// Import all entities for seeding
import {
  User,
  UserAuth,
  UserPreferences,
  Category,
  Template,
  TemplateTag,
} from './entities';

/**
 * Database management module
 * Provides migration and seeding capabilities
 */
@Global()
@Module({
  imports: [
    // Import entities needed for seeding
    TypeOrmModule.forFeature([
      User,
      UserAuth,
      UserPreferences,
      Category,
      Template,
      TemplateTag,
    ]),
  ],
  providers: [
    DatabaseManager,
    BaseSeeder,
    DevelopmentSeeder,
  ],
  exports: [
    DatabaseManager,
    DevelopmentSeeder,
  ],
})
export class DatabaseModule {}