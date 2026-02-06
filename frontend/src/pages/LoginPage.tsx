import { useState } from 'react'
import { useNavigate, Link as RouterLink, useLocation } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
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
  Link,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material'
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  LoginOutlined,
} from '@mui/icons-material'
import { useAuth } from '../contexts/AuthContext'
import { apiClient } from '../lib/axios'
import { DomainSelectionDialog } from '../components/DomainSelectionDialog'

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

type LoginFormData = z.infer<typeof loginSchema>

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const auth = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Get success message from navigation state (e.g., after registration)
  const successMessage = location.state?.message as string | undefined

  // Forgot password state
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false)
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('')
  const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false)
  const [forgotPasswordSuccess, setForgotPasswordSuccess] = useState(false)
  const [forgotPasswordError, setForgotPasswordError] = useState<string | null>(
    null,
  )

  // Domain selection dialog state
  const [domainSelectionOpen, setDomainSelectionOpen] = useState(false)
  const [loginDomains, setLoginDomains] = useState<
    typeof auth.availableDomains
  >([])

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true)
    setError(null)

    try {
      const { isSuperAdmin, noDomainAccess, availableDomains } =
        await auth.login(data.email, data.password)

      // Users with no domain access go to my-access page
      if (noDomainAccess) {
        navigate('/my-access')
        return
      }

      // Super admins go directly to admin dashboard
      if (isSuperAdmin) {
        navigate('/')
        return
      }

      // Always show domain selection dialog for users with domains
      // Store domains locally to avoid race condition with React state
      if (availableDomains.length > 0) {
        setLoginDomains(availableDomains)
        setDomainSelectionOpen(true)
      } else {
        // No domains available
        navigate('/my-access')
      }
    } catch (err: any) {
      console.error('Login failed:', err)
      setError(
        err.response?.data?.message ||
          err.message ||
          'Invalid email or password. Please try again.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleDomainSelect = async (domainId: number) => {
    // Use loginDomains which we stored from the login response
    await auth.selectDomain(domainId, undefined, loginDomains)
    setDomainSelectionOpen(false)
    // Force a full page reload to ensure state is properly initialized from localStorage
    window.location.href = '/'
  }

  const handleForgotPassword = async () => {
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!forgotPasswordEmail || !emailRegex.test(forgotPasswordEmail)) {
      setForgotPasswordError('Please enter a valid email address')
      return
    }

    setForgotPasswordLoading(true)
    setForgotPasswordError(null)

    try {
      await apiClient.post('/auth/forgot-password', {
        email: forgotPasswordEmail,
      })
      setForgotPasswordSuccess(true)
    } catch (err: any) {
      console.error('Forgot password error:', err)
      // Always show generic message for security
      setForgotPasswordSuccess(true)
    } finally {
      setForgotPasswordLoading(false)
    }
  }

  const handleCloseForgotPassword = () => {
    setForgotPasswordOpen(false)
    setForgotPasswordEmail('')
    setForgotPasswordSuccess(false)
    setForgotPasswordError(null)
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
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: 3,
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
          }}
        >
          {/* Logo/Brand */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: 2,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
                mb: 2,
              }}
            >
              <LoginOutlined sx={{ fontSize: 32, color: 'white' }} />
            </Box>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Welcome to ViPass
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sign in to manage access control
            </Typography>
          </Box>

          {/* Success Alert (from registration) */}
          {successMessage && (
            <Alert
              severity="success"
              sx={{ mb: 3 }}
              onClose={() => {
                // Clear the location state
                navigate(location.pathname, { replace: true })
              }}
            >
              {successMessage}
            </Alert>
          )}

          {/* Error Alert */}
          {error && (
            <Alert
              severity="error"
              sx={{ mb: 3 }}
              onClose={() => setError(null)}
            >
              {error}
            </Alert>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {/* Email Field */}
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Email Address"
                    type="email"
                    fullWidth
                    autoComplete="email"
                    autoFocus
                    error={!!errors.email}
                    helperText={errors.email?.message}
                    disabled={isLoading}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />

              {/* Password Field */}
              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    fullWidth
                    autoComplete="current-password"
                    error={!!errors.password}
                    helperText={errors.password?.message}
                    disabled={isLoading}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                            disabled={isLoading}
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />

              {/* Submit Button */}
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={isLoading}
                sx={{
                  mt: 1,
                  py: 1.5,
                  background:
                    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  '&:hover': {
                    background:
                      'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                  },
                }}
              >
                {isLoading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  'Sign In'
                )}
              </Button>

              {/* Forgot Password Link */}
              <Box sx={{ mt: 2, textAlign: 'center' }}>
                <Link
                  component="button"
                  type="button"
                  variant="body2"
                  onClick={() => setForgotPasswordOpen(true)}
                  sx={{ cursor: 'pointer', textDecoration: 'none' }}
                >
                  Forgot password?
                </Link>
              </Box>
            </Box>
          </form>

          {/* Footer Links */}
          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Don't have an account?{' '}
              <Link
                component={RouterLink}
                to="/register"
                underline="hover"
                fontWeight={500}
              >
                Create one
              </Link>
            </Typography>
          </Box>
        </Paper>

        {/* Forgot Password Dialog */}
        <Dialog
          open={forgotPasswordOpen}
          onClose={handleCloseForgotPassword}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Reset Password</DialogTitle>
          <DialogContent>
            {forgotPasswordSuccess ? (
              <Alert severity="success" sx={{ mt: 2 }}>
                If an account exists with that email, you will receive password
                reset instructions shortly. Please check your email.
              </Alert>
            ) : (
              <>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 3 }}
                >
                  Enter your email address and we'll send you instructions to
                  reset your password.
                </Typography>
                <TextField
                  fullWidth
                  label="Email Address"
                  type="email"
                  value={forgotPasswordEmail}
                  onChange={(e) => setForgotPasswordEmail(e.target.value)}
                  disabled={forgotPasswordLoading}
                  error={!!forgotPasswordError}
                  helperText={forgotPasswordError}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Email color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </>
            )}
          </DialogContent>
          <DialogActions>
            <Button
              onClick={handleCloseForgotPassword}
              disabled={forgotPasswordLoading}
            >
              {forgotPasswordSuccess ? 'Close' : 'Cancel'}
            </Button>
            {!forgotPasswordSuccess && (
              <Button
                onClick={handleForgotPassword}
                variant="contained"
                disabled={forgotPasswordLoading || !forgotPasswordEmail}
              >
                {forgotPasswordLoading ? 'Sending...' : 'Send Reset Link'}
              </Button>
            )}
          </DialogActions>
        </Dialog>

        {/* Domain Selection Dialog */}
        <DomainSelectionDialog
          open={domainSelectionOpen}
          availableDomains={loginDomains}
          onSelectDomain={handleDomainSelect}
          isLoginSelection={true}
        />
      </Container>
    </Box>
  )
}
