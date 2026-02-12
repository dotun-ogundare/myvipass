import React, { useState, useEffect } from 'react'
import { ModernLayout } from '../components/ModernLayout'
import { useAuth } from '../contexts/AuthContext'
import { useDomain } from '../hooks/useDomains'
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Paper,
  TextField,
  Button,
  Grid,
  Alert,
  Snackbar,
  InputAdornment,
  IconButton,
  FormControl,
  Divider,
  CircularProgress,
} from '@mui/material'
import {
  Visibility,
  VisibilityOff,
  Person,
  Lock,
  Business,
  CloudUpload,
} from '@mui/icons-material'
import { accountService } from '../services/accountService'
import { domainService } from '../services/domainService'
import { formatRolesString } from '../utils/roleDisplayUtils'
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter'

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  )
}

function a11yProps(index: number) {
  return {
    id: `settings-tab-${index}`,
    'aria-controls': `settings-tabpanel-${index}`,
  }
}

export const SettingsPage: React.FC = () => {
  const { user, activeDomain } = useAuth()
  const { data: domainData, refetch: refetchDomain } = useDomain(
    activeDomain?.domainId || 0,
  )
  const domain = domainData?.data

  const [activeTab, setActiveTab] = useState(0)

  // Snackbar state
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [snackbarMessage, setSnackbarMessage] = useState('')
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>(
    'success',
  )

  // Account form state
  const [accountFormData, setAccountFormData] = useState({
    fullName: '',
    phone: '',
  })
  const [accountLoading, setAccountLoading] = useState(false)

  // Password form state
  const [passwordFormData, setPasswordFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordMeetsStrength, setPasswordMeetsStrength] = useState(false)
  const [passwordStrengthScore, setPasswordStrengthScore] = useState<number>(0)

  // Domain settings form state
  const [domainFormData, setDomainFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    country: '',
    contactPhone: '',
    info: '',
  })
  const [domainLoading, setDomainLoading] = useState(false)
  const [domainLogoFile, setDomainLogoFile] = useState<File | null>(null)
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null)

  // Check if user is chief admin - only chief admin can edit domain settings
  const isDomainChiefAdmin =
    activeDomain?.roles?.includes('DOMAIN_CHIEF_ADMIN') || false
  // Only chief admin can edit domain settings (not regular admin)
  const canEditDomainSettings = isDomainChiefAdmin

  // Initialize form data when user or domain data loads
  useEffect(() => {
    if (user) {
      setAccountFormData({
        fullName: user.fullName || '',
        phone: user.phone || '',
      })
    }
  }, [user])

  useEffect(() => {
    if (domain) {
      setDomainFormData({
        name: domain.name || '',
        address: domain.address || '',
        city: domain.city || '',
        state: domain.state || '',
        country: domain.country || '',
        contactPhone: domain.contactPhone || '',
        info: domain.info || '',
      })
    }
  }, [domain])

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue)
  }

  // Account handlers
  const handleAccountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAccountFormData({
      ...accountFormData,
      [e.target.name]: e.target.value,
    })
  }

  const handleAccountSubmit = async () => {
    if (!user?.accountId) return

    setAccountLoading(true)
    try {
      await accountService.updateAccount(user.accountId, {
        fullName: accountFormData.fullName,
        phone: accountFormData.phone,
      })
      setSnackbarMessage('Account updated successfully')
      setSnackbarSeverity('success')
      setSnackbarOpen(true)
    } catch (error: any) {
      setSnackbarMessage(
        error.response?.data?.message || 'Failed to update account',
      )
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    } finally {
      setAccountLoading(false)
    }
  }

  // Password handlers
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordFormData({
      ...passwordFormData,
      [e.target.name]: e.target.value,
    })
    setPasswordError('')
  }

  const validatePassword = (): boolean => {
    if (!passwordMeetsStrength) {
      setPasswordError('Password does not meet strength requirements')
      return false
    }
    if (passwordFormData.newPassword !== passwordFormData.confirmPassword) {
      setPasswordError('New password and confirmation do not match')
      return false
    }
    return true
  }

  const handlePasswordSubmit = async () => {
    if (!validatePassword()) return

    setPasswordLoading(true)
    try {
      await accountService.changePassword({
        currentPassword: passwordFormData.currentPassword,
        newPassword: passwordFormData.newPassword,
        confirmPassword: passwordFormData.confirmPassword,
        passwordStrengthScore: passwordStrengthScore,
      })
      setSnackbarMessage('Password updated successfully')
      setSnackbarSeverity('success')
      setSnackbarOpen(true)
      // Clear form and reset strength states
      setPasswordFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
      setPasswordMeetsStrength(false)
      setPasswordStrengthScore(0)
    } catch (error: any) {
      setSnackbarMessage(
        error.response?.data?.message || 'Failed to update password',
      )
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    } finally {
      setPasswordLoading(false)
    }
  }

  // Domain settings handlers
  const handleDomainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDomainFormData({
      ...domainFormData,
      [e.target.name]: e.target.value,
    })
  }

  const handleDomainLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setDomainLogoFile(file)
      const previewUrl = URL.createObjectURL(file)
      setLogoPreviewUrl(previewUrl)
    }
  }

  const handleDomainSubmit = async () => {
    if (!activeDomain?.domainId) return

    setDomainLoading(true)
    try {
      const updateData = {
        domainName: domainFormData.name,
        address: domainFormData.address,
        city: domainFormData.city,
        state: domainFormData.state,
        country: domainFormData.country,
        contactPhone: domainFormData.contactPhone,
      }

      if (domainLogoFile) {
        // Update with logo
        await domainService.updateDomainWithFormData(
          activeDomain.domainId,
          updateData,
          domainLogoFile,
        )
        setDomainLogoFile(null)
        if (logoPreviewUrl) {
          URL.revokeObjectURL(logoPreviewUrl)
          setLogoPreviewUrl(null)
        }
      } else {
        // Update without logo
        await domainService.updateDomain(activeDomain.domainId, updateData)
      }

      await refetchDomain()
      setSnackbarMessage('Domain settings updated successfully')
      setSnackbarSeverity('success')
      setSnackbarOpen(true)
    } catch (error: any) {
      setSnackbarMessage(
        error.response?.data?.message || 'Failed to update domain settings',
      )
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    } finally {
      setDomainLoading(false)
    }
  }

  const getDomainTypeLabel = (type?: string) => {
    if (!type) return 'Organization'
    return type
      .split('_')
      .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ')
  }

  return (
    <ModernLayout>
      <Box sx={{ maxWidth: 900, mx: 'auto' }}>
        {/* Page Title */}
        <Typography variant="h4" fontWeight={700} sx={{ mb: 1 }}>
          Settings
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          Manage your account, security, and domain preferences
        </Typography>

        {/* Tabs */}
        <Paper
          sx={{
            borderRadius: 2,
            overflow: 'hidden',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
          }}
        >
          <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              aria-label="settings tabs"
              sx={{
                '& .MuiTab-root': {
                  textTransform: 'none',
                  fontWeight: 500,
                  fontSize: '0.95rem',
                  minHeight: 56,
                  px: 3,
                },
                '& .Mui-selected': {
                  color: 'primary.main',
                  fontWeight: 600,
                },
                '& .MuiTabs-indicator': {
                  height: 3,
                  borderRadius: '3px 3px 0 0',
                },
              }}
            >
              <Tab
                icon={<Person sx={{ fontSize: 20 }} />}
                iconPosition="start"
                label="Account"
                {...a11yProps(0)}
              />
              <Tab
                icon={<Lock sx={{ fontSize: 20 }} />}
                iconPosition="start"
                label="Password"
                {...a11yProps(1)}
              />
              <Tab
                icon={<Business sx={{ fontSize: 20 }} />}
                iconPosition="start"
                label="Domain Settings"
                {...a11yProps(2)}
              />
            </Tabs>
          </Box>

          {/* Account Tab */}
          <TabPanel value={activeTab} index={0}>
            <Box sx={{ px: 3, pb: 2 }}>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 0.5 }}>
                Account Information
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Update your personal information
              </Typography>

              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    name="fullName"
                    value={accountFormData.fullName}
                    onChange={handleAccountChange}
                    required
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Phone Number"
                    name="phone"
                    value={accountFormData.phone}
                    onChange={handleAccountChange}
                    placeholder="+1234567890"
                    helperText="Enter with country code (e.g., +1 for US, +234 for Nigeria)"
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Email Address"
                    value={user?.email || ''}
                    disabled
                    helperText="Email address cannot be changed"
                    sx={{
                      '& .MuiInputBase-input.Mui-disabled': {
                        WebkitTextFillColor: 'rgba(0, 0, 0, 0.6)',
                      },
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Role"
                    value={formatRolesString(
                      activeDomain?.roles || '',
                      activeDomain?.domainType,
                    )}
                    disabled
                    helperText="Role is assigned by domain administrators"
                    sx={{
                      '& .MuiInputBase-input.Mui-disabled': {
                        WebkitTextFillColor: 'rgba(0, 0, 0, 0.6)',
                      },
                    }}
                  />
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  onClick={handleAccountSubmit}
                  disabled={accountLoading || !accountFormData.fullName}
                  sx={{ minWidth: 140 }}
                >
                  {accountLoading ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </Box>
            </Box>
          </TabPanel>

          {/* Password Tab */}
          <TabPanel value={activeTab} index={1}>
            <Box sx={{ px: 3, pb: 2 }}>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 0.5 }}>
                Change Password
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Update your password to keep your account secure
              </Typography>

              {passwordError && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {passwordError}
                </Alert>
              )}

              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Current Password"
                    name="currentPassword"
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={passwordFormData.currentPassword}
                    onChange={handlePasswordChange}
                    required
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() =>
                              setShowCurrentPassword(!showCurrentPassword)
                            }
                            edge="end"
                          >
                            {showCurrentPassword ? (
                              <VisibilityOff />
                            ) : (
                              <Visibility />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }} />
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="New Password"
                    name="newPassword"
                    type={showNewPassword ? 'text' : 'password'}
                    value={passwordFormData.newPassword}
                    onChange={handlePasswordChange}
                    required
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            edge="end"
                          >
                            {showNewPassword ? (
                              <VisibilityOff />
                            ) : (
                              <Visibility />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                  {/* Password Strength Meter */}
                  <PasswordStrengthMeter
                    password={passwordFormData.newPassword}
                    minStrength={65}
                    onValidationChange={setPasswordMeetsStrength}
                    onScoreChange={setPasswordStrengthScore}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Confirm New Password"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={passwordFormData.confirmPassword}
                    onChange={handlePasswordChange}
                    required
                    error={
                      passwordFormData.confirmPassword !== '' &&
                      passwordFormData.newPassword !==
                        passwordFormData.confirmPassword
                    }
                    helperText={
                      passwordFormData.confirmPassword !== '' &&
                      passwordFormData.newPassword !==
                        passwordFormData.confirmPassword
                        ? 'Passwords do not match'
                        : ''
                    }
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() =>
                              setShowConfirmPassword(!showConfirmPassword)
                            }
                            edge="end"
                          >
                            {showConfirmPassword ? (
                              <VisibilityOff />
                            ) : (
                              <Visibility />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  onClick={handlePasswordSubmit}
                  disabled={
                    passwordLoading ||
                    !passwordFormData.currentPassword ||
                    !passwordFormData.newPassword ||
                    !passwordFormData.confirmPassword ||
                    !passwordMeetsStrength ||
                    passwordFormData.newPassword !==
                      passwordFormData.confirmPassword
                  }
                  sx={{ minWidth: 160 }}
                >
                  {passwordLoading ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    'Update Password'
                  )}
                </Button>
              </Box>
            </Box>
          </TabPanel>

          {/* Domain Settings Tab */}
          <TabPanel value={activeTab} index={2}>
            <Box sx={{ px: 3, pb: 2 }}>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 0.5 }}>
                Domain Settings
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {canEditDomainSettings
                  ? 'Manage your domain configuration'
                  : 'View your domain configuration (read-only)'}
              </Typography>

              {!canEditDomainSettings && (
                <Alert severity="info" sx={{ mb: 3 }}>
                  Only the Chief Admin can edit domain settings. Contact your
                  domain chief administrator to make changes.
                </Alert>
              )}

              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Domain Name"
                    name="name"
                    value={domainFormData.name}
                    onChange={handleDomainChange}
                    disabled={!canEditDomainSettings}
                    required
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Domain Type"
                    value={getDomainTypeLabel(domain?.type)}
                    disabled
                    helperText="Domain type cannot be changed"
                    sx={{
                      '& .MuiInputBase-input.Mui-disabled': {
                        WebkitTextFillColor: 'rgba(0, 0, 0, 0.6)',
                      },
                    }}
                  />
                </Grid>
                <Grid size={12}>
                  <TextField
                    fullWidth
                    label="Address"
                    name="address"
                    value={domainFormData.address}
                    onChange={handleDomainChange}
                    disabled={!canEditDomainSettings}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  <TextField
                    fullWidth
                    label="City"
                    name="city"
                    value={domainFormData.city}
                    onChange={handleDomainChange}
                    disabled={!canEditDomainSettings}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  <TextField
                    fullWidth
                    label="State"
                    name="state"
                    value={domainFormData.state}
                    onChange={handleDomainChange}
                    disabled={!canEditDomainSettings}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  <TextField
                    fullWidth
                    label="Country"
                    name="country"
                    value={domainFormData.country}
                    onChange={handleDomainChange}
                    disabled={!canEditDomainSettings}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Contact Phone"
                    name="contactPhone"
                    value={domainFormData.contactPhone}
                    onChange={handleDomainChange}
                    disabled={!canEditDomainSettings}
                    placeholder="+1234567890"
                    helperText="Enter with country code (e.g., +1 for US, +234 for Nigeria)"
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Contact Email"
                    value={domain?.contactEmail || ''}
                    disabled
                    helperText="Contact email cannot be changed here"
                  />
                </Grid>
                <Grid size={12}>
                  <TextField
                    fullWidth
                    label="Information"
                    name="info"
                    value={domainFormData.info}
                    onChange={handleDomainChange}
                    disabled={!canEditDomainSettings}
                    multiline
                    rows={4}
                    helperText="Additional information about your organization"
                  />
                </Grid>

                {/* Logo Section */}
                <Grid size={12}>
                  <FormControl fullWidth>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      gutterBottom
                      fontWeight={500}
                    >
                      Domain Logo
                    </Typography>

                    {/* Current Logo Display */}
                    {domain?.logoUrl && !logoPreviewUrl && (
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="caption" color="text.secondary">
                          Current Logo:
                        </Typography>
                        <Box
                          sx={{
                            mt: 1,
                            p: 2,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 1,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: 'background.paper',
                          }}
                        >
                          <img
                            src={`${
                              import.meta.env.VITE_API_BASE_URL ||
                              'http://localhost:8080/api/v1'
                            }/uploads${domain.logoUrl}`}
                            alt="Current domain logo"
                            style={{
                              maxWidth: '200px',
                              maxHeight: '100px',
                              objectFit: 'contain',
                            }}
                            onError={(e) => {
                              const target = e.target as HTMLImageElement
                              target.style.display = 'none'
                              const parent = target.parentElement
                              if (parent) {
                                parent.innerHTML =
                                  '<span style="color: #999;">Logo not available</span>'
                              }
                            }}
                          />
                        </Box>
                      </Box>
                    )}

                    {/* New Logo Preview */}
                    {logoPreviewUrl && (
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="caption" color="text.secondary">
                          New Logo Preview:
                        </Typography>
                        <Box
                          sx={{
                            mt: 1,
                            p: 2,
                            border: '2px dashed',
                            borderColor: 'primary.main',
                            borderRadius: 1,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: 'primary.light',
                            opacity: 0.1,
                          }}
                        >
                          <img
                            src={logoPreviewUrl}
                            alt="New logo preview"
                            style={{
                              maxWidth: '200px',
                              maxHeight: '100px',
                              objectFit: 'contain',
                            }}
                          />
                        </Box>
                      </Box>
                    )}

                    {/* Upload Button */}
                    {canEditDomainSettings && (
                      <Button
                        variant="outlined"
                        component="label"
                        startIcon={<CloudUpload />}
                        sx={{ width: 'fit-content' }}
                      >
                        {domain?.logoUrl ? 'Change Logo' : 'Upload Logo'}
                        <input
                          type="file"
                          hidden
                          accept="image/*"
                          onChange={handleDomainLogoChange}
                        />
                      </Button>
                    )}
                  </FormControl>
                </Grid>
              </Grid>

              {canEditDomainSettings && (
                <>
                  <Divider sx={{ my: 3 }} />

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                      variant="contained"
                      onClick={handleDomainSubmit}
                      disabled={domainLoading || !domainFormData.name}
                      sx={{ minWidth: 140 }}
                    >
                      {domainLoading ? (
                        <CircularProgress size={24} color="inherit" />
                      ) : (
                        'Save Changes'
                      )}
                    </Button>
                  </Box>
                </>
              )}
            </Box>
          </TabPanel>
        </Paper>
      </Box>

      {/* Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </ModernLayout>
  )
}

export default SettingsPage
