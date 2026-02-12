-- ViPass Database Schema - Move nickname from contact to account_contact
-- Version: V015
-- Description: Move nickname column from contact table to account_contact join table
--              This allows different accounts to have different nicknames for the same contact
-- Author: ViPass Development Team
-- Date: 2025-02-12

-- =============================================================================
-- ADD NICKNAME TO ACCOUNT_CONTACT TABLE
-- =============================================================================
-- Each account can have their own nickname for a contact
-- =============================================================================

ALTER TABLE account_contact 
ADD COLUMN nickname VARCHAR(255);

-- =============================================================================
-- REMOVE NICKNAME FROM CONTACT TABLE
-- =============================================================================
-- Nickname is now relationship-specific, not contact-specific
-- =============================================================================

ALTER TABLE contact 
DROP COLUMN IF EXISTS nickname;

-- =============================================================================
-- DATABASE COMMENTS
-- =============================================================================

COMMENT ON COLUMN account_contact.nickname IS 'User-defined nickname for the contact, specific to this account-contact relationship';
