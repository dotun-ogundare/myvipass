-- Restore Global System Access domain for existing super admin account
-- Run this script in your PostgreSQL database

-- Step 1: Insert Global System Access domain
INSERT INTO domain (id, name, type, address, domain_status, created_at, updated_at)
VALUES (
    gen_random_uuid(),
    'Global System Access',
    'GLOBAL',
    'Global',
    'ACTIVE',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
)
ON CONFLICT DO NOTHING;

-- Step 2: Create membership for super admin account (linking account to domain)
-- Replace 'your-admin-email@example.com' with your actual super admin email
INSERT INTO domain_membership (id, account_id, domain_id, membership_status, added_by_id, created_at)
SELECT 
    gen_random_uuid(),
    a.id,
    d.id,
    'ACTIVE',
    a.id,
    CURRENT_TIMESTAMP
FROM account a
CROSS JOIN domain d
WHERE a.email = 'admin@myvipass.com'  -- UPDATE THIS EMAIL IF DIFFERENT
  AND d.name = 'Global System Access'
  AND NOT EXISTS (
      SELECT 1 FROM domain_membership dm 
      WHERE dm.account_id = a.id AND dm.domain_id = d.id
  );

-- Step 3: Add SUPER_ADMIN role to the membership
INSERT INTO domain_role (id, membership_id, role, created_at)
SELECT 
    gen_random_uuid(),
    dm.id,
    'SUPER_ADMIN',
    CURRENT_TIMESTAMP
FROM domain_membership dm
JOIN account a ON dm.account_id = a.id
JOIN domain d ON dm.domain_id = d.id
WHERE a.email = 'admin@myvipass.com'  -- UPDATE THIS EMAIL IF DIFFERENT
  AND d.name = 'Global System Access'
  AND NOT EXISTS (
      SELECT 1 FROM domain_role dr 
      WHERE dr.membership_id = dm.id AND dr.role = 'SUPER_ADMIN'
  );

-- Verify the setup
SELECT 
    a.email,
    a.full_name,
    d.name as domain_name,
    d.type as domain_type,
    dm.membership_status,
    dr.role
FROM account a
JOIN domain_membership dm ON a.id = dm.account_id
JOIN domain d ON dm.domain_id = d.id
LEFT JOIN domain_role dr ON dm.id = dr.membership_id
WHERE d.name = 'Global System Access';
