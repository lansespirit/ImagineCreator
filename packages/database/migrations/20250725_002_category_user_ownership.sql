-- =====================================================
-- ImagineCreator Category User Ownership Migration
-- Version: 1.0.0  
-- Date: 2025-07-25
-- Purpose: Add user ownership to categories for multi-tenant isolation
-- =====================================================

-- =====================================================
-- Phase 1: Add New Columns (Non-blocking)
-- =====================================================

-- Add created_by column (nullable initially for safe migration)
ALTER TABLE categories ADD COLUMN IF NOT EXISTS created_by uuid NULL;

-- Add system category flag
ALTER TABLE categories ADD COLUMN IF NOT EXISTS is_system_category boolean DEFAULT false;

-- Add migration tracking column for rollback capability
ALTER TABLE categories ADD COLUMN IF NOT EXISTS migration_processed boolean DEFAULT false;

-- =====================================================
-- Phase 2: Data Migration (Safe Population)
-- =====================================================

-- Create a default system admin user if none exists
INSERT INTO users (id, email, password, first_name, last_name, role, status, email_verified, membership_tier)
SELECT 
    '00000000-0000-0000-0000-000000000001'::uuid,
    'system@imaginecreator.ai',
    '$2b$10$system.password.hash',  -- This should be properly hashed in production
    'System',
    'Administrator', 
    'ADMIN'::user_role_enum,
    'ACTIVE'::user_status_enum,
    true,
    'ENTERPRISE'::membership_tier_enum
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE role = 'ADMIN' OR role = 'SUPER_ADMIN'
);

-- Update existing categories to be owned by system admin
UPDATE categories 
SET created_by = (
    SELECT id FROM users 
    WHERE role IN ('ADMIN', 'SUPER_ADMIN') 
    ORDER BY created_at ASC 
    LIMIT 1
),
is_system_category = true,
migration_processed = true
WHERE created_by IS NULL;

-- =====================================================
-- Phase 3: Add Constraints and Indexes (After data population)
-- =====================================================

-- Make created_by NOT NULL after data migration
ALTER TABLE categories ALTER COLUMN created_by SET NOT NULL;

-- Add foreign key constraint
ALTER TABLE categories ADD CONSTRAINT fk_category_creator 
FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE;

-- Add optimized indexes for multi-tenant queries (if not exists from previous migration)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_categories_user_active 
ON categories(created_by, active);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_categories_active_hierarchy 
ON categories(parent_id, active, sort_order);

-- =====================================================
-- Phase 4: Cleanup Migration Tracking
-- =====================================================

-- Remove migration tracking column after successful migration
ALTER TABLE categories DROP COLUMN IF EXISTS migration_processed;

-- Update statistics
ANALYZE categories;

-- =====================================================
-- Verification Queries
-- =====================================================

-- Verify all categories have owners
SELECT COUNT(*) as categories_without_owners 
FROM categories 
WHERE created_by IS NULL;

-- Verify foreign key constraint
SELECT COUNT(*) as valid_category_owners
FROM categories c
JOIN users u ON c.created_by = u.id;

-- Test multi-tenant category query
EXPLAIN ANALYZE SELECT c.*, COUNT(pt.id) as template_count
FROM categories c
LEFT JOIN prompt_templates pt ON c.id = pt.category_id
WHERE c.created_by = (SELECT id FROM users WHERE role = 'ADMIN' LIMIT 1)
  AND c.active = true
GROUP BY c.id
ORDER BY c.sort_order;

-- =====================================================
-- ROLLBACK SCRIPT (Use only if needed)
-- =====================================================

/*
-- ROLLBACK: Remove user ownership (DANGER - data loss)
ALTER TABLE categories DROP CONSTRAINT IF EXISTS fk_category_creator;
ALTER TABLE categories DROP COLUMN IF EXISTS created_by;
ALTER TABLE categories DROP COLUMN IF EXISTS is_system_category;
DROP INDEX IF EXISTS idx_categories_user_active;
DROP INDEX IF EXISTS idx_categories_active_hierarchy;
*/