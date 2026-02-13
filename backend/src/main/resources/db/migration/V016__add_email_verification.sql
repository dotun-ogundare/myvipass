-- Add email_verified column to account table
-- By default, existing accounts are considered verified (they registered before this feature)
ALTER TABLE account ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT TRUE;

-- Create email verification token table
CREATE TABLE email_verification_token (
    id BIGSERIAL PRIMARY KEY,
    account_id BIGINT NOT NULL,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_email_verification_account 
        FOREIGN KEY (account_id) 
        REFERENCES account(id)
        ON DELETE CASCADE
);

-- Create indexes for performance
CREATE INDEX idx_email_verification_token ON email_verification_token(token);
CREATE INDEX idx_email_verification_account ON email_verification_token(account_id);
CREATE INDEX idx_email_verification_expires ON email_verification_token(expires_at);

-- Comment for clarity
COMMENT ON COLUMN account.email_verified IS 'Whether the email has been verified. Accounts with unverified emails cannot log in.';
