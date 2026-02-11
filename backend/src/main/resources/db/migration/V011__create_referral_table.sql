-- Create referral table for referral program
-- Version: V011
-- Description: Create referral table to track who referred whom
-- Author: ViPass Development Team

-- =============================================================================
-- REFERRAL TABLE
-- =============================================================================
-- Tracks the referral relationship between accounts.
-- The inviter is the account who shared their referral code.
-- The invitee is the new account who signed up using that code.
-- =============================================================================

CREATE TABLE referral (
    id BIGSERIAL PRIMARY KEY,
    inviter_id BIGINT NOT NULL REFERENCES account(id) ON DELETE CASCADE,
    invitee_id BIGINT NOT NULL UNIQUE REFERENCES account(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_referral_inviter_id ON referral(inviter_id);
CREATE INDEX idx_referral_invitee_id ON referral(invitee_id);
CREATE INDEX idx_referral_created_at ON referral(created_at);

-- Comments
COMMENT ON TABLE referral IS 'Referral relationships between accounts';
COMMENT ON COLUMN referral.inviter_id IS 'Account who invited the new user (shared referral code)';
COMMENT ON COLUMN referral.invitee_id IS 'New account who signed up using the referral code';
