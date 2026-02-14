import React, { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Avatar,
  Alert,
  CircularProgress,
  InputAdornment,
  alpha,
} from '@mui/material'
import {
  PersonOutlined,
  EmailOutlined,
  PhoneOutlined,
  SaveOutlined,
  CheckCircleOutlined,
} from '@mui/icons-material'
import { useAuth } from '../contexts/AuthContext'
import { accountService } from '../services/accountService'
import { VisitorLayout } from '../components/VisitorLayout'

const VisitorSettingsPage: React.FC = () => {
  const { user, refreshAuth } = useAuth()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
  })

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || `${user.firstName} ${user.lastName}` || '',
        phone: user.phone || '',
      })
    }
  }, [user])

  const handleChange =
    (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData((prev) => ({ ...prev, [field]: e.target.value }))
      setSuccess(false)
      setError(null)
    }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.accountId) return

    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      await accountService.updateAccount(user.accountId, {
        fullName: formData.fullName,
        phone: formData.phone,
      })

      // Try to refresh auth tokens, but don't fail if it doesn't work
      // The profile update was already successful
      try {
        await refreshAuth()
      } catch (refreshError) {
        console.log(
          'Token refresh after profile update failed, but profile was saved',
        )
      }

      setSuccess(true)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  return (
    <VisitorLayout>
      <Box
        sx={{
          p: { xs: 2, sm: 3, md: 4 },
          maxWidth: 800,
          margin: '0 auto',
        }}
      >
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: { xs: '1.5rem', md: '1.75rem' },
              color: '#1a1a2e',
              fontFamily: '"Inter", sans-serif',
              mb: 0.5,
            }}
          >
            Account Settings
          </Typography>
          <Typography
            sx={{
              fontSize: '0.95rem',
              color: '#6b7280',
              fontFamily: '"Inter", sans-serif',
            }}
          >
            Manage your personal information
          </Typography>
        </Box>

        {/* Profile Card */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: '16px',
            overflow: 'hidden',
            border: '1px solid #e5e7eb',
            background: '#fff',
          }}
        >
          {/* Profile Header Banner */}
          <Box
            sx={{
              height: 120,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              position: 'relative',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                bottom: -40,
                left: 32,
              }}
            >
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  fontSize: '2rem',
                  fontWeight: 600,
                  background: '#fff',
                  color: '#667eea',
                  border: '4px solid #fff',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
                }}
              >
                {user?.fullName?.charAt(0) || user?.firstName?.charAt(0) || 'U'}
              </Avatar>
            </Box>
          </Box>

          {/* Form Content */}
          <Box sx={{ p: 4, pt: 8 }}>
            {/* Alerts */}
            {error && (
              <Alert
                severity="error"
                sx={{ mb: 3, borderRadius: '10px' }}
                onClose={() => setError(null)}
              >
                {error}
              </Alert>
            )}

            {success && (
              <Alert
                severity="success"
                sx={{ mb: 3, borderRadius: '10px' }}
                icon={<CheckCircleOutlined />}
              >
                Profile updated successfully!
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {/* Full Name */}
                <Box>
                  <Typography
                    sx={{
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: '#374151',
                      mb: 1,
                      fontFamily: '"Inter", sans-serif',
                    }}
                  >
                    Full Name
                  </Typography>
                  <TextField
                    fullWidth
                    value={formData.fullName}
                    onChange={handleChange('fullName')}
                    placeholder="Enter your full name"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutlined sx={{ color: '#9ca3af' }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '10px',
                        backgroundColor: '#f9fafb',
                        '&:hover': {
                          backgroundColor: '#fff',
                        },
                        '&.Mui-focused': {
                          backgroundColor: '#fff',
                        },
                        '& fieldset': {
                          borderColor: '#e5e7eb',
                        },
                        '&:hover fieldset': {
                          borderColor: '#667eea',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#667eea',
                        },
                      },
                    }}
                  />
                </Box>

                {/* Email (Read-only) */}
                <Box>
                  <Typography
                    sx={{
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: '#374151',
                      mb: 1,
                      fontFamily: '"Inter", sans-serif',
                    }}
                  >
                    Email Address
                  </Typography>
                  <TextField
                    fullWidth
                    value={user?.email || ''}
                    disabled
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailOutlined sx={{ color: '#9ca3af' }} />
                        </InputAdornment>
                      ),
                    }}
                    helperText="Email cannot be changed"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '10px',
                        backgroundColor: '#f3f4f6',
                        '& fieldset': {
                          borderColor: '#e5e7eb',
                        },
                      },
                      '& .MuiInputBase-input.Mui-disabled': {
                        WebkitTextFillColor: '#6b7280',
                      },
                    }}
                  />
                </Box>

                {/* Phone */}
                <Box>
                  <Typography
                    sx={{
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: '#374151',
                      mb: 1,
                      fontFamily: '"Inter", sans-serif',
                    }}
                  >
                    Phone Number
                  </Typography>
                  <TextField
                    fullWidth
                    value={formData.phone}
                    onChange={handleChange('phone')}
                    placeholder="+1234567890"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PhoneOutlined sx={{ color: '#9ca3af' }} />
                        </InputAdornment>
                      ),
                    }}
                    helperText="International format: +CountryCode followed by number"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '10px',
                        backgroundColor: '#f9fafb',
                        '&:hover': {
                          backgroundColor: '#fff',
                        },
                        '&.Mui-focused': {
                          backgroundColor: '#fff',
                        },
                        '& fieldset': {
                          borderColor: '#e5e7eb',
                        },
                        '&:hover fieldset': {
                          borderColor: '#667eea',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#667eea',
                        },
                      },
                    }}
                  />
                </Box>

                {/* Submit Button */}
                <Box sx={{ mt: 2 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    startIcon={
                      loading ? (
                        <CircularProgress size={18} color="inherit" />
                      ) : (
                        <SaveOutlined />
                      )
                    }
                    sx={{
                      borderRadius: '10px',
                      py: 1.5,
                      px: 4,
                      fontWeight: 600,
                      textTransform: 'none',
                      fontSize: '0.95rem',
                      background:
                        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      boxShadow: '0 4px 14px rgba(102, 126, 234, 0.4)',
                      '&:hover': {
                        background:
                          'linear-gradient(135deg, #5a6fd6 0%, #6b4190 100%)',
                        boxShadow: '0 6px 20px rgba(102, 126, 234, 0.5)',
                      },
                      '&:disabled': {
                        background: '#e5e7eb',
                        boxShadow: 'none',
                      },
                    }}
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </Box>
              </Box>
            </form>
          </Box>
        </Paper>

        {/* Info Card */}
        <Paper
          elevation={0}
          sx={{
            mt: 3,
            p: 3,
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            background: alpha('#667eea', 0.04),
          }}
        >
          <Typography
            sx={{
              fontSize: '0.85rem',
              color: '#667eea',
              fontWeight: 600,
              mb: 1,
              fontFamily: '"Inter", sans-serif',
            }}
          >
            Want to manage a property?
          </Typography>
          <Typography
            sx={{
              fontSize: '0.85rem',
              color: '#6b7280',
              fontFamily: '"Inter", sans-serif',
              lineHeight: 1.6,
            }}
          >
            Create a domain to manage gate access, appointments, and visitor
            passes for your estate, company, or organization. Contact us to get
            started!
          </Typography>
        </Paper>
      </Box>
    </VisitorLayout>
  )
}

export default VisitorSettingsPage
