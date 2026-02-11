-- Add discovery_source column to account table
-- Version: V012
-- Description: Add discovery_source field to track how users heard about us
-- Author: ViPass Development Team

-- =============================================================================
-- ADD DISCOVERY SOURCE TO ACCOUNT TABLE
-- =============================================================================
-- The discovery_source field stores information about how users discovered
-- the platform (e.g., Facebook, LinkedIn, Google Search, referral, etc.)
-- =============================================================================

ALTER TABLE account
ADD COLUMN discovery_source VARCHAR(255);

-- Index for analytics queries
CREATE INDEX idx_account_discovery_source ON account(discovery_source);

-- Comment
COMMENT ON COLUMN account.discovery_source IS 'How the user discovered the platform (marketing analytics)';
