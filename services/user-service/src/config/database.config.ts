import { registerAs } from '@nestjs/config';
import { DataSourceOptions } from 'typeorm';
import {
  User,
  Category,
  PromptTemplate,
  PromptEmbedding,
  GenerationTask,
  GeneratedImage,
  UserSession,
} from '@imagine-creator/database';

export default registerAs(
  'database',
  (): DataSourceOptions => ({
    type: 'postgres',
    host: process.env['DB_HOST'] || 'localhost',
    port: parseInt(process.env['DB_PORT'] || '5442', 10),
    username: process.env['DB_USERNAME'] || 'imagine_user',
    password: process.env['DB_PASSWORD'] || 'imagine_pass',
    database: process.env['DB_NAME'] || 'imagine_creator',
    entities: [
      User,
      Category,
      PromptTemplate,
      PromptEmbedding,
      GenerationTask,
      GeneratedImage,
      UserSession,
    ],
    migrations: ['src/migrations/*.ts'],
    synchronize: process.env['NODE_ENV'] === 'development',
    logging: process.env['NODE_ENV'] === 'development',
    ssl: process.env['NODE_ENV'] === 'production' ? { rejectUnauthorized: false } : false,
  })
);
