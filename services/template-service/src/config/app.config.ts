import { registerAs } from '@nestjs/config';
import { DataSourceOptions } from 'typeorm';

export interface AppConfig {
  port: number;
  database: DataSourceOptions;
  jwt: {
    secret: string;
    expiresIn: string;
  };
  cors: {
    origin: string[];
    credentials: boolean;
  };
  openai:
    | {
        apiKey: string;
        model: string;
      }
    | undefined;
}

export default registerAs(
  'app',
  (): AppConfig => ({
    port: parseInt(process.env['PORT'] || '8093', 10),
    database: {
      type: 'postgres',
      host: process.env['DB_HOST'] || 'localhost',
      port: parseInt(process.env['DB_PORT'] || '5442', 10),
      username: process.env['DB_USERNAME'] || 'imagine_user',
      password: process.env['DB_PASSWORD'] || 'imagine_pass',
      database: process.env['DB_NAME'] || 'imagine_creator',
      synchronize: process.env['NODE_ENV'] === 'development',
      logging: process.env['NODE_ENV'] === 'development',
      entities: ['dist/**/*.entity{.ts,.js}'],
      migrations: ['dist/migrations/*{.ts,.js}'],
      subscribers: ['dist/subscribers/*{.ts,.js}'],
    },
    jwt: {
      secret:
        process.env['JWT_SECRET'] ||
        (() => {
          throw new Error('JWT_SECRET environment variable is required');
        })(),
      expiresIn: process.env['JWT_EXPIRES_IN'] || '1h',
    },
    cors: {
      origin: [
        'http://localhost:3010',
        'http://localhost:3000',
        'https://localhost:3010',
        'https://localhost:3000',
      ],
      credentials: true,
    },
    openai: process.env['OPENAI_API_KEY']
      ? {
          apiKey: process.env['OPENAI_API_KEY'],
          model: process.env['OPENAI_MODEL'] || 'text-embedding-3-small',
        }
      : undefined,
  })
);
