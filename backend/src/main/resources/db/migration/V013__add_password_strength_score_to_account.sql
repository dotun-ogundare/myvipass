-- Add password_strength_score column to account table
-- Stores the zxcvbn password strength score (0-100) for analytics and security monitoring

ALTER TABLE account ADD COLUMN password_strength_score INTEGER;

COMMENT ON COLUMN account.password_strength_score IS 'Password strength score (0-100) calculated by zxcvbn during account setup';
