import { MigrationInterface, QueryRunner } from 'typeorm';
import { DATABASE_SCHEMAS } from '../../common/constants/database.constants';

export class InitialSchemaSetup1723000000000 implements MigrationInterface {
  name = 'InitialSchemaSetup1723000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create schemas for service isolation
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "${DATABASE_SCHEMAS.USER_SERVICE}"`);
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "${DATABASE_SCHEMAS.TEMPLATE_SERVICE}"`);
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "${DATABASE_SCHEMAS.GENERATION_SERVICE}"`);
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "${DATABASE_SCHEMAS.AI_AGENT_SERVICE}"`);
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "${DATABASE_SCHEMAS.ANALYTICS_SERVICE}"`);
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "${DATABASE_SCHEMAS.NOTIFICATION_SERVICE}"`);

    // Create extensions in public schema
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pg_trgm"`);
    
    // Create common types and functions in public schema
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE public.user_status AS ENUM ('pending', 'active', 'inactive', 'suspended', 'deleted');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE public.user_role AS ENUM ('user', 'premium', 'admin', 'moderator');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE public.membership_tier AS ENUM ('free', 'basic', 'premium', 'enterprise');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE public.subscription_status AS ENUM ('active', 'inactive', 'canceled', 'expired', 'pending');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE public.generation_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'canceled');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE public.notification_type AS ENUM ('email', 'push', 'sms', 'in_app');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE public.notification_status AS ENUM ('pending', 'sent', 'delivered', 'failed', 'read');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // Create audit trigger function
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION public.audit_trigger_function()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    // Create function to automatically set created_at and updated_at
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION public.trigger_set_timestamp()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    // Create function for generating slugs
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION public.generate_slug(input_text text)
      RETURNS text AS $$
      BEGIN
        RETURN lower(
          regexp_replace(
            regexp_replace(
              regexp_replace(input_text, '[^a-zA-Z0-9\\s-_]', '', 'g'),
              '\\s+', '-', 'g'
            ),
            '-+', '-', 'g'
          )
        );
      END;
      $$ LANGUAGE plpgsql;
    `);

    console.log('✅ Initial schema setup completed');
    console.log('📋 Created schemas:', Object.values(DATABASE_SCHEMAS).join(', '));
    console.log('🔧 Created extensions: uuid-ossp, pgcrypto, pg_trgm');
    console.log('🎭 Created common types and utility functions');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop utility functions
    await queryRunner.query(`DROP FUNCTION IF EXISTS public.generate_slug(text)`);
    await queryRunner.query(`DROP FUNCTION IF EXISTS public.trigger_set_timestamp()`);
    await queryRunner.query(`DROP FUNCTION IF EXISTS public.audit_trigger_function()`);

    // Drop common types
    await queryRunner.query(`DROP TYPE IF EXISTS public.notification_status`);
    await queryRunner.query(`DROP TYPE IF EXISTS public.notification_type`);
    await queryRunner.query(`DROP TYPE IF EXISTS public.generation_status`);
    await queryRunner.query(`DROP TYPE IF EXISTS public.subscription_status`);
    await queryRunner.query(`DROP TYPE IF EXISTS public.membership_tier`);
    await queryRunner.query(`DROP TYPE IF EXISTS public.user_role`);
    await queryRunner.query(`DROP TYPE IF EXISTS public.user_status`);

    // Drop extensions (be careful in production)
    await queryRunner.query(`DROP EXTENSION IF EXISTS "pg_trgm"`);
    await queryRunner.query(`DROP EXTENSION IF EXISTS "pgcrypto"`);
    await queryRunner.query(`DROP EXTENSION IF EXISTS "uuid-ossp"`);

    // Drop schemas (WARNING: This will delete all data!)
    await queryRunner.query(`DROP SCHEMA IF EXISTS "${DATABASE_SCHEMAS.NOTIFICATION_SERVICE}" CASCADE`);
    await queryRunner.query(`DROP SCHEMA IF EXISTS "${DATABASE_SCHEMAS.ANALYTICS_SERVICE}" CASCADE`);
    await queryRunner.query(`DROP SCHEMA IF EXISTS "${DATABASE_SCHEMAS.AI_AGENT_SERVICE}" CASCADE`);
    await queryRunner.query(`DROP SCHEMA IF EXISTS "${DATABASE_SCHEMAS.GENERATION_SERVICE}" CASCADE`);
    await queryRunner.query(`DROP SCHEMA IF EXISTS "${DATABASE_SCHEMAS.TEMPLATE_SERVICE}" CASCADE`);
    await queryRunner.query(`DROP SCHEMA IF EXISTS "${DATABASE_SCHEMAS.USER_SERVICE}" CASCADE`);

    console.log('⚠️  Schema teardown completed - all data deleted!');
  }
}