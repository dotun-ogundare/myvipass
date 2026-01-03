import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Menu, MenuItem, IconButton, Avatar } from '@mui/material'
import { AccountCircle } from '@mui/icons-material'
import '../styles/global.css'

export const Navbar: React.FC = () => {
  const { user, activeDomain, logout } = useAuth()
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

  const isSuperAdmin = activeDomain?.domainName === 'Global System Access'

  return (
    <nav style={navStyle}>
      <div style={containerStyle}>
        <Link to="/" style={logoStyle}>
          <h1>ViPass</h1>
        </Link>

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
                  style={{ fontSize: '0.75rem', padding: '0.375rem 0.75rem' }}
                >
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
  background: 'white',
  borderBottom: '1px solid #e2e8f0',
  padding: '1rem 0',
  boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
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
  color: '#2563eb',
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
  color: '#64748b',
  fontWeight: '500',
  transition: 'color 0.2s',
}

const userInfoStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '1rem',
  paddingLeft: '1rem',
  borderLeft: '1px solid #e2e8f0',
}

const domainBadgeStyle: React.CSSProperties = {
  background: '#dbeafe',
  color: '#1e40af',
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
