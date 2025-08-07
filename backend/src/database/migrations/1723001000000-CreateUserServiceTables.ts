import { MigrationInterface, QueryRunner } from 'typeorm';
import { DATABASE_SCHEMAS } from '../../common/constants/database.constants';

export class CreateUserServiceTables1723001000000 implements MigrationInterface {
  name = 'CreateUserServiceTables1723001000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const schema = DATABASE_SCHEMAS.USER_SERVICE;
    
    console.log(`🔧 Creating User Service tables in schema: ${schema}`);

    // Create users table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "email" character varying NOT NULL,
        "email_verified" boolean NOT NULL DEFAULT false,
        "first_name" character varying NOT NULL,
        "last_name" character varying NOT NULL,
        "avatar" character varying,
        "role" public.user_role NOT NULL DEFAULT 'user',
        "status" public.user_status NOT NULL DEFAULT 'pending',
        "membership_tier" public.membership_tier NOT NULL DEFAULT 'free',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_users_email" UNIQUE ("email")
      )
    `);

    // Create indexes for users
    await queryRunner.query(`CREATE INDEX "IDX_users_email" ON "${schema}"."users" ("email")`);
    await queryRunner.query(`CREATE INDEX "IDX_users_status_membership" ON "${schema}"."users" ("status", "membership_tier")`);
    await queryRunner.query(`CREATE INDEX "IDX_users_created_at" ON "${schema}"."users" ("created_at")`);

    // Create user_auth table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."user_auth" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "password_hash" character varying NOT NULL,
        "password_created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "last_password_change" TIMESTAMP NOT NULL DEFAULT now(),
        "password_expires_at" TIMESTAMP,
        "failed_login_attempts" integer NOT NULL DEFAULT 0,
        "last_failed_login" TIMESTAMP,
        "account_locked_until" TIMESTAMP,
        "two_factor_enabled" boolean NOT NULL DEFAULT false,
        "two_factor_secret" character varying,
        "two_factor_enabled_at" TIMESTAMP,
        "two_factor_backup_codes" jsonb DEFAULT '[]',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_user_auth" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_user_auth_user_id" UNIQUE ("user_id"),
        CONSTRAINT "FK_user_auth_user_id" FOREIGN KEY ("user_id") REFERENCES "${schema}"."users"("id") ON DELETE CASCADE
      )
    `);

    // Create user_sessions table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."user_sessions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "session_token" character varying NOT NULL,
        "refresh_token" character varying,
        "device_info" jsonb DEFAULT '{}',
        "ip_address" inet,
        "user_agent" text,
        "location" jsonb DEFAULT '{}',
        "is_active" boolean NOT NULL DEFAULT true,
        "last_activity" TIMESTAMP NOT NULL DEFAULT now(),
        "expires_at" TIMESTAMP NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_user_sessions" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_user_sessions_token" UNIQUE ("session_token"),
        CONSTRAINT "FK_user_sessions_user_id" FOREIGN KEY ("user_id") REFERENCES "${schema}"."users"("id") ON DELETE CASCADE
      )
    `);

    // Create user_preferences table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."user_preferences" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "language" character varying(5) NOT NULL DEFAULT 'en',
        "timezone" character varying(50) NOT NULL DEFAULT 'UTC',
        "theme" character varying(20) NOT NULL DEFAULT 'system',
        "email_notifications" boolean NOT NULL DEFAULT true,
        "push_notifications" boolean NOT NULL DEFAULT true,
        "sms_notifications" boolean NOT NULL DEFAULT false,
        "marketing_emails" boolean NOT NULL DEFAULT false,
        "weekly_digest" boolean NOT NULL DEFAULT true,
        "monthly_report" boolean NOT NULL DEFAULT true,
        "notification_settings" jsonb DEFAULT '{}',
        "privacy_settings" jsonb DEFAULT '{}',
        "accessibility_settings" jsonb DEFAULT '{}',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_user_preferences" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_user_preferences_user_id" UNIQUE ("user_id"),
        CONSTRAINT "FK_user_preferences_user_id" FOREIGN KEY ("user_id") REFERENCES "${schema}"."users"("id") ON DELETE CASCADE
      )
    `);

    // Create email_verifications table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."email_verifications" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "email" character varying NOT NULL,
        "verification_token" character varying NOT NULL,
        "expires_at" TIMESTAMP NOT NULL,
        "verified_at" TIMESTAMP,
        "attempts" integer NOT NULL DEFAULT 0,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_email_verifications" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_email_verifications_token" UNIQUE ("verification_token"),
        CONSTRAINT "FK_email_verifications_user_id" FOREIGN KEY ("user_id") REFERENCES "${schema}"."users"("id") ON DELETE CASCADE
      )
    `);

    // Create user_subscriptions table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."user_subscriptions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "subscription_tier" public.membership_tier NOT NULL,
        "status" public.subscription_status NOT NULL DEFAULT 'active',
        "billing_cycle" character varying(20) NOT NULL DEFAULT 'monthly',
        "amount" decimal(10,2) NOT NULL,
        "currency" character(3) NOT NULL DEFAULT 'USD',
        "stripe_subscription_id" character varying,
        "stripe_customer_id" character varying,
        "current_period_start" TIMESTAMP NOT NULL,
        "current_period_end" TIMESTAMP NOT NULL,
        "trial_start" TIMESTAMP,
        "trial_end" TIMESTAMP,
        "canceled_at" TIMESTAMP,
        "ended_at" TIMESTAMP,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_user_subscriptions" PRIMARY KEY ("id"),
        CONSTRAINT "FK_user_subscriptions_user_id" FOREIGN KEY ("user_id") REFERENCES "${schema}"."users"("id") ON DELETE CASCADE
      )
    `);

    // Create payment_methods table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."payment_methods" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "stripe_payment_method_id" character varying NOT NULL,
        "type" character varying(20) NOT NULL,
        "card_brand" character varying(20),
        "card_last4" character(4),
        "card_exp_month" integer,
        "card_exp_year" integer,
        "is_default" boolean NOT NULL DEFAULT false,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_payment_methods" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_payment_methods_stripe_id" UNIQUE ("stripe_payment_method_id"),
        CONSTRAINT "FK_payment_methods_user_id" FOREIGN KEY ("user_id") REFERENCES "${schema}"."users"("id") ON DELETE CASCADE
      )
    `);

    // Create invoices table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."invoices" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "subscription_id" uuid,
        "stripe_invoice_id" character varying,
        "invoice_number" character varying NOT NULL,
        "amount_due" decimal(10,2) NOT NULL,
        "amount_paid" decimal(10,2) NOT NULL DEFAULT 0,
        "currency" character(3) NOT NULL DEFAULT 'USD',
        "status" character varying(20) NOT NULL DEFAULT 'draft',
        "billing_reason" character varying(50),
        "invoice_pdf" text,
        "hosted_invoice_url" text,
        "due_date" TIMESTAMP,
        "paid_at" TIMESTAMP,
        "period_start" TIMESTAMP,
        "period_end" TIMESTAMP,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_invoices" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_invoices_number" UNIQUE ("invoice_number"),
        CONSTRAINT "FK_invoices_user_id" FOREIGN KEY ("user_id") REFERENCES "${schema}"."users"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_invoices_subscription_id" FOREIGN KEY ("subscription_id") REFERENCES "${schema}"."user_subscriptions"("id") ON DELETE SET NULL
      )
    `);

    // Create usage_metrics table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."usage_metrics" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "metric_type" character varying(50) NOT NULL,
        "metric_value" integer NOT NULL DEFAULT 0,
        "period_start" TIMESTAMP NOT NULL,
        "period_end" TIMESTAMP NOT NULL,
        "metadata" jsonb DEFAULT '{}',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_usage_metrics" PRIMARY KEY ("id"),
        CONSTRAINT "FK_usage_metrics_user_id" FOREIGN KEY ("user_id") REFERENCES "${schema}"."users"("id") ON DELETE CASCADE
      )
    `);

    // Create audit_logs table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."audit_logs" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid,
        "action" character varying(100) NOT NULL,
        "resource_type" character varying(50) NOT NULL,
        "resource_id" character varying,
        "changes" jsonb DEFAULT '{}',
        "metadata" jsonb DEFAULT '{}',
        "ip_address" inet,
        "user_agent" text,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_audit_logs" PRIMARY KEY ("id"),
        CONSTRAINT "FK_audit_logs_user_id" FOREIGN KEY ("user_id") REFERENCES "${schema}"."users"("id") ON DELETE SET NULL
      )
    `);

    // Create security_audit_events table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."security_audit_events" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid,
        "event_type" character varying(50) NOT NULL,
        "severity" character varying(20) NOT NULL DEFAULT 'low',
        "description" text NOT NULL,
        "ip_address" inet,
        "user_agent" text,
        "additional_data" jsonb DEFAULT '{}',
        "resolved" boolean NOT NULL DEFAULT false,
        "resolved_at" TIMESTAMP,
        "resolved_by" uuid,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_security_audit_events" PRIMARY KEY ("id"),
        CONSTRAINT "FK_security_audit_events_user_id" FOREIGN KEY ("user_id") REFERENCES "${schema}"."users"("id") ON DELETE SET NULL
      )
    `);

    // Create user_memberships table
    await queryRunner.query(`
      CREATE TABLE "${schema}"."user_memberships" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "membership_tier" public.membership_tier NOT NULL,
        "status" public.subscription_status NOT NULL DEFAULT 'active',
        "started_at" TIMESTAMP NOT NULL DEFAULT now(),
        "expires_at" TIMESTAMP,
        "auto_renew" boolean NOT NULL DEFAULT true,
        "benefits" jsonb DEFAULT '{}',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_user_memberships" PRIMARY KEY ("id"),
        CONSTRAINT "FK_user_memberships_user_id" FOREIGN KEY ("user_id") REFERENCES "${schema}"."users"("id") ON DELETE CASCADE
      )
    `);

    // Add triggers for updated_at columns
    await queryRunner.query(`
      CREATE TRIGGER "trigger_users_updated_at" 
      BEFORE UPDATE ON "${schema}"."users" 
      FOR EACH ROW EXECUTE FUNCTION public.trigger_set_timestamp()
    `);

    await queryRunner.query(`
      CREATE TRIGGER "trigger_user_auth_updated_at" 
      BEFORE UPDATE ON "${schema}"."user_auth" 
      FOR EACH ROW EXECUTE FUNCTION public.trigger_set_timestamp()
    `);

    await queryRunner.query(`
      CREATE TRIGGER "trigger_user_sessions_updated_at" 
      BEFORE UPDATE ON "${schema}"."user_sessions" 
      FOR EACH ROW EXECUTE FUNCTION public.trigger_set_timestamp()
    `);

    await queryRunner.query(`
      CREATE TRIGGER "trigger_user_preferences_updated_at" 
      BEFORE UPDATE ON "${schema}"."user_preferences" 
      FOR EACH ROW EXECUTE FUNCTION public.trigger_set_timestamp()
    `);

    console.log('✅ User Service tables created successfully');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const schema = DATABASE_SCHEMAS.USER_SERVICE;
    
    console.log(`🗑️ Dropping User Service tables from schema: ${schema}`);

    // Drop in reverse order of dependencies
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."user_memberships" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."security_audit_events" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."audit_logs" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."usage_metrics" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."invoices" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."payment_methods" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."user_subscriptions" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."email_verifications" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."user_preferences" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."user_sessions" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."user_auth" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}"."users" CASCADE`);

    console.log('✅ User Service tables dropped successfully');
  }
}