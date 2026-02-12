-- ViPass Database Schema - Contact Tables Migration
-- Version: V014
-- Description: Create contact and account_contact tables for cross-domain contact management
-- Author: ViPass Development Team
-- Date: 2025-02-12

-- =============================================================================
-- CONTACT TABLE
-- =============================================================================
-- Represents contacts that are owned by accounts across domains.
-- A contact can be linked to multiple accounts.
-- Contacts follow accounts regardless of domain membership.
-- 
-- Uniqueness constraints:
-- 1. Email + phone pair: When both exist, they must be jointly unique
-- 2. Email only: When phone is NULL, email must be unique among NULL phone records
-- 3. Phone only: When email is NULL, phone must be unique among NULL email records
-- =============================================================================

CREATE TABLE contact (
    id BIGSERIAL PRIMARY KEY,
    contact_name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    gender VARCHAR(50) CHECK (gender IN ('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY')),
    phone VARCHAR(50),
    nickname VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Constraint 1: Jointly unique when both email and phone are present
    -- This allows combinations like (email=A, phone=1) and (email=A, phone=2) to coexist
    -- But prevents (email=A, phone=1) from being duplicated
    CONSTRAINT unique_email_phone_pair UNIQUE (email, phone)
);

-- Constraint 2: Unique email when phone is NULL
-- Ensures only one contact can have a specific email with no phone
CREATE UNIQUE INDEX unique_email_null_phone 
    ON contact (email) 
    WHERE phone IS NULL;

-- Constraint 3: Unique phone when email is NULL
-- Ensures only one contact can have a specific phone with no email
CREATE UNIQUE INDEX unique_phone_null_email 
    ON contact (phone) 
    WHERE email IS NULL;

-- Indexes for performance
CREATE INDEX idx_contact_email ON contact(email);
CREATE INDEX idx_contact_phone ON contact(phone);
CREATE INDEX idx_contact_name ON contact(contact_name);

-- =============================================================================
-- ACCOUNT_CONTACT JOIN TABLE
-- =============================================================================
-- Establishes many-to-many relationship between accounts and contacts.
-- An account can have multiple contacts.
-- A contact can belong to multiple accounts.
-- =============================================================================

CREATE TABLE account_contact (
    id BIGSERIAL PRIMARY KEY,
    account_id BIGINT NOT NULL REFERENCES account(id) ON DELETE CASCADE,
    contact_id BIGINT NOT NULL REFERENCES contact(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Each account-contact relationship must be unique
    CONSTRAINT uq_account_contact UNIQUE(account_id, contact_id)
);

-- Indexes for performance
CREATE INDEX idx_account_contact_account_id ON account_contact(account_id);
CREATE INDEX idx_account_contact_contact_id ON account_contact(contact_id);

-- =============================================================================
-- DATABASE COMMENTS
-- =============================================================================

COMMENT ON TABLE contact IS 'Global contacts that can be shared across accounts and domains';
COMMENT ON COLUMN contact.contact_name IS 'Contact full name (from visitor name in appointment)';
COMMENT ON COLUMN contact.email IS 'Contact email address';
COMMENT ON COLUMN contact.phone IS 'Contact phone number';
COMMENT ON COLUMN contact.gender IS 'Contact gender';
COMMENT ON COLUMN contact.nickname IS 'User-defined nickname for the contact';

COMMENT ON TABLE account_contact IS 'Join table linking accounts to their contacts';
COMMENT ON COLUMN account_contact.account_id IS 'Reference to the account owning the contact';
COMMENT ON COLUMN account_contact.contact_id IS 'Reference to the contact';
