import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
  Box,
  Button,
  TextField,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  Link,
  CircularProgress,
  Checkbox,
  FormControlLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import type { SelectChangeEvent } from '@mui/material'
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Person,
  MarkEmailReadOutlined,
  TrendingUp,
  Timeline,
  AllInclusive,
} from '@mui/icons-material'
import { apiClient } from '../lib/axios'

interface ReferralSignupRequest {
  fullName: string
  email: string
  password: string
  gender: string
}

export const CreateAccountForReferralPage: React.FC = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    gender: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [registrationSuccess, setRegistrationSuccess] = useState(false)
  const [fullNameTouched, setFullNameTouched] = useState(false)
  const [emailTouched, setEmailTouched] = useState(false)
  const [genderTouched, setGenderTouched] = useState(false)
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
    formData.password.length >= 8 &&
    formData.gender !== '' &&
    agreedToTerms

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleGenderChange = (e: SelectChangeEvent) => {
    setFormData({
      ...formData,
      gender: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    // Mark all fields as touched to show validation errors
    setFullNameTouched(true)
    setEmailTouched(true)
    setGenderTouched(true)
    setTermsTouched(true)

    // Check all validations
    if (!isFormValid) {
      const errors: string[] = []
      if (formData.fullName.trim() === '') errors.push('Full name is required')
      if (formData.email.trim() === '' || !isValidEmail(formData.email))
        errors.push('Valid email is required')
      if (formData.password.length < 8)
        errors.push('Password must be at least 8 characters')
      if (formData.gender === '') errors.push('Gender is required')
      if (!agreedToTerms)
        errors.push('You must agree to the Terms of Service and Privacy Policy')

      setError(errors.join('. '))
      return
    }

    setLoading(true)
    try {
      await apiClient.post<{ success: boolean }>('/auth/register-referral', {
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        gender: formData.gender,
      } as ReferralSignupRequest)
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

  // Benefits list for left panel
  const benefits = [
    {
      icon: <TrendingUp sx={{ fontSize: 24 }} />,
      title: 'Earn Commissions',
      description: 'Get paid for every successful conversion of your referrals',
    },
    {
      icon: <Timeline sx={{ fontSize: 24 }} />,
      title: 'Real-time Tracking',
      description: 'Monitor your referrals and earnings with live analytics',
    },
    {
      icon: <AllInclusive sx={{ fontSize: 24 }} />,
      title: 'Unlimited Earnings',
      description: 'No caps or limits on how much you can earn',
    },
  ]

  // Success state content
  const successContent = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100%',
        p: { xs: 3, sm: 5 },
      }}
    >
      <Box
        sx={{
          width: 80,
          height: 80,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 3,
          boxShadow: '0 8px 32px rgba(102, 126, 234, 0.3)',
        }}
      >
        <MarkEmailReadOutlined sx={{ fontSize: 40, color: 'white' }} />
      </Box>
      <Typography
        variant="h4"
        fontWeight={700}
        gutterBottom
        sx={{ color: '#1a1a2e', textAlign: 'center' }}
      >
        Check Your Email
      </Typography>
      <Typography
        variant="body1"
        sx={{ mb: 2, color: '#64748b', textAlign: 'center' }}
      >
        We've sent a verification link to:
      </Typography>
      <Typography
        variant="h6"
        fontWeight={600}
        sx={{
          mb: 3,
          wordBreak: 'break-word',
          color: '#667eea',
          textAlign: 'center',
        }}
      >
        {formData.email}
      </Typography>
      <Typography
        variant="body2"
        sx={{ mb: 4, color: '#64748b', textAlign: 'center', maxWidth: 400 }}
      >
        Please click the link in the email to verify your account and complete
        your registration for the Referral Program. The link will expire in 24
        hours.
      </Typography>
      <Box
        sx={{
          p: 2.5,
          bgcolor: '#f8fafc',
          borderRadius: 2,
          mb: 3,
          border: '1px solid #e2e8f0',
          maxWidth: 400,
        }}
      >
        <Typography
          variant="body2"
          sx={{ color: '#64748b', textAlign: 'center' }}
        >
          Didn't receive the email? Check your spam folder or contact support.
        </Typography>
      </Box>
      <Button
        component={RouterLink}
        to="/login"
        variant="outlined"
        size="large"
        sx={{
          px: 4,
          py: 1.5,
          borderRadius: 2,
          borderColor: '#e2e8f0',
          color: '#64748b',
          '&:hover': {
            borderColor: '#667eea',
            color: '#667eea',
            bgcolor: 'rgba(102, 126, 234, 0.04)',
          },
        }}
      >
        Back to Login
      </Button>
    </Box>
  )

  // Sign-up form content
  const formContent = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        minHeight: '100%',
        p: { xs: 3, sm: 5, md: 6 },
        maxWidth: 480,
        mx: 'auto',
      }}
    >
      {/* Logo */}
      <Box
        component="img"
        src="/myvipass_logo.png"
        alt="MyVipass"
        sx={{
          height: 64,
          maxWidth: 220,
          width: 'auto',
          objectFit: 'contain',
          alignSelf: 'flex-start',
          mb: 4,
        }}
      />

      {/* Form Header */}
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="h5"
          fontWeight={600}
          sx={{
            color: '#1a1a2e',
            fontSize: { xs: '1.25rem', sm: '1.5rem' },
          }}
        >
          Join our Referral Program
        </Typography>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
            borderRadius: 2,
            '& .MuiAlert-icon': { alignItems: 'center' },
          }}
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}

      {/* Registration Form */}
      <form onSubmit={handleSubmit} noValidate>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {/* Full Name Field */}
          <TextField
            name="fullName"
            label="Full Name"
            type="text"
            fullWidth
            autoComplete="name"
            autoFocus={!isMobile}
            value={formData.fullName}
            onChange={handleChange}
            onBlur={() => setFullNameTouched(true)}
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
                  <Person sx={{ color: '#94a3b8' }} />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                bgcolor: '#f8fafc',
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#667eea',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#667eea',
                },
              },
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
            onBlur={() => setEmailTouched(true)}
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
                  <Email sx={{ color: '#94a3b8' }} />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                bgcolor: '#f8fafc',
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#667eea',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#667eea',
                },
              },
            }}
          />

          {/* Gender Field */}
          <FormControl
            fullWidth
            required
            error={genderTouched && formData.gender === ''}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                bgcolor: '#f8fafc',
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#667eea',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#667eea',
                },
              },
            }}
          >
            <InputLabel id="gender-label">Gender</InputLabel>
            <Select
              labelId="gender-label"
              id="gender"
              value={formData.gender}
              label="Gender"
              onChange={handleGenderChange}
              onBlur={() => setGenderTouched(true)}
              disabled={loading}
            >
              <MenuItem value="male">Male</MenuItem>
              <MenuItem value="female">Female</MenuItem>
              <MenuItem value="other">Other</MenuItem>
              <MenuItem value="prefer_not_to_say">Prefer not to say</MenuItem>
            </Select>
            {genderTouched && formData.gender === '' && (
              <Typography
                variant="caption"
                color="error"
                sx={{ mt: 0.5, ml: 2 }}
              >
                Gender is required
              </Typography>
            )}
          </FormControl>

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
            helperText="Must be at least 8 characters"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Lock sx={{ color: '#94a3b8' }} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                    disabled={loading}
                    sx={{ color: '#94a3b8' }}
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                bgcolor: '#f8fafc',
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#667eea',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#667eea',
                },
              },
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
                  color: termsTouched && !agreedToTerms ? '#ef4444' : '#667eea',
                  '&.Mui-checked': {
                    color: '#667eea',
                  },
                  p: 0,
                  mr: 1,
                }}
              />
            }
            label={
              <Typography
                variant="body2"
                sx={{
                  color: termsTouched && !agreedToTerms ? '#ef4444' : '#64748b',
                  lineHeight: 1.5,
                }}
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
            sx={{ mt: 1, alignItems: 'center', mx: 0 }}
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
              py: 1.75,
              borderRadius: 2,
              fontSize: '1rem',
              fontWeight: 600,
              textTransform: 'none',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              boxShadow: '0 4px 14px rgba(102, 126, 234, 0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                boxShadow: '0 6px 20px rgba(102, 126, 234, 0.5)',
              },
              '&:disabled': {
                background: '#e2e8f0',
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
      <Box sx={{ mt: 4, textAlign: 'center' }}>
        <Typography variant="body2" sx={{ color: '#64748b' }}>
          Already have an account?{' '}
          <Link
            component={RouterLink}
            to="/login"
            underline="hover"
            sx={{ fontWeight: 600, color: '#667eea' }}
          >
            Sign in
          </Link>
        </Typography>
      </Box>
    </Box>
  )

  // Left panel content (marketing/benefits)
  const leftPanelContent = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100%',
        p: { md: 6, lg: 8 },
        position: 'relative',
      }}
    >
      {/* Floating Card / Visual Element */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          maxWidth: 400,
        }}
      >
        {/* Logo */}
        <Box
          component="img"
          src="/myvipass_logo.png"
          alt="MyVipass"
          sx={{
            height: 60,
            width: 'auto',
            mb: 4,
            filter: 'brightness(0) invert(1)',
            opacity: 0.95,
          }}
        />

        {/* Floating Card */}
        <Box
          sx={{
            bgcolor: 'rgba(255, 255, 255, 0.08)',
            borderRadius: 4,
            p: 4,
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
            mb: 4,
          }}
        >
          <Typography
            variant="h4"
            fontWeight={700}
            sx={{
              color: '#fff',
              mb: 2,
              fontSize: { md: '1.75rem', lg: '2rem' },
              textAlign: 'center',
            }}
          >
            Earn Rewards by Referring Us
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: 'rgba(255, 255, 255, 0.7)',
              textAlign: 'center',
              lineHeight: 1.7,
            }}
          >
            Join our partner program and turn your network into income. It's
            simple, transparent, and rewarding.
          </Typography>
        </Box>

        {/* Benefits List */}
        <Box sx={{ width: '100%' }}>
          {benefits.map((benefit, index) => (
            <Box
              key={index}
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 2,
                mb: 3,
                '&:last-child': { mb: 0 },
              }}
            >
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2,
                  bgcolor: 'rgba(102, 126, 234, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#667eea',
                  flexShrink: 0,
                }}
              >
                {benefit.icon}
              </Box>
              <Box>
                <Typography
                  variant="subtitle1"
                  fontWeight={600}
                  sx={{ color: '#fff', mb: 0.5 }}
                >
                  {benefit.title}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: 'rgba(255, 255, 255, 0.6)', lineHeight: 1.5 }}
                >
                  {benefit.description}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Subtle background glow */}
      <Box
        sx={{
          position: 'absolute',
          top: '30%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 300,
          height: 300,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(102, 126, 234, 0.15) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
    </Box>
  )

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
      }}
    >
      {/* Left Panel - Marketing (hidden on mobile) */}
      {!isMobile && (
        <Box
          sx={{
            width: { md: '45%', lg: '50%' },
            minHeight: '100vh',
            background:
              'linear-gradient(145deg, #1a1a2e 0%, #16213e 50%, #0f172a 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {leftPanelContent}
        </Box>
      )}

      {/* Right Panel - Form */}
      <Box
        sx={{
          width: { xs: '100%', md: '55%', lg: '50%' },
          minHeight: '100vh',
          bgcolor: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {registrationSuccess ? successContent : formContent}
      </Box>
    </Box>
  )
}
