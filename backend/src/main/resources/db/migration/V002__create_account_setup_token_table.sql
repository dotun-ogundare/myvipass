-- Migration: Add account setup token table for chief admin onboarding
-- Version: V002
-- Description: Creates table to track account setup tokens sent via email during domain onboarding

CREATE TABLE account_setup_token (
    id BIGSERIAL PRIMARY KEY,
    token VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    domain_id BIGINT NOT NULL,
    expiry_date TIMESTAMP NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_setup_token_domain FOREIGN KEY (domain_id) REFERENCES domain(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX idx_setup_token_token ON account_setup_token(token);
CREATE INDEX idx_setup_token_email ON account_setup_token(email);
CREATE INDEX idx_setup_token_expiry ON account_setup_token(expiry_date);

-- Comments
COMMENT ON TABLE account_setup_token IS 'Tracks account setup tokens for chief admin onboarding process';
COMMENT ON COLUMN account_setup_token.token IS 'Unique setup token sent via email (UUID format)';
COMMENT ON COLUMN account_setup_token.email IS 'Email address of the chief admin being onboarded';
COMMENT ON COLUMN account_setup_token.domain_id IS 'Domain the chief admin will administer';
COMMENT ON COLUMN account_setup_token.expiry_date IS 'When the token expires (typically 72 hours from creation)';
COMMENT ON COLUMN account_setup_token.used IS 'Whether the token has been used to complete setup';
COMMENT ON COLUMN account_setup_token.created_at IS 'When the token was generated';
