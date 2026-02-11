import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  Menu,
  MenuItem,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Typography,
  Snackbar,
  Alert,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import {
  AccountCircle,
  Business,
  LogoutOutlined,
  Settings,
  Edit,
  Lock,
  CalendarMonth,
} from '@mui/icons-material'
import { formatRolesString } from '../utils/roleDisplayUtils'
import { accountService } from '../services/accountService'
import { PasswordStrengthMeter } from './PasswordStrengthMeter'
import '../styles/global.css'

export const Navbar: React.FC = () => {
  const { user, activeDomain, logout, isSuperAdmin, noDomainAccess } = useAuth()
  const navigate = useNavigate()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [settingsAnchorEl, setSettingsAnchorEl] = useState<null | HTMLElement>(
    null,
  )

  // Profile dialog state
  const [profileDialogOpen, setProfileDialogOpen] = useState(false)
  const [profileFormData, setProfileFormData] = useState({
    fullName: '',
    phone: '',
  })
  const [profileLoading, setProfileLoading] = useState(false)

  // Password dialog state
  const [changePasswordDialogOpen, setChangePasswordDialogOpen] =
    useState(false)
  const [passwordFormData, setPasswordFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordMeetsStrength, setPasswordMeetsStrength] = useState(false)
  const [passwordStrengthScore, setPasswordStrengthScore] = useState<number>(0)

  // Snackbar state
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [snackbarMessage, setSnackbarMessage] = useState('')
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>(
    'success',
  )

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

  const handleSettingsOpen = (event: React.MouseEvent<HTMLElement>) => {
    setSettingsAnchorEl(event.currentTarget)
  }

  const handleSettingsClose = () => {
    setSettingsAnchorEl(null)
  }

  // Profile handlers
  const handleOpenProfile = () => {
    setProfileFormData({
      fullName: user?.fullName || '',
      phone: user?.phone || '',
    })
    setProfileDialogOpen(true)
    handleSettingsClose()
  }

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfileFormData({
      ...profileFormData,
      [e.target.name]: e.target.value,
    })
  }

  const handleProfileSubmit = async () => {
    if (!user?.accountId) return

    setProfileLoading(true)
    try {
      await accountService.updateAccount(user.accountId, {
        fullName: profileFormData.fullName,
        phone: profileFormData.phone,
      })
      setSnackbarMessage('Profile updated successfully')
      setSnackbarSeverity('success')
      setSnackbarOpen(true)
      setProfileDialogOpen(false)
    } catch (error: any) {
      setSnackbarMessage(
        error.response?.data?.message || 'Failed to update profile',
      )
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    } finally {
      setProfileLoading(false)
    }
  }

  // Password change handlers
  const handleOpenChangePassword = () => {
    setPasswordFormData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })
    setPasswordError('')
    setChangePasswordDialogOpen(true)
    handleSettingsClose()
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordFormData({
      ...passwordFormData,
      [e.target.name]: e.target.value,
    })
    setPasswordError('')
  }

  const handlePasswordSubmit = async () => {
    if (!passwordMeetsStrength) {
      setPasswordError('Password does not meet strength requirements')
      return
    }

    if (passwordFormData.newPassword !== passwordFormData.confirmPassword) {
      setPasswordError('New passwords do not match')
      return
    }

    setPasswordLoading(true)
    try {
      await accountService.changePassword({
        ...passwordFormData,
        passwordStrengthScore: passwordStrengthScore,
      })
      setSnackbarMessage(
        'Password changed successfully! Check your email for confirmation.',
      )
      setSnackbarSeverity('success')
      setSnackbarOpen(true)
      setChangePasswordDialogOpen(false)
      setPasswordFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
      setPasswordMeetsStrength(false)
      setPasswordStrengthScore(0)
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || 'Failed to change password'
      setPasswordError(errorMessage)
      setSnackbarMessage(errorMessage)
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    } finally {
      setPasswordLoading(false)
    }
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

    return formatRolesString(roles, activeDomain?.domainType)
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
              {/* Users without domain access only see My Access */}
              {noDomainAccess ? (
                <Link to="/my-access" style={linkStyle}>
                  My Access
                </Link>
              ) : (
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
                    <>
                      <Link to="/memberships" style={linkStyle}>
                        Memberships
                      </Link>
                      <Link to="/appointments" style={linkStyle}>
                        Appointments
                      </Link>
                    </>
                  )}
                </>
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
                {noDomainAccess && (
                  <span style={domainBadgeStyle}>Guest User</span>
                )}
                <span style={usernameStyle}>
                  {user.firstName} {user.lastName}
                </span>
                <IconButton
                  onClick={handleSettingsOpen}
                  size="small"
                  sx={{
                    color: 'white',
                    '&:hover': {
                      bgcolor: 'rgba(255, 255, 255, 0.1)',
                    },
                  }}
                >
                  <Settings sx={{ fontSize: '20px' }} />
                </IconButton>
                <Menu
                  anchorEl={settingsAnchorEl}
                  open={Boolean(settingsAnchorEl)}
                  onClose={handleSettingsClose}
                  anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                  }}
                  transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                  }}
                >
                  <MenuItem onClick={handleOpenProfile}>
                    <ListItemIcon>
                      <Edit fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>Edit My Profile</ListItemText>
                  </MenuItem>
                  <MenuItem onClick={handleOpenChangePassword}>
                    <ListItemIcon>
                      <Lock fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>Change Password</ListItemText>
                  </MenuItem>
                  <MenuItem
                    onClick={() => {
                      navigate('/my-access')
                      handleSettingsClose()
                    }}
                  >
                    <ListItemIcon>
                      <CalendarMonth fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>View My Access</ListItemText>
                  </MenuItem>
                </Menu>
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

      {/* Edit Profile Dialog */}
      <Dialog
        open={profileDialogOpen}
        onClose={() => setProfileDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit My Profile</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Email"
            value={user?.email || ''}
            margin="normal"
            disabled
            helperText="Email address cannot be changed"
          />
          <TextField
            fullWidth
            label="Full Name"
            name="fullName"
            value={profileFormData.fullName}
            onChange={handleProfileChange}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Phone"
            name="phone"
            value={profileFormData.phone}
            onChange={handleProfileChange}
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setProfileDialogOpen(false)}
            disabled={profileLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleProfileSubmit}
            variant="contained"
            color="primary"
            disabled={profileLoading || !profileFormData.fullName}
          >
            {profileLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog
        open={changePasswordDialogOpen}
        onClose={() => !passwordLoading && setChangePasswordDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Change Password</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Enter your current password and choose a new password.
          </Typography>
          <TextField
            fullWidth
            label="Current Password"
            name="currentPassword"
            type="password"
            value={passwordFormData.currentPassword}
            onChange={handlePasswordChange}
            margin="normal"
            required
            autoComplete="current-password"
          />
          <TextField
            fullWidth
            label="New Password"
            name="newPassword"
            type="password"
            value={passwordFormData.newPassword}
            onChange={handlePasswordChange}
            margin="normal"
            required
            autoComplete="new-password"
          />
          {/* Password Strength Meter */}
          <PasswordStrengthMeter
            password={passwordFormData.newPassword}
            minStrength={65}
            onValidationChange={setPasswordMeetsStrength}
            onScoreChange={setPasswordStrengthScore}
          />
          <TextField
            fullWidth
            label="Confirm New Password"
            name="confirmPassword"
            type="password"
            value={passwordFormData.confirmPassword}
            onChange={handlePasswordChange}
            margin="normal"
            required
            autoComplete="new-password"
            error={
              (passwordFormData.confirmPassword.length > 0 &&
                passwordFormData.newPassword !==
                  passwordFormData.confirmPassword) ||
              !!passwordError
            }
            helperText={
              passwordFormData.confirmPassword.length > 0 &&
              passwordFormData.newPassword !== passwordFormData.confirmPassword
                ? 'Passwords do not match'
                : passwordError
            }
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setChangePasswordDialogOpen(false)}
            disabled={passwordLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handlePasswordSubmit}
            variant="contained"
            color="primary"
            disabled={
              passwordLoading ||
              !passwordFormData.currentPassword ||
              !passwordFormData.newPassword ||
              !passwordFormData.confirmPassword ||
              !passwordMeetsStrength ||
              passwordFormData.newPassword !== passwordFormData.confirmPassword
            }
          >
            {passwordLoading ? 'Changing...' : 'Change Password'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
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
