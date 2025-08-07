import { MigrationInterface, QueryRunner } from 'typeorm';
import { DATABASE_SCHEMAS } from '../../common/constants/database.constants';

export class CreateTemplateServiceTables1723002000000 implements MigrationInterface {
  name = 'CreateTemplateServiceTables1723002000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const schema = DATABASE_SCHEMAS.TEMPLATE_SERVICE;
    
    console.log(`🔧 Creating Template Service tables in schema: ${schema}`);

    // Create additional template-specific enums
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE public.template_category AS ENUM (
          'art_design', 'photography', 'illustration', 'concept_art', 
          'landscapes', 'portraits', 'abstract', 'architecture'
        );
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE public.template_status AS ENUM ('draft', 'published', 'archived', 'rejected');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE public.template_type AS ENUM ('basic', 'advanced', 'premium', 'community');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE public.content_rating AS ENUM ('general', 'teen', 'mature', 'adult');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE public.entity_status AS ENUM ('pending', 'active', 'inactive', 'rejected');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // Create categories table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."categories" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying(100) NOT NULL,
        "slug" character varying(120) NOT NULL,
        "description" text,
        "icon" character varying(50),
        "color" character varying(7),
        "is_active" boolean NOT NULL DEFAULT true,
        "sort_order" integer NOT NULL DEFAULT 0,
        "parent_id" uuid,
        "metadata" jsonb DEFAULT '{}',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_categories" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_categories_slug" UNIQUE ("slug"),
        CONSTRAINT "FK_categories_parent_id" FOREIGN KEY ("parent_id") REFERENCES "${schema}"."categories"("id") ON DELETE SET NULL
      )
    `);

    // Create templates table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."templates" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying(200) NOT NULL,
        "slug" character varying(250) NOT NULL,
        "description" text NOT NULL,
        "short_description" character varying(500),
        "category" public.template_category NOT NULL,
        "type" public.template_type NOT NULL,
        "status" public.template_status NOT NULL DEFAULT 'draft',
        "content_rating" public.content_rating NOT NULL DEFAULT 'general',
        "base_prompt" text NOT NULL,
        "negative_prompt" text,
        "style_modifiers" jsonb DEFAULT '[]',
        "recommended_models" jsonb DEFAULT '[]',
        "default_parameters" jsonb NOT NULL,
        "customizable_fields" jsonb DEFAULT '[]',
        "variable_placeholders" jsonb DEFAULT '{}',
        "preview_image_url" text,
        "thumbnail_url" text,
        "example_images" jsonb DEFAULT '[]',
        "gallery_images" jsonb DEFAULT '[]',
        "is_public" boolean NOT NULL DEFAULT false,
        "is_featured" boolean NOT NULL DEFAULT false,
        "is_premium" boolean NOT NULL DEFAULT false,
        "price" decimal(10,2),
        "license_type" character varying(50) DEFAULT 'standard',
        "usage_restrictions" jsonb DEFAULT '{}',
        "created_by" uuid NOT NULL,
        "verified_by" uuid,
        "verified_at" TIMESTAMP,
        "likes_count" integer NOT NULL DEFAULT 0,
        "usage_count" integer NOT NULL DEFAULT 0,
        "views_count" integer NOT NULL DEFAULT 0,
        "downloads_count" integer NOT NULL DEFAULT 0,
        "rating_average" decimal(3,2) NOT NULL DEFAULT 0,
        "rating_count" integer NOT NULL DEFAULT 0,
        "popularity" decimal(8,6) NOT NULL DEFAULT 0,
        "current_version" character varying(20) NOT NULL DEFAULT '1.0.0',
        "version_notes" text,
        "parent_template_id" uuid,
        "is_fork" boolean NOT NULL DEFAULT false,
        "fork_source_id" uuid,
        "seo_title" character varying(200),
        "seo_description" text,
        "search_keywords" jsonb DEFAULT '[]',
        "suggested_tags" jsonb DEFAULT '[]',
        "quality_score" decimal(4,3),
        "moderation_status" public.entity_status NOT NULL DEFAULT 'pending',
        "moderation_notes" text,
        "content_warnings" jsonb DEFAULT '[]',
        "performance_metrics" jsonb DEFAULT '{}',
        "last_used_at" TIMESTAMP,
        "last_updated_by" uuid,
        "metadata" jsonb DEFAULT '{}',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_templates" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_templates_slug" UNIQUE ("slug")
      )
    `);

    // Create template indexes
    await queryRunner.query(`CREATE INDEX "IDX_templates_category_status_public" ON "${schema}"."templates" ("category", "status", "is_public")`);
    await queryRunner.query(`CREATE INDEX "IDX_templates_created_by_status" ON "${schema}"."templates" ("created_by", "status")`);
    await queryRunner.query(`CREATE INDEX "IDX_templates_popularity_created_at" ON "${schema}"."templates" ("popularity", "created_at")`);
    await queryRunner.query(`CREATE INDEX "IDX_templates_status_public_rating" ON "${schema}"."templates" ("status", "is_public", "content_rating")`);

    // Create template_versions table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."template_versions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "template_id" uuid NOT NULL,
        "version" character varying(20) NOT NULL,
        "changes" text,
        "prompt_changes" text,
        "parameter_changes" jsonb DEFAULT '{}',
        "created_by" uuid NOT NULL,
        "is_current" boolean NOT NULL DEFAULT false,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_template_versions" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_template_versions_template_version" UNIQUE ("template_id", "version"),
        CONSTRAINT "FK_template_versions_template_id" FOREIGN KEY ("template_id") REFERENCES "${schema}"."templates"("id") ON DELETE CASCADE
      )
    `);

    // Create template_tags table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."template_tags" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying(50) NOT NULL,
        "slug" character varying(60) NOT NULL,
        "description" character varying(200),
        "color" character varying(7),
        "usage_count" integer NOT NULL DEFAULT 0,
        "is_featured" boolean NOT NULL DEFAULT false,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_template_tags" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_template_tags_slug" UNIQUE ("slug")
      )
    `);

    // Create template_tag_relations junction table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."template_tag_relations" (
        "template_id" uuid NOT NULL,
        "tag_id" uuid NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_template_tag_relations" PRIMARY KEY ("template_id", "tag_id"),
        CONSTRAINT "FK_template_tag_relations_template_id" FOREIGN KEY ("template_id") REFERENCES "${schema}"."templates"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_template_tag_relations_tag_id" FOREIGN KEY ("tag_id") REFERENCES "${schema}"."template_tags"("id") ON DELETE CASCADE
      )
    `);

    // Create template_usage table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."template_usage" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "template_id" uuid NOT NULL,
        "user_id" uuid NOT NULL,
        "generation_task_id" uuid,
        "parameters_used" jsonb DEFAULT '{}',
        "success" boolean NOT NULL DEFAULT true,
        "generation_time_ms" integer,
        "cost" decimal(10,4),
        "metadata" jsonb DEFAULT '{}',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_template_usage" PRIMARY KEY ("id"),
        CONSTRAINT "FK_template_usage_template_id" FOREIGN KEY ("template_id") REFERENCES "${schema}"."templates"("id") ON DELETE CASCADE
      )
    `);

    // Create prompt_templates table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."prompt_templates" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying(100) NOT NULL,
        "description" text,
        "prompt_text" text NOT NULL,
        "variables" jsonb DEFAULT '[]',
        "category" character varying(50),
        "is_active" boolean NOT NULL DEFAULT true,
        "usage_count" integer NOT NULL DEFAULT 0,
        "created_by" uuid,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_prompt_templates" PRIMARY KEY ("id")
      )
    `);

    // Create prompt_embeddings table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."prompt_embeddings" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "prompt_template_id" uuid NOT NULL,
        "embedding_vector" vector(1536),
        "model_version" character varying(50) NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_prompt_embeddings" PRIMARY KEY ("id"),
        CONSTRAINT "FK_prompt_embeddings_template_id" FOREIGN KEY ("prompt_template_id") REFERENCES "${schema}"."prompt_templates"("id") ON DELETE CASCADE
      )
    `);

    // Add triggers for updated_at columns
    await queryRunner.query(`
      CREATE TRIGGER "trigger_categories_updated_at" 
      BEFORE UPDATE ON "${schema}"."categories" 
      FOR EACH ROW EXECUTE FUNCTION public.trigger_set_timestamp()
    `);

    await queryRunner.query(`
      CREATE TRIGGER "trigger_templates_updated_at" 
      BEFORE UPDATE ON "${schema}"."templates" 
      FOR EACH ROW EXECUTE FUNCTION public.trigger_set_timestamp()
    `);

    await queryRunner.query(`
      CREATE TRIGGER "trigger_template_tags_updated_at" 
      BEFORE UPDATE ON "${schema}"."template_tags" 
      FOR EACH ROW EXECUTE FUNCTION public.trigger_set_timestamp()
    `);

    await queryRunner.query(`
      CREATE TRIGGER "trigger_prompt_templates_updated_at" 
      BEFORE UPDATE ON "${schema}"."prompt_templates" 
      FOR EACH ROW EXECUTE FUNCTION public.trigger_set_timestamp()
    `);

    console.log('✅ Template Service tables created successfully');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const schema = DATABASE_SCHEMAS.TEMPLATE_SERVICE;
    
    console.log(`🗑️ Dropping Template Service tables from schema: ${schema}`);

    // Drop tables in reverse order of dependencies
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."prompt_embeddings" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."prompt_templates" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."template_usage" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."template_tag_relations" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."template_tags" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."template_versions" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."templates" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."categories" CASCADE`);

    // Drop template-specific types
    await queryRunner.query(`DROP TYPE IF EXISTS public.entity_status`);
    await queryRunner.query(`DROP TYPE IF EXISTS public.content_rating`);
    await queryRunner.query(`DROP TYPE IF EXISTS public.template_type`);
    await queryRunner.query(`DROP TYPE IF EXISTS public.template_status`);
    await queryRunner.query(`DROP TYPE IF EXISTS public.template_category`);

    console.log('✅ Template Service tables dropped successfully');
  }
}