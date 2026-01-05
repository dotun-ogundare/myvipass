-- ViPass Database Schema - Add Domain Location Fields
-- Version: V006
-- Description: Add city, state, and country columns to domain table
-- Author: ViPass Development Team
-- Date: 2026-01-05

ALTER TABLE domain
ADD COLUMN city VARCHAR(100),
ADD COLUMN state VARCHAR(100),
ADD COLUMN country VARCHAR(100);

-- Indexes for searching by location
CREATE INDEX idx_domain_city ON domain(city);
CREATE INDEX idx_domain_state ON domain(state);
CREATE INDEX idx_domain_country ON domain(country);
