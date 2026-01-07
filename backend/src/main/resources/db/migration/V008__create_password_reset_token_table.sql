-- Create password reset token table
CREATE TABLE password_reset_token (
    id BIGSERIAL PRIMARY KEY,
    account_id BIGINT NOT NULL,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_password_reset_account 
        FOREIGN KEY (account_id) 
        REFERENCES account(id)
        ON DELETE CASCADE
);

-- Create indexes for performance
CREATE INDEX idx_password_reset_token ON password_reset_token(token);
CREATE INDEX idx_password_reset_account ON password_reset_token(account_id);
CREATE INDEX idx_password_reset_expires ON password_reset_token(expires_at);
