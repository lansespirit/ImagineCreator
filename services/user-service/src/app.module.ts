import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ConfigModule } from '@nestjs/config';
import {
  User,
  Category,
  PromptTemplate,
  PromptEmbedding,
  GenerationTask,
  GeneratedImage,
  UserSession,
} from '@imagine-creator/database';
import { TypeSafeConfigService } from './config/type-safe-config.service';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      cache: true,
      expandVariables: true,
    }),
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
          entities: [
            User,
            Category,
            PromptTemplate,
            PromptEmbedding,
            GenerationTask,
            GeneratedImage,
            UserSession,
          ],
          synchronize: configService.get('NODE_ENV') !== 'production',
          logging: configService.get('NODE_ENV') === 'development',
        };
      },
      inject: [TypeSafeConfigService],
    }),
    EventEmitterModule.forRoot(),
  ],
  controllers: [AppController],
  providers: [TypeSafeConfigService, AppService],
})
export class AppModule {}
