-- ViPass Database Schema - Initial Migration
-- Version: V001
-- Description: Create core tables for multi-tenant access control system
-- Author: ViPass Development Team
-- Date: 2025-12-28

-- =============================================================================
-- ACCOUNT TABLE
-- =============================================================================
-- Represents a real human user who can authenticate into the system.
-- One account can belong to multiple domains with different roles.
-- =============================================================================

CREATE TABLE account (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    last_login TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_account_email ON account(email);
CREATE INDEX idx_account_is_locked ON account(is_locked);

-- =============================================================================
-- DOMAIN TABLE
-- =============================================================================
-- Represents a tenant (Estate, Organization, or Event).
-- Each domain is isolated from others.
-- =============================================================================

CREATE TABLE domain (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('ESTATE', 'ORGANIZATION', 'EVENT')),
    address TEXT,
    phone VARCHAR(50),
    info TEXT,
    logo_url VARCHAR(500),
    domain_status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE' CHECK (domain_status IN ('ACTIVE', 'SUSPENDED', 'ARCHIVED')),
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_domain_type ON domain(type);
CREATE INDEX idx_domain_status ON domain(domain_status);
CREATE INDEX idx_domain_start_date ON domain(start_date);
CREATE INDEX idx_domain_end_date ON domain(end_date);

-- =============================================================================
-- DOMAIN_MEMBERSHIP TABLE
-- =============================================================================
-- Links an account to a domain with status tracking.
-- An account can have multiple memberships (one per domain).
-- =============================================================================

CREATE TABLE domain_membership (
    id BIGSERIAL PRIMARY KEY,
    account_id BIGINT NOT NULL REFERENCES account(id) ON DELETE CASCADE,
    domain_id BIGINT NOT NULL REFERENCES domain(id) ON DELETE CASCADE,
    membership_status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE' CHECK (membership_status IN ('ACTIVE', 'SUSPENDED')),
    added_by BIGINT REFERENCES account(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_account_domain UNIQUE(account_id, domain_id)
);

-- Indexes
CREATE INDEX idx_membership_account_id ON domain_membership(account_id);
CREATE INDEX idx_membership_domain_id ON domain_membership(domain_id);
CREATE INDEX idx_membership_status ON domain_membership(membership_status);
CREATE INDEX idx_membership_added_by ON domain_membership(added_by);

-- =============================================================================
-- DOMAIN_ROLE TABLE
-- =============================================================================
-- Assigns roles to domain memberships.
-- A membership can have multiple roles within the same domain.
-- =============================================================================

CREATE TABLE domain_role (
    id BIGSERIAL PRIMARY KEY,
    membership_id BIGINT NOT NULL REFERENCES domain_membership(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL CHECK (role IN ('SUPER_ADMIN', 'DOMAIN_CHIEF_ADMIN', 'DOMAIN_ADMIN', 'DOMAIN_USER', 'DOMAIN_SECURITY_CONTROL')),
    CONSTRAINT uq_membership_role UNIQUE(membership_id, role)
);

-- Indexes
CREATE INDEX idx_role_membership_id ON domain_role(membership_id);
CREATE INDEX idx_role_role ON domain_role(role);

-- =============================================================================
-- DOMAIN_USER_PROFILE TABLE
-- =============================================================================
-- Stores domain-specific professional/contextual information for members.
-- =============================================================================

CREATE TABLE domain_user_profile (
    id BIGSERIAL PRIMARY KEY,
    membership_id BIGINT NOT NULL UNIQUE REFERENCES domain_membership(id) ON DELETE CASCADE,
    division VARCHAR(255),
    location VARCHAR(255),
    premises_number VARCHAR(100),
    position VARCHAR(255)
);

-- Index
CREATE INDEX idx_profile_membership_id ON domain_user_profile(membership_id);

-- =============================================================================
-- VISITOR TABLE
-- =============================================================================
-- Represents a visitor within a domain.
-- Same person can exist as different visitors in different domains.
-- =============================================================================

CREATE TABLE visitor (
    id BIGSERIAL PRIMARY KEY,
    domain_id BIGINT NOT NULL REFERENCES domain(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    gender VARCHAR(50) CHECK (gender IN ('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY')),
    is_blacklisted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_visitor_domain_id ON visitor(domain_id);
CREATE INDEX idx_visitor_email ON visitor(email);
CREATE INDEX idx_visitor_phone ON visitor(phone);
CREATE INDEX idx_visitor_blacklisted ON visitor(is_blacklisted);
CREATE INDEX idx_visitor_domain_blacklisted ON visitor(domain_id, is_blacklisted);

-- =============================================================================
-- APPOINTMENT TABLE
-- =============================================================================
-- Represents a scheduled visit within a domain.
-- =============================================================================

CREATE TABLE appointment (
    id BIGSERIAL PRIMARY KEY,
    domain_id BIGINT NOT NULL REFERENCES domain(id) ON DELETE CASCADE,
    host_membership_id BIGINT NOT NULL REFERENCES domain_membership(id) ON DELETE CASCADE,
    visitor_id BIGINT NOT NULL REFERENCES visitor(id) ON DELETE CASCADE,
    appointment_start TIMESTAMP NOT NULL,
    appointment_end TIMESTAMP NOT NULL,
    purpose TEXT,
    security_note TEXT,
    visitor_note TEXT,
    identity_means VARCHAR(255),
    permitted_companion_count INTEGER NOT NULL DEFAULT 0,
    permit_vehicle BOOLEAN NOT NULL DEFAULT TRUE,
    expected_vehicle_count INTEGER NOT NULL DEFAULT 0,
    vehicle_description TEXT,
    is_paid_event BOOLEAN NOT NULL DEFAULT FALSE,
    payment_reference VARCHAR(255),
    use_sms_code BOOLEAN NOT NULL DEFAULT FALSE,
    sms_code VARCHAR(20),
    qr_uuid_encrypted VARCHAR(500) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'CANCELED', 'EXPIRED', 'CURRENT', 'USED')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_appointment_domain_id ON appointment(domain_id);
CREATE INDEX idx_appointment_host_id ON appointment(host_membership_id);
CREATE INDEX idx_appointment_visitor_id ON appointment(visitor_id);
CREATE INDEX idx_appointment_status ON appointment(status);
CREATE INDEX idx_appointment_start ON appointment(appointment_start);
CREATE INDEX idx_appointment_end ON appointment(appointment_end);
CREATE INDEX idx_appointment_qr_uuid ON appointment(qr_uuid_encrypted);
CREATE INDEX idx_appointment_domain_status ON appointment(domain_id, status);

-- =============================================================================
-- ACCESS_SESSION TABLE
-- =============================================================================
-- Tracks check-in and check-out events for appointments.
-- =============================================================================

CREATE TABLE access_session (
    id BIGSERIAL PRIMARY KEY,
    appointment_id BIGINT NOT NULL REFERENCES appointment(id) ON DELETE CASCADE,
    check_in_time TIMESTAMP NOT NULL,
    check_out_time TIMESTAMP,
    check_in_by BIGINT NOT NULL REFERENCES domain_membership(id) ON DELETE CASCADE,
    check_out_by BIGINT REFERENCES domain_membership(id) ON DELETE SET NULL,
    checkout_mode VARCHAR(50) CHECK (checkout_mode IN ('NORMAL', 'MANUAL')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_access_session_appointment_id ON access_session(appointment_id);
CREATE INDEX idx_access_session_check_in_time ON access_session(check_in_time);
CREATE INDEX idx_access_session_check_out_time ON access_session(check_out_time);
CREATE INDEX idx_access_session_check_in_by ON access_session(check_in_by);

-- =============================================================================
-- SECURITY_REMARK TABLE
-- =============================================================================
-- Records security observations and conduct assessments.
-- =============================================================================

CREATE TABLE security_remark (
    id BIGSERIAL PRIMARY KEY,
    appointment_id BIGINT NOT NULL REFERENCES appointment(id) ON DELETE CASCADE,
    conduct VARCHAR(50) NOT NULL CHECK (conduct IN ('NORMAL', 'BAD', 'ALARM')),
    remark TEXT,
    share_with_host BOOLEAN NOT NULL DEFAULT FALSE,
    created_by BIGINT NOT NULL REFERENCES domain_membership(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_security_remark_appointment_id ON security_remark(appointment_id);
CREATE INDEX idx_security_remark_conduct ON security_remark(conduct);
CREATE INDEX idx_security_remark_created_by ON security_remark(created_by);

-- =============================================================================
-- DOMAIN_BROADCAST_MESSAGE TABLE
-- =============================================================================
-- Chief admin announcements to domain members.
-- =============================================================================

CREATE TABLE domain_broadcast_message (
    id BIGSERIAL PRIMARY KEY,
    domain_id BIGINT NOT NULL REFERENCES domain(id) ON DELETE CASCADE,
    sender_membership_id BIGINT NOT NULL REFERENCES domain_membership(id) ON DELETE CASCADE,
    target_audience VARCHAR(50) NOT NULL CHECK (target_audience IN ('SECURITY_ONLY', 'ADMIN_ONLY', 'USERS_ONLY', 'ALL')),
    subject VARCHAR(500) NOT NULL,
    message_body TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_broadcast_domain_id ON domain_broadcast_message(domain_id);
CREATE INDEX idx_broadcast_sender_id ON domain_broadcast_message(sender_membership_id);
CREATE INDEX idx_broadcast_created_at ON domain_broadcast_message(created_at);

-- =============================================================================
-- AUDIT_LOG TABLE
-- =============================================================================
-- Complete audit trail of sensitive operations.
-- =============================================================================

CREATE TABLE audit_log (
    id BIGSERIAL PRIMARY KEY,
    domain_id BIGINT REFERENCES domain(id) ON DELETE SET NULL,
    actor_membership_id BIGINT REFERENCES domain_membership(id) ON DELETE SET NULL,
    action VARCHAR(255) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id BIGINT,
    metadata JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_audit_domain_id ON audit_log(domain_id);
CREATE INDEX idx_audit_actor_id ON audit_log(actor_membership_id);
CREATE INDEX idx_audit_entity_type ON audit_log(entity_type);
CREATE INDEX idx_audit_entity_id ON audit_log(entity_id);
CREATE INDEX idx_audit_created_at ON audit_log(created_at);
CREATE INDEX idx_audit_metadata ON audit_log USING GIN(metadata);

-- =============================================================================
-- APPOINTMENT_EVENT TABLE
-- =============================================================================
-- Tracks all key events in the lifecycle of an appointment.
-- =============================================================================

CREATE TABLE appointment_event (
    id BIGSERIAL PRIMARY KEY,
    domain_id BIGINT NOT NULL REFERENCES domain(id) ON DELETE CASCADE,
    appointment_id BIGINT NOT NULL REFERENCES appointment(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('CREATED', 'UPDATED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELED', 'EXPIRED')),
    performed_by BIGINT REFERENCES domain_membership(id) ON DELETE SET NULL,
    event_note TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_appointment_event_domain_id ON appointment_event(domain_id);
CREATE INDEX idx_appointment_event_appointment_id ON appointment_event(appointment_id);
CREATE INDEX idx_appointment_event_type ON appointment_event(event_type);
CREATE INDEX idx_appointment_event_created_at ON appointment_event(created_at);

-- =============================================================================
-- DATABASE COMMENTS
-- =============================================================================

COMMENT ON TABLE account IS 'Global user accounts for authentication';
COMMENT ON TABLE domain IS 'Tenants (Estates, Organizations, Events)';
COMMENT ON TABLE domain_membership IS 'Account membership in domains';
COMMENT ON TABLE domain_role IS 'Roles assigned to domain memberships';
COMMENT ON TABLE domain_user_profile IS 'Domain-specific user profile information';
COMMENT ON TABLE visitor IS 'Domain-scoped visitors';
COMMENT ON TABLE appointment IS 'Scheduled visits';
COMMENT ON TABLE access_session IS 'Check-in/check-out tracking';
COMMENT ON TABLE security_remark IS 'Security observations and conduct assessments';
COMMENT ON TABLE domain_broadcast_message IS 'Domain-wide announcements';
COMMENT ON TABLE audit_log IS 'System-wide audit trail';
COMMENT ON TABLE appointment_event IS 'Appointment lifecycle events';

-- =============================================================================
-- INITIAL DATA (Optional - for development/testing)
-- =============================================================================

-- Note: In production, initial admin account should be created through secure process
-- Password: Admin@123 (hashed with BCrypt - $2a$10$...)
-- This should be changed immediately after first login

-- Uncomment below for development/testing only:
/*
INSERT INTO account (email, password_hash, full_name, phone, is_locked)
VALUES ('superadmin@myvipass.com', '$2a$10$XqjKz0QJW8qBHQTnXYWxMOZvPVXqYm3GZD1fFQVxvBw1QpHZXYNkS', 'Super Administrator', '+1234567890', FALSE);
*/
