import { DataSource } from 'typeorm';
import { 
  User, 
  Category, 
  PromptTemplate, 
  PromptEmbedding, 
  GenerationTask, 
  GeneratedImage, 
  UserSession
} from '@imagine-creator/database';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env['DB_HOST'] || 'localhost',
  port: parseInt(process.env['DB_PORT'] || '5442', 10),
  username: process.env['DB_USER'] || 'imagine_user',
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
  synchronize: false,
  logging: process.env['NODE_ENV'] === 'development',
});