-- =====================================================
-- ImagineCreator Category User Ownership Removal Migration
-- Version: 1.0.0
-- Date: 2025-07-25
-- Purpose: Remove user ownership from categories (users cannot create categories)
-- =====================================================

-- =====================================================
-- Phase 1: Remove User Ownership Fields
-- =====================================================

-- Remove the user ownership constraint first
ALTER TABLE categories DROP CONSTRAINT IF EXISTS FK_categories_created_by;

-- Drop indexes related to user ownership
DROP INDEX IF EXISTS idx_categories_user_active;

-- Remove user ownership columns
ALTER TABLE categories DROP COLUMN IF EXISTS created_by;
ALTER TABLE categories DROP COLUMN IF EXISTS is_system_category;

-- =====================================================
-- Phase 2: Add Administrative Timestamps
-- =====================================================

-- Add proper timestamp columns for system administration
ALTER TABLE categories ADD COLUMN IF NOT EXISTS created_at timestamp DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS updated_at timestamp DEFAULT CURRENT_TIMESTAMP;

-- Update existing records to have timestamps
UPDATE categories 
SET created_at = CURRENT_TIMESTAMP, 
    updated_at = CURRENT_TIMESTAMP 
WHERE created_at IS NULL OR updated_at IS NULL;

-- Make timestamp columns non-nullable
ALTER TABLE categories ALTER COLUMN created_at SET NOT NULL;
ALTER TABLE categories ALTER COLUMN updated_at SET NOT NULL;

-- =====================================================
-- Phase 3: Update Performance Indexes
-- =====================================================

-- Recreate optimized indexes without user ownership
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_categories_hierarchy_performance 
ON categories(parent_id, active, sort_order) 
WHERE active = true;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_categories_search 
ON categories(name, active) 
WHERE active = true;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_categories_admin_management 
ON categories(active, updated_at DESC);

-- =====================================================
-- Phase 4: Data Verification
-- =====================================================

-- Verify all categories are properly structured
SELECT 
    COUNT(*) as total_categories,
    COUNT(CASE WHEN parent_id IS NULL THEN 1 END) as root_categories,
    COUNT(CASE WHEN active = true THEN 1 END) as active_categories,
    COUNT(CASE WHEN created_at IS NOT NULL THEN 1 END) as with_timestamps
FROM categories;

-- Check for any orphaned categories
SELECT id, name, parent_id
FROM categories c1
WHERE parent_id IS NOT NULL 
AND NOT EXISTS (
    SELECT 1 FROM categories c2 
    WHERE c2.id = c1.parent_id
);

-- =====================================================
-- Phase 5: Update Database Functions (if any exist)
-- =====================================================

-- Remove any functions that depended on user ownership
-- Note: Update application code that queries categories by user

-- =====================================================
-- Testing Queries
-- =====================================================

-- Test category hierarchy retrieval (should work for all users)
SELECT 
    c.id,
    c.name,
    c.parent_id,
    c.sort_order,
    c.active,
    COUNT(pt.id) as template_count
FROM categories c
LEFT JOIN prompt_templates pt ON c.id = pt.category_id
WHERE c.active = true
GROUP BY c.id, c.name, c.parent_id, c.sort_order, c.active
ORDER BY c.sort_order;

-- Test root categories
SELECT * FROM categories 
WHERE parent_id IS NULL AND active = true 
ORDER BY sort_order;

-- =====================================================
-- ROLLBACK PROCEDURES (Emergency Use Only)
-- =====================================================

/*
-- ROLLBACK: Restore user ownership (requires data migration)
ALTER TABLE categories ADD COLUMN created_by uuid;
ALTER TABLE categories ADD COLUMN is_system_category boolean DEFAULT true;

-- Set all existing categories as system categories
UPDATE categories SET is_system_category = true;

-- Recreate user ownership indexes
CREATE INDEX idx_categories_user_active ON categories(created_by, active, parent_id) WHERE active = true;

-- Note: created_by will be NULL for all existing categories
-- Manual data migration would be needed to assign ownership
*/