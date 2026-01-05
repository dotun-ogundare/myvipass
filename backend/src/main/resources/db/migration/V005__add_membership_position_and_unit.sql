-- Add membership_position and membership_unit columns to domain_membership table
-- V005__add_membership_position_and_unit.sql

ALTER TABLE domain_membership
ADD COLUMN membership_position VARCHAR(100),
ADD COLUMN membership_unit VARCHAR(100);

COMMENT ON COLUMN domain_membership.membership_position IS 'Job title/position of the member within the domain';
COMMENT ON COLUMN domain_membership.membership_unit IS 'Department/unit of the member within the domain';
