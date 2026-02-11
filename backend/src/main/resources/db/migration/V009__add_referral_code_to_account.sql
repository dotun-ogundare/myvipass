-- Add referral_code column to account table
-- Version: V009
-- Description: Add referral_code field for referral program
-- Author: ViPass Development Team

-- =============================================================================
-- ADD REFERRAL CODE TO ACCOUNT TABLE
-- =============================================================================
-- The referral_code is a unique, nullable field that will be auto-generated
-- when an account subscribes to the referral program.
-- This code is shared with potential invitees to track referrals.
-- =============================================================================

ALTER TABLE account
ADD COLUMN referral_code VARCHAR(50) UNIQUE;

-- Index for performance when looking up accounts by referral code
CREATE INDEX idx_account_referral_code ON account(referral_code);

-- Comment
COMMENT ON COLUMN account.referral_code IS 'Unique referral code generated when user joins referral program';
