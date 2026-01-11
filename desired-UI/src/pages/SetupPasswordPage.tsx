import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
  LinearProgress,
} from '@mui/material'
import {
  VisibilityOutlined,
  VisibilityOffOutlined,
  CheckCircleOutlined,
  PersonOutlined,
  LockOutlined,
} from '@mui/icons-material'
import passwordSetupService from '@/services/passwordSetupService'
import { useAuthStore } from '@/stores/authStore'

export default function SetupPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()

  const [token, setToken] = useState<string>('')
  const [email, setEmail] = useState<string>('')
  const [domainName, setDomainName] = useState<string>('')
  const [fullName, setFullName] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [confirmPassword, setConfirmPassword] = useState<string>('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [verifying, setVerifying] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [validToken, setValidToken] = useState(false)
  const [accountAlreadySetup, setAccountAlreadySetup] = useState(false)

  useEffect(() => {
    const tokenParam = searchParams.get('token')
    if (!tokenParam) {
      setError('Invalid setup link. Please check your email and try again.')
      setVerifying(false)
      return
    }

    setToken(tokenParam)
    verifyToken(tokenParam)
  }, [searchParams])

  const verifyToken = async (tokenValue: string) => {
    try {
      const response = await passwordSetupService.verifyToken(tokenValue)
      setEmail(response.email)
      setDomainName(response.domainName)
      setValidToken(true)
    } catch (err: any) {
      // Check if the error is because the account is already set up
      if (err.response?.data?.errorCode === 'ACCOUNT_ALREADY_SETUP') {
        setAccountAlreadySetup(true)
      } else {
        setError(err.response?.data?.message || 'Invalid or expired token')
      }
      setValidToken(false)
    } finally {
      setVerifying(false)
    }
  }

  const validateForm = (): boolean => {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!validateForm()) {
      return
    }

    setSubmitting(true)

    try {
      const response = await passwordSetupService.setupPassword({
        token,
        password,
        fullName,
      })

      // Auto-login after password setup
      setAuth(response)

      // Navigate based on role
      switch (response.role) {
        case 'SUPER_ADMIN':
          navigate('/super-admin')
          break
        case 'ORG_CHIEF_ADMIN':
        case 'ORG_ADMIN':
          navigate('/org-admin')
          break
        case 'ORG_SECURITY_CONTROL':
          navigate('/security')
          break
        case 'ORG_USER':
          navigate('/org-user')
          break
        default:
          navigate('/')
      }
    } catch (err: any) {
      // Check if the error is because the account is already set up
      if (err.response?.data?.errorCode === 'ACCOUNT_ALREADY_SETUP') {
        setAccountAlreadySetup(true)
        setValidToken(false)
      } else {
        setError(err.response?.data?.message || 'Failed to setup password')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const getPasswordStrength = () => {
    if (!password) return 0
    let strength = 0
    if (password.length >= 8) strength += 25
    if (password.length >= 12) strength += 25
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength += 25
    if (/[0-9]/.test(password)) strength += 15
    if (/[^a-zA-Z0-9]/.test(password)) strength += 10
    return Math.min(strength, 100)
  }

  const getStrengthColor = () => {
    const strength = getPasswordStrength()
    if (strength < 40) return 'error'
    if (strength < 70) return 'warning'
    return 'success'
  }

  if (verifying) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        }}
      >
        <Card sx={{ maxWidth: 500, width: '100%', m: 2 }}>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <CircularProgress size={48} />
            <Typography variant="h6" sx={{ mt: 3 }}>
              Verifying your link...
            </Typography>
          </CardContent>
        </Card>
      </Box>
    )
  }

  if (!validToken) {
    // Special case: Account already set up
    if (accountAlreadySetup) {
      return (
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          }}
        >
          <Card sx={{ maxWidth: 500, width: '100%', m: 2 }}>
            <CardContent sx={{ textAlign: 'center', py: 6 }}>
              <CheckCircleOutlined
                sx={{ fontSize: 64, color: 'success.main', mb: 2 }}
              />
              <Typography variant="h5" gutterBottom>
                Account Already Set Up
              </Typography>
              <Alert severity="info" sx={{ mt: 2, textAlign: 'left' }}>
                Your account has already been set up successfully. Please
                proceed to the login page to access your account.
              </Alert>
              <Button
                variant="contained"
                onClick={() => navigate('/login')}
                sx={{ mt: 3, textTransform: 'none' }}
                size="large"
              >
                Go to Login
              </Button>
            </CardContent>
          </Card>
        </Box>
      )
    }

    // General error case
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        }}
      >
        <Card sx={{ maxWidth: 500, width: '100%', m: 2 }}>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <Typography variant="h5" color="error" gutterBottom>
              Invalid Setup Link
            </Typography>
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Please contact your administrator for assistance.
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate('/login')}
              sx={{ mt: 3, textTransform: 'none' }}
            >
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </Box>
    )
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        py: 4,
      }}
    >
      <Container maxWidth="sm">
        <Card sx={{ borderRadius: 3, boxShadow: 4 }}>
          <Box
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              p: 4,
              textAlign: 'center',
            }}
          >
            <CheckCircleOutlined sx={{ fontSize: 56, mb: 2 }} />
            <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
              Complete Your Setup
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.95 }}>
              Welcome to ViPass!
            </Typography>
          </Box>

          <CardContent sx={{ p: 4 }}>
            {error && (
              <Alert
                severity="error"
                sx={{ mb: 3 }}
                onClose={() => setError('')}
              >
                {error}
              </Alert>
            )}

            <Box sx={{ mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Domain
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {domainName}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {email}
              </Typography>
            </Box>

            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={submitting}
                required
                sx={{ mb: 2.5 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutlined color="action" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                type={showPassword ? 'text' : 'password'}
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                required
                sx={{ mb: 1 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? (
                          <VisibilityOffOutlined />
                        ) : (
                          <VisibilityOutlined />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                helperText="Minimum 8 characters"
              />

              {password && (
                <Box sx={{ mb: 2.5 }}>
                  <LinearProgress
                    variant="determinate"
                    value={getPasswordStrength()}
                    color={getStrengthColor()}
                    sx={{ height: 6, borderRadius: 3 }}
                  />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 0.5, display: 'block' }}
                  >
                    Password strength:{' '}
                    {getPasswordStrength() < 40
                      ? 'Weak'
                      : getPasswordStrength() < 70
                      ? 'Medium'
                      : 'Strong'}
                  </Typography>
                </Box>
              )}

              <TextField
                fullWidth
                type={showConfirmPassword ? 'text' : 'password'}
                label="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={submitting}
                required
                sx={{ mb: 3 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        edge="end"
                      >
                        {showConfirmPassword ? (
                          <VisibilityOffOutlined />
                        ) : (
                          <VisibilityOutlined />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                fullWidth
                type="submit"
                variant="contained"
                size="large"
                disabled={submitting}
                sx={{
                  py: 1.5,
                  textTransform: 'none',
                  fontSize: 16,
                  fontWeight: 600,
                  background:
                    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                }}
              >
                {submitting ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  'Complete Setup & Sign In'
                )}
              </Button>
            </Box>
          </CardContent>
        </Card>

        <Typography
          variant="body2"
          align="center"
          sx={{ mt: 3, color: 'white', opacity: 0.9 }}
        >
          © 2025 ViPass. All rights reserved.
        </Typography>
      </Container>
    </Box>
  )
}
