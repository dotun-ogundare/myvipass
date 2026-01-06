import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Menu, MenuItem, IconButton, Chip } from '@mui/material'
import { AccountCircle, Business, LogoutOutlined } from '@mui/icons-material'
import '../styles/global.css'

export const Navbar: React.FC = () => {
  const { user, activeDomain, logout, isSuperAdmin } = useAuth()
  const navigate = useNavigate()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  // Get user's role for display
  const getUserRole = (): string => {
    if (isSuperAdmin) {
      return 'SUPER ADMIN'
    }

    const roles = activeDomain?.roles
    if (!roles || roles.trim() === '') {
      return 'User'
    }

    // Convert roles to array
    const roleList = roles.split(',').map((r) => r.trim())

    // Role hierarchy
    const roleHierarchy: Record<string, number> = {
      DOMAIN_CHIEF_ADMIN: 4,
      CHIEF_ADMIN: 4,
      DOMAIN_ADMIN: 3,
      ADMIN: 3,
      DOMAIN_SECURITY_CONTROL: 2,
      SECURITY_CONTROL: 2,
      DOMAIN_USER: 1,
      USER: 1,
    }

    // Find the highest role
    let highestRole = roleList[0]
    let highestPriority = 0

    roleList.forEach((role) => {
      const cleaned = role.replace('ROLE_', '').replace('DOMAIN_', '')
      const priority = roleHierarchy[cleaned] || 0
      if (priority > highestPriority) {
        highestPriority = priority
        highestRole = role
      }
    })

    // Format the highest role for display
    const cleaned = highestRole.replace('ROLE_', '').replace('DOMAIN_', '')
    return cleaned
      .split('_')
      .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ')
  }

  return (
    <nav style={navStyle}>
      <div style={containerStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Business sx={{ color: 'white', fontSize: '28px' }} />
          <Link to="/" style={logoStyle}>
            <h1 style={{ margin: 0 }}>ViPass</h1>
          </Link>
          <Chip
            label={getUserRole()}
            size="small"
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              fontWeight: 600,
              fontSize: '0.75rem',
              height: '24px',
            }}
          />
        </div>

        <div style={menuStyle}>
          {user && (
            <>
              {!isSuperAdmin && (
                <Link to="/domains" style={linkStyle}>
                  Domains
                </Link>
              )}
              <Link to="/accounts" style={linkStyle}>
                Accounts
              </Link>
              {activeDomain && !isSuperAdmin && (
                <Link to="/memberships" style={linkStyle}>
                  Memberships
                </Link>
              )}

              <div style={userInfoStyle}>
                {isSuperAdmin && (
                  <>
                    <IconButton onClick={handleMenuOpen} size="small">
                      <AccountCircle />
                    </IconButton>
                    <Menu
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl)}
                      onClose={handleMenuClose}
                      anchorOrigin={{
                        vertical: 'bottom',
                        horizontal: 'right',
                      }}
                      transformOrigin={{
                        vertical: 'top',
                        horizontal: 'right',
                      }}
                    >
                      <MenuItem disabled>
                        <div style={{ padding: '8px' }}>
                          <div style={{ fontWeight: 600, marginBottom: '4px' }}>
                            My Account
                          </div>
                          <div
                            style={{ fontSize: '0.875rem', color: '#64748b' }}
                          >
                            Domain: Global System Access
                          </div>
                          <div
                            style={{ fontSize: '0.875rem', color: '#64748b' }}
                          >
                            Role: Super Admin
                          </div>
                          <div
                            style={{ fontSize: '0.875rem', color: '#64748b' }}
                          >
                            Email: {user.email}
                          </div>
                        </div>
                      </MenuItem>
                    </Menu>
                  </>
                )}
                {!isSuperAdmin && activeDomain && (
                  <span style={domainBadgeStyle}>
                    {activeDomain.domainName}
                  </span>
                )}
                <span style={usernameStyle}>
                  {user.firstName} {user.lastName}
                </span>
                <button
                  onClick={handleLogout}
                  className="btn btn-secondary"
                  style={{
                    fontSize: '0.875rem',
                    padding: '0.5rem 1rem',
                    background: 'transparent',
                    border: 'none',
                    color: 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <LogoutOutlined sx={{ fontSize: '18px' }} />
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

const navStyle: React.CSSProperties = {
  background: '#1976d2',
  borderBottom: 'none',
  padding: '1rem 0',
  boxShadow: 'none',
}

const containerStyle: React.CSSProperties = {
  maxWidth: '1400px',
  margin: '0 auto',
  padding: '0 2rem',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
}

const logoStyle: React.CSSProperties = {
  textDecoration: 'none',
  color: 'white',
  fontWeight: 'bold',
  fontSize: '1.5rem',
}

const menuStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '2rem',
}

const linkStyle: React.CSSProperties = {
  textDecoration: 'none',
  color: 'white',
  fontWeight: '500',
  transition: 'color 0.2s',
}

const userInfoStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '1rem',
  paddingLeft: '1rem',
  borderLeft: '1px solid rgba(255, 255, 255, 0.2)',
}

const domainBadgeStyle: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.2)',
  color: 'white',
  padding: '0.25rem 0.75rem',
  borderRadius: '9999px',
  fontSize: '0.75rem',
  fontWeight: '500',
}

const usernameStyle: React.CSSProperties = {
  color: '#1e293b',
  fontSize: '0.875rem',
  fontWeight: '500',
}
