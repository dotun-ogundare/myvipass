-- =============================================================================
-- V003: Add GLOBAL domain type for Super Admin
-- =============================================================================
-- Super admins operate globally across all domains and need a GLOBAL domain type
-- that is not limited to ESTATE, ORGANIZATION, or EVENT
-- =============================================================================

-- Drop the existing constraint on domain.type
ALTER TABLE domain DROP CONSTRAINT IF EXISTS domain_type_check;

-- Add new constraint that includes GLOBAL
ALTER TABLE domain ADD CONSTRAINT domain_type_check 
    CHECK (type IN ('GLOBAL', 'ESTATE', 'ORGANIZATION', 'EVENT'));
