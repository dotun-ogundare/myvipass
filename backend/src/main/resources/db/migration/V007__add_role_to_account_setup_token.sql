-- Add role column to account_setup_token table
-- This allows differentiation between chief admin and regular member setup flows

ALTER TABLE account_setup_token
ADD COLUMN role VARCHAR(50);

-- Add index for better query performance
CREATE INDEX idx_account_setup_token_role ON account_setup_token(role);

-- Update existing records to set role as DOMAIN_CHIEF_ADMIN (legacy tokens)
UPDATE account_setup_token
SET role = 'DOMAIN_CHIEF_ADMIN'
WHERE role IS NULL;

-- Add comment to document the purpose
COMMENT ON COLUMN account_setup_token.role IS 'The role being assigned to the user during setup (e.g., DOMAIN_CHIEF_ADMIN, DOMAIN_USER, DOMAIN_ADMIN)';
