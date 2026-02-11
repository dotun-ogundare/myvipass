-- Create affiliate table for affiliate marketing program
-- Version: V010
-- Description: Create affiliate table to manage affiliate marketing
-- Author: ViPass Development Team

-- =============================================================================
-- AFFILIATE TABLE
-- =============================================================================
-- Represents an account's participation in the affiliate marketing program.
-- Each account can have at most one affiliate record.
-- Tracks social media profiles and credit points earned through marketing.
-- =============================================================================

CREATE TABLE affiliate (
    id BIGSERIAL PRIMARY KEY,
    account_id BIGINT NOT NULL UNIQUE REFERENCES account(id) ON DELETE CASCADE,
    linkedin VARCHAR(500),
    facebook VARCHAR(500),
    x VARCHAR(500),
    instagram VARCHAR(500),
    lekeelekee VARCHAR(500),
    credit_points INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACTIVE', 'SUSPENDED')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_affiliate_account_id ON affiliate(account_id);
CREATE INDEX idx_affiliate_status ON affiliate(status);
CREATE INDEX idx_affiliate_credit_points ON affiliate(credit_points);

-- Comments
COMMENT ON TABLE affiliate IS 'Affiliate marketing program participants';
COMMENT ON COLUMN affiliate.account_id IS 'Reference to the account participating in affiliate program';
COMMENT ON COLUMN affiliate.linkedin IS 'LinkedIn profile URL';
COMMENT ON COLUMN affiliate.facebook IS 'Facebook profile URL';
COMMENT ON COLUMN affiliate.x IS 'X (formerly Twitter) profile URL';
COMMENT ON COLUMN affiliate.instagram IS 'Instagram profile URL';
COMMENT ON COLUMN affiliate.lekeelekee IS 'Lekeelekee profile URL';
COMMENT ON COLUMN affiliate.credit_points IS 'Points earned through affiliate activities';
COMMENT ON COLUMN affiliate.status IS 'Affiliate status: PENDING (awaiting approval), ACTIVE (approved), SUSPENDED (temporarily disabled)';
