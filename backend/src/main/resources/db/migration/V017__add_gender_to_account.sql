-- Add gender column to account table for referral program registration
ALTER TABLE account ADD COLUMN gender VARCHAR(50);

COMMENT ON COLUMN account.gender IS 'Gender of the user (male, female, other, prefer_not_to_say)';
