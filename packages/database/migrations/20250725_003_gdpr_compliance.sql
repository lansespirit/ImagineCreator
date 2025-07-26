-- =====================================================
-- ImagineCreator GDPR Compliance & Audit Trail Migration
-- Version: 1.0.0
-- Date: 2025-07-25
-- Purpose: Implement GDPR-compliant user data deletion with audit preservation
-- =====================================================

-- =====================================================
-- Phase 1: Add Audit Trail Anonymization Fields
-- =====================================================

-- Add user_id_hash columns for audit trail preservation
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS user_id_hash varchar(64) NULL;
ALTER TABLE security_audit_events ADD COLUMN IF NOT EXISTS user_id_hash varchar(64) NULL;

-- Add indexes for audit trail queries
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_user_hash 
ON audit_logs(user_id_hash) WHERE user_id_hash IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_security_audit_events_user_hash 
ON security_audit_events(user_id_hash) WHERE user_id_hash IS NOT NULL;

-- =====================================================
-- Phase 2: GDPR User Deletion Procedure
-- =====================================================

-- Create stored procedure for GDPR-compliant user deletion
CREATE OR REPLACE FUNCTION gdpr_delete_user(target_user_id uuid)
RETURNS RECORD AS $$
DECLARE
    user_hash varchar(64);
    deletion_stats RECORD;
    cascade_count int := 0;
    anonymized_count int := 0;
BEGIN
    -- Generate SHA-256 hash of user ID for audit trail preservation
    user_hash := encode(digest(target_user_id::text, 'sha256'), 'hex');
    
    -- Step 1: Anonymize audit logs (preserve analytics without PII)
    UPDATE audit_logs 
    SET user_id_hash = user_hash,
        -- Remove or hash any PII in metadata
        metadata = CASE 
            WHEN metadata IS NOT NULL THEN 
                jsonb_build_object('anonymized', true, 'hash', user_hash)
            ELSE NULL 
        END,
        -- Clear direct PII fields but keep operational data
        ip_address = 'ANONYMIZED',
        user_agent = 'ANONYMIZED'
    WHERE user_id = target_user_id;
    
    GET DIAGNOSTICS anonymized_count = ROW_COUNT;
    
    -- Step 2: Anonymize security audit events
    UPDATE security_audit_events 
    SET user_id_hash = user_hash,
        -- Remove PII from security context while preserving threat patterns
        user_context = CASE 
            WHEN user_context IS NOT NULL THEN 
                jsonb_build_object('anonymized', true, 'hash', user_hash)
            ELSE NULL 
        END,
        ip_address = 'ANONYMIZED',
        user_agent = 'ANONYMIZED'
    WHERE user_id = target_user_id;
    
    anonymized_count := anonymized_count + ROW_COUNT;
    
    -- Step 3: CASCADE DELETE user and all related personal data
    -- This will automatically delete due to CASCADE constraints:
    -- - GenerationTask, UserSession, PaymentMethod, UserMembership, etc.
    DELETE FROM users WHERE id = target_user_id;
    GET DIAGNOSTICS cascade_count = ROW_COUNT;
    
    -- Return deletion statistics
    SELECT cascade_count as deleted_users, 
           anonymized_count as anonymized_audit_records,
           user_hash as preserved_audit_hash
    INTO deletion_stats;
    
    RETURN deletion_stats;
    
EXCEPTION
    WHEN OTHERS THEN
        -- Rollback any partial changes
        RAISE EXCEPTION 'GDPR deletion failed for user %: %', target_user_id, SQLERRM;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- Phase 3: Data Retention and Cleanup Procedures
-- =====================================================

-- Create procedure to clean up expired audit logs
CREATE OR REPLACE FUNCTION cleanup_expired_audit_logs()
RETURNS INTEGER AS $$
DECLARE
    cleanup_count int := 0;
BEGIN
    -- Delete expired audit logs based on retention_date
    DELETE FROM audit_logs 
    WHERE retention_date IS NOT NULL 
      AND retention_date < NOW()
      AND (compliance_flags IS NULL OR NOT EXISTS (
          SELECT 1 FROM jsonb_array_elements(compliance_flags) AS flag
          WHERE flag->>'regulation' IN ('GDPR', 'CCPA')
      ));
    
    GET DIAGNOSTICS cleanup_count = ROW_COUNT;
    
    -- Clean up old security events (keep high/critical severity longer)
    DELETE FROM security_audit_events 
    WHERE timestamp < NOW() - INTERVAL '1 year'
      AND severity NOT IN ('HIGH', 'CRITICAL');
    
    cleanup_count := cleanup_count + ROW_COUNT;
    
    RETURN cleanup_count;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- Phase 4: Verification and Monitoring
-- =====================================================

-- Create view for GDPR compliance monitoring
CREATE OR REPLACE VIEW gdpr_compliance_status AS
SELECT 
    'audit_logs' as table_name,
    COUNT(*) as total_records,
    COUNT(user_id) as records_with_user_id,
    COUNT(user_id_hash) as anonymized_records,
    COUNT(CASE WHEN user_id IS NULL AND user_id_hash IS NOT NULL THEN 1 END) as fully_anonymized
FROM audit_logs
UNION ALL
SELECT 
    'security_audit_events' as table_name,
    COUNT(*) as total_records,
    COUNT(user_id) as records_with_user_id,
    COUNT(user_id_hash) as anonymized_records,
    COUNT(CASE WHEN user_id IS NULL AND user_id_hash IS NOT NULL THEN 1 END) as fully_anonymized
FROM security_audit_events;

-- =====================================================
-- Phase 5: Automated Cleanup Job Setup
-- =====================================================

-- Note: The following should be set up as a scheduled job (cron/pg_cron)
-- Example for pg_cron extension:
/*
-- Run cleanup every day at 2 AM
SELECT cron.schedule('gdpr-audit-cleanup', '0 2 * * *', 'SELECT cleanup_expired_audit_logs();');
*/

-- =====================================================
-- Testing and Verification Queries
-- =====================================================

-- Test GDPR deletion process (DO NOT RUN IN PRODUCTION WITHOUT BACKUP)
/*
-- Example usage:
SELECT * FROM gdpr_delete_user('TEST-USER-UUID-HERE'::uuid);
*/

-- Check compliance status
SELECT * FROM gdpr_compliance_status;

-- Verify audit trail anonymization
SELECT 
    COUNT(*) as total_audit_logs,
    COUNT(CASE WHEN user_id IS NOT NULL THEN 1 END) as with_user_id,
    COUNT(CASE WHEN user_id_hash IS NOT NULL THEN 1 END) as with_user_hash,
    COUNT(CASE WHEN user_id IS NULL AND user_id_hash IS NOT NULL THEN 1 END) as anonymized_only
FROM audit_logs;

-- Check for orphaned audit records (should have either user_id or user_id_hash)
SELECT COUNT(*) as orphaned_audit_records
FROM audit_logs 
WHERE user_id IS NULL AND user_id_hash IS NULL;

-- =====================================================
-- Security and Access Control
-- =====================================================

-- Limit access to GDPR functions to authorized roles only
REVOKE ALL ON FUNCTION gdpr_delete_user(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION cleanup_expired_audit_logs() FROM PUBLIC;

-- Grant access to specific roles (adjust as needed)
-- GRANT EXECUTE ON FUNCTION gdpr_delete_user(uuid) TO data_protection_officer;
-- GRANT EXECUTE ON FUNCTION cleanup_expired_audit_logs() TO system_admin;

-- =====================================================
-- ROLLBACK PROCEDURES (Emergency Use Only)
-- =====================================================

/*
-- ROLLBACK: Remove GDPR enhancements (DANGER - compliance loss)
DROP FUNCTION IF EXISTS gdpr_delete_user(uuid);
DROP FUNCTION IF EXISTS cleanup_expired_audit_logs();
DROP VIEW IF EXISTS gdpr_compliance_status;
ALTER TABLE audit_logs DROP COLUMN IF EXISTS user_id_hash;
ALTER TABLE security_audit_events DROP COLUMN IF EXISTS user_id_hash;
DROP INDEX IF EXISTS idx_audit_logs_user_hash;
DROP INDEX IF EXISTS idx_security_audit_events_user_hash;
*/