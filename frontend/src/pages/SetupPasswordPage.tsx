import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Container,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  Stack,
  Divider,
} from '@mui/material'
import {
  Visibility,
  VisibilityOff,
  PersonOutline,
  Lock,
  Phone,
  CheckCircle,
  Error as ErrorIcon,
  NavigateNext,
  NavigateBefore,
  Business,
  LocationOn,
  Info,
  Email,
  CloudUpload,
} from '@mui/icons-material'
import { setupService, type DomainSetupInfo } from '../services/setupService'

const steps = ['Review Domain Details', 'Complete Your Profile']

export const SetupPasswordPage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  // Stepper state
  const [activeStep, setActiveStep] = useState(0)

  // Token and domain info
  const [token, setToken] = useState<string>('')
  const [domainInfo, setDomainInfo] = useState<DomainSetupInfo | null>(null)
  const [loadingDomainInfo, setLoadingDomainInfo] = useState(true)
  const [isChiefAdmin, setIsChiefAdmin] = useState(false)

  // Step 1: Domain Details
  const [domainName, setDomainName] = useState<string>('')
  const [address, setAddress] = useState<string>('')
  const [city, setCity] = useState<string>('')
  const [state, setState] = useState<string>('')
  const [country, setCountry] = useState<string>('')
  const [domainInfo_text, setDomainInfo_text] = useState<string>('')
  const [contactPhone, setContactPhone] = useState<string>('')
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string>('')

  // Step 2: Personal Details
  const [fullName, setFullName] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [confirmPassword, setConfirmPassword] = useState<string>('')
  const [phoneNumber, setPhoneNumber] = useState<string>('')
  const [showPassword, setShowPassword] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [accountAlreadySetup, setAccountAlreadySetup] = useState(false)

  useEffect(() => {
    const tokenParam = searchParams.get('token')
    if (!tokenParam) {
      setError('Invalid setup link. Please check your email and try again.')
      setLoadingDomainInfo(false)
      return
    }
    setToken(tokenParam)
    fetchDomainInfo(tokenParam)
  }, [searchParams])

  const fetchDomainInfo = async (setupToken: string) => {
    try {
      setLoadingDomainInfo(true)
      const info = await setupService.getDomainInfo(setupToken)
      setDomainInfo(info)

      console.log('=== SETUP INFO DEBUG ===')
      console.log('Full info object:', info)
      console.log('Role value:', info.role)
      console.log('Role type:', typeof info.role)

      // Pre-populate domain form fields
      setDomainName(info.domainName || '')
      setAddress(info.address || '')
      setCity(info.city || '')
      setState(info.state || '')
      setCountry(info.country || '')
      setDomainInfo_text(info.info || '')
      setContactPhone(info.contactPhone || '')
      if (info.logoUrl) {
        const fullLogoUrl = `${
          import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'
        }/uploads${info.logoUrl}`
        setLogoPreview(fullLogoUrl)
      }

      // Check if user is domain chief admin
      const isDomainChiefAdmin = info.role === 'DOMAIN_CHIEF_ADMIN'
      console.log('Is Domain Chief Admin?', isDomainChiefAdmin)
      setIsChiefAdmin(isDomainChiefAdmin)

      setError('')
    } catch (err: any) {
      // Check if the error is because the account is already set up
      if (err.response?.data?.errorCode === 'ACCOUNT_ALREADY_SETUP') {
        setAccountAlreadySetup(true)
      } else {
        setError(
          err.response?.data?.message ||
            'Failed to load domain information. The setup link may be invalid or expired.'
        )
      }
    } finally {
      setLoadingDomainInfo(false)
    }
  }

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file')
        return
      }
      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        setError('Logo file size must be less than 2MB')
        return
      }
      setLogoFile(file)
      setLogoPreview(URL.createObjectURL(file))
      setError('')
    }
  }

  const validateStep1 = (): boolean => {
    if (!domainName.trim()) {
      setError('Domain name is required')
      return false
    }
    return true
  }

  const validateStep2 = (): boolean => {
    if (!fullName.trim()) {
      setError('Please enter your full name')
      return false
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long')
      return false
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return false
    }
    return true
  }

  const handleNext = () => {
    setError('')

    if (activeStep === 0) {
      if (validateStep1()) {
        setActiveStep(1)
      }
    }
  }

  const handleBack = () => {
    setActiveStep(0)
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!validateStep2()) {
      return
    }

    setSubmitting(true)

    try {
      await setupService.completeSetup(
        {
          setupToken: token,
          fullName: fullName.trim(),
          password,
          phone: phoneNumber.trim() || undefined,
          // Only include domain data if user is chief admin
          domainData: isChiefAdmin
            ? {
                domainName: domainName.trim(),
                address: address.trim() || undefined,
                city: city.trim() || undefined,
                state: state.trim() || undefined,
                country: country.trim() || undefined,
                info: domainInfo_text.trim() || undefined,
                contactPhone: contactPhone.trim() || undefined,
              }
            : undefined,
        },
        isChiefAdmin ? logoFile || undefined : undefined
      )

      setSuccess(true)

      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/login')
      }, 2000)
    } catch (err: any) {
      // Check if the error is because the account is already set up
      if (err.response?.data?.errorCode === 'ACCOUNT_ALREADY_SETUP') {
        setAccountAlreadySetup(true)
      } else {
        setError(
          err.response?.data?.message ||
            'Failed to complete setup. The token may be invalid or expired.'
        )
      }
      setSubmitting(false)
    }
  }

  const getDomainTypeLabel = () => {
    if (!domainInfo) return 'Domain'
    switch (domainInfo.domainType) {
      case 'ESTATE':
        return 'Estate'
      case 'ORGANIZATION':
        return 'Organization'
      case 'EVENT':
        return 'Event'
      default:
        return 'Domain'
    }
  }

  const typeLabel = getDomainTypeLabel()

  // Loading state
  if (loadingDomainInfo) {
    return (
      <Container maxWidth="md">
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Paper
            elevation={3}
            sx={{ p: 4, width: '100%', textAlign: 'center' }}
          >
            <CircularProgress size={48} sx={{ mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              Loading domain information...
            </Typography>
          </Paper>
        </Box>
      </Container>
    )
  }

  // Account already setup state
  if (accountAlreadySetup) {
    return (
      <Container maxWidth="sm">
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Paper
            elevation={3}
            sx={{ p: 4, width: '100%', textAlign: 'center' }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mb: 2,
              }}
            >
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  bgcolor: 'success.light',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CheckCircle sx={{ fontSize: 32, color: 'success.main' }} />
              </Box>
            </Box>
            <Typography variant="h5" gutterBottom fontWeight="bold">
              Account Already Set Up
            </Typography>
            <Typography color="text.secondary" paragraph>
              Your account has already been set up successfully. Please proceed
              to the login page to access your account.
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate('/login')}
              sx={{ mt: 2 }}
              fullWidth
            >
              Go to Login
            </Button>
          </Paper>
        </Box>
      </Container>
    )
  }

  if (!token && error) {
    return (
      <Container maxWidth="sm">
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Paper
            elevation={3}
            sx={{ p: 4, width: '100%', textAlign: 'center' }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mb: 2,
              }}
            >
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  bgcolor: 'error.light',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ErrorIcon sx={{ fontSize: 32, color: 'error.main' }} />
              </Box>
            </Box>
            <Typography variant="h5" gutterBottom fontWeight="bold">
              Invalid Setup Link
            </Typography>
            <Typography color="text.secondary" paragraph>
              {error}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate('/login')}
              sx={{ mt: 2 }}
              fullWidth
            >
              Go to Login
            </Button>
          </Paper>
        </Box>
      </Container>
    )
  }

  if (success) {
    return (
      <Container maxWidth="sm">
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Paper
            elevation={3}
            sx={{ p: 4, width: '100%', textAlign: 'center' }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mb: 2,
              }}
            >
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  bgcolor: 'success.light',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CheckCircle sx={{ fontSize: 32, color: 'success.main' }} />
              </Box>
            </Box>
            <Typography variant="h5" gutterBottom fontWeight="bold">
              Setup Complete!
            </Typography>
            <Typography color="text.secondary">
              Your account has been successfully created. Redirecting to
              login...
            </Typography>
          </Paper>
        </Box>
      </Container>
    )
  }

  return (
    <Container maxWidth="md">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          py: 4,
        }}
      >
        <Paper elevation={3} sx={{ p: 4, width: '100%' }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography
              variant="h3"
              fontWeight="bold"
              color="primary"
              gutterBottom
            >
              ViPass
            </Typography>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Complete Your Account Setup
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {isChiefAdmin
                ? 'Welcome! Please review and complete your domain and account information.'
                : `Welcome to ${
                    domainInfo?.domainName || 'the organization'
                  }! Please set up your account.`}
            </Typography>
          </Box>

          {/* Stepper - only show for chief admin */}
          {isChiefAdmin && (
            <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            {/* Step 1: Domain Details - Only for Chief Admin */}
            {isChiefAdmin && activeStep === 0 && (
              <Stack spacing={3}>
                <Box>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                  >
                    <Business color="primary" />
                    {typeLabel} Information
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                    Review and update the {typeLabel.toLowerCase()} details
                    entered by your administrator.
                  </Typography>
                  <Divider />
                </Box>

                <TextField
                  fullWidth
                  required
                  label={`${typeLabel} Name`}
                  value={domainName}
                  onChange={(e) => setDomainName(e.target.value)}
                  disabled={submitting}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Business />
                      </InputAdornment>
                    ),
                  }}
                  helperText={`Official name of the ${typeLabel.toLowerCase()}`}
                />

                <TextField
                  fullWidth
                  label="Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  disabled={submitting}
                  multiline
                  rows={2}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocationOn />
                      </InputAdornment>
                    ),
                  }}
                  helperText={`Physical location of the ${typeLabel.toLowerCase()}`}
                />

                <Stack direction="row" spacing={2}>
                  <TextField
                    fullWidth
                    label="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    disabled={submitting}
                  />
                  <TextField
                    fullWidth
                    label="State/Province"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    disabled={submitting}
                  />
                </Stack>

                <TextField
                  fullWidth
                  label="Country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  disabled={submitting}
                />

                <TextField
                  fullWidth
                  label="Contact Phone"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  disabled={submitting}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Phone />
                      </InputAdornment>
                    ),
                  }}
                />

                <Box sx={{ width: '100%' }}>
                  <Button
                    fullWidth
                    variant="outlined"
                    component="label"
                    startIcon={<CloudUpload />}
                    disabled={submitting}
                    sx={{
                      height: '56px',
                      textTransform: 'none',
                      borderStyle: 'dashed',
                      justifyContent: 'flex-start',
                      px: 2,
                    }}
                  >
                    {logoFile ? logoFile.name : 'Upload Logo (Optional)'}
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={handleLogoChange}
                    />
                  </Button>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 0.5, display: 'block' }}
                  >
                    Logo or brand identity of the {typeLabel.toLowerCase()} (Max
                    2MB, PNG/JPG)
                  </Typography>
                  {logoPreview && (
                    <Box
                      component="img"
                      src={logoPreview}
                      alt="Logo Preview"
                      sx={{
                        mt: 2,
                        width: 100,
                        height: 100,
                        objectFit: 'contain',
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: 'divider',
                        p: 1,
                      }}
                    />
                  )}
                </Box>

                <TextField
                  fullWidth
                  label={`${typeLabel} Information`}
                  value={domainInfo_text}
                  onChange={(e) => setDomainInfo_text(e.target.value)}
                  disabled={submitting}
                  multiline
                  rows={3}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment
                        position="start"
                        sx={{ alignSelf: 'flex-start', mt: 1.5 }}
                      >
                        <Info />
                      </InputAdornment>
                    ),
                  }}
                  placeholder="Description, mission statement, or other relevant information"
                  helperText={`Additional details about the ${typeLabel.toLowerCase()}`}
                />

                <Box
                  sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}
                >
                  <Button
                    variant="contained"
                    onClick={handleNext}
                    endIcon={<NavigateNext />}
                    size="large"
                    sx={{ px: 4 }}
                  >
                    Next: Personal Details
                  </Button>
                </Box>
              </Stack>
            )}

            {/* Step 2: Personal Details and Password (or single step for regular members) */}
            {(activeStep === 1 || !isChiefAdmin) && (
              <Stack spacing={3}>
                <Box>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                  >
                    <PersonOutline color="primary" />
                    Your Account Information
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                    Set up your personal account details and create a secure
                    password.
                  </Typography>
                  <Divider />
                </Box>

                <Alert severity="info" icon={<Email />}>
                  <Typography variant="body2">
                    <strong>Email:</strong> {domainInfo?.chiefAdminEmail}
                  </Typography>
                </Alert>

                <TextField
                  fullWidth
                  required
                  label="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={submitting}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutline />
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  fullWidth
                  label="Phone Number (Optional)"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  disabled={submitting}
                  type="tel"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Phone />
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  fullWidth
                  required
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                  helperText="Minimum 8 characters"
                  inputProps={{ minLength: 8 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          disabled={submitting}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  fullWidth
                  required
                  label="Confirm Password"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={submitting}
                  inputProps={{ minLength: 8 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock />
                      </InputAdornment>
                    ),
                  }}
                />

                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: isChiefAdmin ? 'space-between' : 'flex-end',
                    mt: 2,
                  }}
                >
                  {isChiefAdmin && (
                    <Button
                      onClick={handleBack}
                      startIcon={<NavigateBefore />}
                      disabled={submitting}
                      size="large"
                    >
                      Back
                    </Button>
                  )}
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={submitting}
                    sx={{ px: 4 }}
                  >
                    {submitting ? (
                      <>
                        <CircularProgress
                          size={20}
                          sx={{ mr: 1 }}
                          color="inherit"
                        />
                        Setting up...
                      </>
                    ) : (
                      'Complete Setup'
                    )}
                  </Button>
                </Box>

                <Alert severity="info">
                  <Typography variant="caption">
                    <strong>Note:</strong> After completing setup, you'll have
                    full administrative privileges to manage your{' '}
                    {typeLabel.toLowerCase()}'s access control system.
                  </Typography>
                </Alert>
              </Stack>
            )}
          </Box>
        </Paper>
      </Box>
    </Container>
  )
}
