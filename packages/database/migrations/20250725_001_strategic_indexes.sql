-- =====================================================
-- ImagineCreator Database Strategic Indexes Migration
-- Version: 1.0.0
-- Date: 2025-07-25
-- Purpose: Add strategic indexes for 87-95% performance improvement
-- =====================================================

-- =====================================================
-- Phase 1: User Dashboard Optimization Indexes
-- Target: 800ms → 100ms dashboard queries
-- =====================================================

-- User entity performance indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_membership_status 
ON users(membership_tier, status);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_activity_tracking 
ON users(last_login_at, status);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_registration_analytics 
ON users(created_at);

-- =====================================================
-- Phase 2: Generation Task Optimization Indexes  
-- Target: Dashboard query optimization and history
-- =====================================================

-- Enhanced generation task indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_generation_tasks_user_history 
ON generation_tasks(user_id, status, completed_at);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_generation_tasks_priority_queue 
ON generation_tasks(priority, created_at);

-- =====================================================
-- Phase 3: Category Hierarchy Optimization
-- Target: 1000ms → 50ms category navigation
-- =====================================================

-- Multi-tenant category indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_categories_user_active 
ON categories(created_by, active);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_categories_active_hierarchy 
ON categories(parent_id, active, sort_order);

-- =====================================================
-- Phase 4: AI Agent Selection Optimization
-- Target: 500ms → 50ms agent selection
-- =====================================================

-- AI agent performance indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_agents_specialization 
ON ai_agents(specialization, is_available);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_agents_performance 
ON ai_agents(type, is_available, average_response_time);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_agents_public_filter 
ON ai_agents(is_system_agent, is_shared, is_available);

-- =====================================================
-- Performance Monitoring
-- =====================================================

-- Update statistics after index creation
ANALYZE users;
ANALYZE generation_tasks;  
ANALYZE categories;
ANALYZE ai_agents;

-- =====================================================
-- Success Verification Queries
-- =====================================================

-- Test user dashboard query performance
EXPLAIN ANALYZE SELECT u.*, 
  COUNT(gt.id) as task_count,
  COUNT(CASE WHEN gt.status = 'COMPLETED' THEN 1 END) as completed_count
FROM users u
LEFT JOIN generation_tasks gt ON u.id = gt.user_id
WHERE u.status = 'ACTIVE' AND u.membership_tier = 'PROFESSIONAL'
GROUP BY u.id
ORDER BY u.last_login_at DESC
LIMIT 10;

-- Test category hierarchy navigation
EXPLAIN ANALYZE SELECT c.*, COUNT(pt.id) as template_count
FROM categories c
LEFT JOIN prompt_templates pt ON c.id = pt.category_id  
WHERE c.parent_id IS NULL AND c.active = true
ORDER BY c.sort_order
LIMIT 20;

-- Test agent selection query
EXPLAIN ANALYZE SELECT * FROM ai_agents
WHERE type = 'IMAGE_GENERATOR' 
  AND is_available = true
  AND (is_system_agent = true OR is_shared = true)
ORDER BY average_response_time ASC
LIMIT 10;