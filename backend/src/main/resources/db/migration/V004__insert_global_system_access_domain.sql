-- =============================================================================
-- V004: Insert Global System Access domain and link super admins
-- =============================================================================
-- Creates the Global System Access domain and links all existing accounts to it
-- with SUPER_ADMIN role
-- =============================================================================

-- Insert Global System Access domain if it doesn't exist
INSERT INTO domain (name, type, address, domain_status)
SELECT 'Global System Access', 'GLOBAL', 'Global', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM domain WHERE name = 'Global System Access');

-- Link existing super admin accounts to Global System Access domain
INSERT INTO domain_membership (account_id, domain_id, membership_status, added_by)
SELECT 
    a.id,
    d.id,
    'ACTIVE',
    a.id
FROM account a
CROSS JOIN domain d
WHERE d.name = 'Global System Access'
  AND NOT EXISTS (
      SELECT 1 FROM domain_membership dm 
      WHERE dm.account_id = a.id AND dm.domain_id = d.id
  );

-- Grant SUPER_ADMIN role to all accounts linked to Global System Access
INSERT INTO domain_role (membership_id, role)
SELECT 
    dm.id,
    'SUPER_ADMIN'
FROM domain_membership dm
JOIN domain d ON dm.domain_id = d.id
WHERE d.name = 'Global System Access'
  AND NOT EXISTS (
      SELECT 1 FROM domain_role dr 
      WHERE dr.membership_id = dm.id AND dr.role = 'SUPER_ADMIN'
  );
