import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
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
  Checkbox,
  FormControlLabel,
} from '@mui/material'
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Person,
  Phone,
  PersonAddOutlined,
  MarkEmailReadOutlined,
} from '@mui/icons-material'
import { authService } from '../services/authService'
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter'

export const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordMeetsStrength, setPasswordMeetsStrength] = useState(false)
  const [passwordStrengthScore, setPasswordStrengthScore] = useState<number>(0)
  const [registrationSuccess, setRegistrationSuccess] = useState(false)
  const [fullNameTouched, setFullNameTouched] = useState(false)
  const [emailTouched, setEmailTouched] = useState(false)
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false)
  const [termsTouched, setTermsTouched] = useState(false)
  const [agreedToTerms, setAgreedToTerms] = useState(false)

  // Email validation
  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  // Form is valid when all required fields are filled and validations pass
  const isFormValid =
    formData.fullName.trim() !== '' &&
    formData.email.trim() !== '' &&
    isValidEmail(formData.email) &&
    passwordMeetsStrength &&
    formData.confirmPassword !== '' &&
    formData.password === formData.confirmPassword &&
    agreedToTerms

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    // Mark all fields as touched to show validation errors
    setFullNameTouched(true)
    setEmailTouched(true)
    setConfirmPasswordTouched(true)
    setTermsTouched(true)

    // Check all validations
    if (!isFormValid) {
      // Build error message based on what's missing
      const errors: string[] = []
      if (formData.fullName.trim() === '') errors.push('Full name is required')
      if (formData.email.trim() === '' || !isValidEmail(formData.email))
        errors.push('Valid email is required')
      if (!passwordMeetsStrength)
        errors.push('Password does not meet strength requirements')
      if (
        formData.confirmPassword === '' ||
        formData.password !== formData.confirmPassword
      )
        errors.push('Passwords do not match')
      if (!agreedToTerms)
        errors.push('You must agree to the Terms of Service and Privacy Policy')

      setError(errors.join('. '))
      return
    }

    setLoading(true)
    try {
      await authService.register({
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone || undefined,
        password: formData.password,
        passwordStrengthScore,
      })
      // Show success message to check email
      setRegistrationSuccess(true)
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Registration failed. Please try again.',
      )
    } finally {
      setLoading(false)
    }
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
          {registrationSuccess ? (
            /* Email Verification Pending View */
            <Box sx={{ textAlign: 'center' }}>
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background:
                    'linear-gradient(135deg, #4caf50 0%, #66bb6a 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto',
                  mb: 3,
                }}
              >
                <MarkEmailReadOutlined sx={{ fontSize: 40, color: 'white' }} />
              </Box>
              <Typography variant="h4" fontWeight={700} gutterBottom>
                Check Your Email
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                We've sent a verification link to:
              </Typography>
              <Typography
                variant="h6"
                fontWeight={600}
                color="primary"
                sx={{ mb: 3, wordBreak: 'break-word' }}
              >
                {formData.email}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                Please click the link in the email to verify your account and
                complete registration. The link will expire in 24 hours.
              </Typography>
              <Box
                sx={{
                  p: 2,
                  bgcolor: 'action.hover',
                  borderRadius: 2,
                  mb: 3,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Didn't receive the email? Check your spam folder or contact
                  support.
                </Typography>
              </Box>
              <Button
                component={RouterLink}
                to="/login"
                variant="outlined"
                fullWidth
                sx={{ mt: 2 }}
              >
                Back to Login
              </Button>
            </Box>
          ) : (
            <>
              {/* Logo/Brand */}
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: 2,
                    background:
                      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto',
                    mb: 2,
                  }}
                >
                  <PersonAddOutlined sx={{ fontSize: 32, color: 'white' }} />
                </Box>
                <Typography variant="h4" fontWeight={700} gutterBottom>
                  Create Account
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Join ViPass Access Control
                </Typography>
              </Box>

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

              {/* Registration Form */}
              <form onSubmit={handleSubmit} noValidate>
                <Box
                  sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}
                >
                  {/* Full Name Field */}
                  <TextField
                    name="fullName"
                    label="Full Name"
                    type="text"
                    fullWidth
                    autoComplete="name"
                    autoFocus
                    value={formData.fullName}
                    onChange={handleChange}
                    disabled={loading}
                    required
                    error={fullNameTouched && formData.fullName.trim() === ''}
                    helperText={
                      fullNameTouched && formData.fullName.trim() === ''
                        ? 'Full name is required'
                        : ''
                    }
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Person color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />

                  {/* Email Field */}
                  <TextField
                    name="email"
                    label="Email Address"
                    type="email"
                    fullWidth
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={loading}
                    required
                    error={
                      emailTouched &&
                      (formData.email === '' || !isValidEmail(formData.email))
                    }
                    helperText={
                      emailTouched && formData.email === ''
                        ? 'Email is required'
                        : emailTouched && !isValidEmail(formData.email)
                          ? 'Please enter a valid email address'
                          : ''
                    }
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />

                  {/* Phone Field */}
                  <TextField
                    name="phone"
                    label="Phone Number (Optional)"
                    type="tel"
                    fullWidth
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={loading}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Phone color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />

                  {/* Password Field */}
                  <TextField
                    name="password"
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    fullWidth
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={loading}
                    required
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
                            disabled={loading}
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  {/* Password Strength Meter */}
                  <PasswordStrengthMeter
                    password={formData.password}
                    minStrength={65}
                    onValidationChange={setPasswordMeetsStrength}
                    onScoreChange={setPasswordStrengthScore}
                  />

                  {/* Confirm Password Field */}
                  <TextField
                    name="confirmPassword"
                    label="Confirm Password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    fullWidth
                    autoComplete="new-password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    disabled={loading}
                    required
                    error={
                      confirmPasswordTouched &&
                      (formData.confirmPassword === '' ||
                        formData.password !== formData.confirmPassword)
                    }
                    helperText={
                      confirmPasswordTouched && formData.confirmPassword === ''
                        ? 'Please confirm your password'
                        : confirmPasswordTouched &&
                            formData.password !== formData.confirmPassword
                          ? 'Passwords do not match'
                          : ''
                    }
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() =>
                              setShowConfirmPassword(!showConfirmPassword)
                            }
                            edge="end"
                            disabled={loading}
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

                  {/* Terms and Conditions Checkbox */}
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={agreedToTerms}
                        onChange={(e) => {
                          setAgreedToTerms(e.target.checked)
                          setTermsTouched(true)
                        }}
                        disabled={loading}
                        sx={{
                          color:
                            termsTouched && !agreedToTerms
                              ? '#f44336'
                              : '#667eea',
                          '&.Mui-checked': {
                            color: '#667eea',
                          },
                        }}
                      />
                    }
                    label={
                      <Typography
                        variant="body2"
                        color={
                          termsTouched && !agreedToTerms
                            ? 'error'
                            : 'text.secondary'
                        }
                      >
                        I agree to the{' '}
                        <Link
                          href="/terms"
                          target="_blank"
                          underline="hover"
                          sx={{ color: '#667eea', fontWeight: 500 }}
                        >
                          Terms of Service
                        </Link>{' '}
                        and{' '}
                        <Link
                          href="/privacy"
                          target="_blank"
                          underline="hover"
                          sx={{ color: '#667eea', fontWeight: 500 }}
                        >
                          Privacy Policy
                        </Link>
                      </Typography>
                    }
                    sx={{ mt: 1, alignItems: 'flex-start' }}
                  />

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={loading}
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
                    {loading ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : (
                      'Create Account'
                    )}
                  </Button>
                </Box>
              </form>

              {/* Footer Links */}
              <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Already have an account?{' '}
                  <Link
                    component={RouterLink}
                    to="/login"
                    underline="hover"
                    fontWeight={500}
                  >
                    Sign in
                  </Link>
                </Typography>
              </Box>
            </>
          )}
        </Paper>
      </Container>
    </Box>
  )
}
