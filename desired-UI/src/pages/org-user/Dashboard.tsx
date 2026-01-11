import {
  Box,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  Button,
  AppBar,
  Toolbar,
  Avatar,
  Chip,
  Paper,
  Divider,
  Menu,
  MenuItem,
  Alert,
} from '@mui/material'
import {
  Add,
  LogoutOutlined,
  Person,
  Business,
  Email,
  Phone,
  Badge,
  LocationOn,
  Info as InfoIcon,
  SwapHoriz,
  CheckCircle,
} from '@mui/icons-material'
import { useAuthStore } from '@/stores/authStore'
import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import api from '@/config/api'

interface DomainInfo {
  id: number
  name: string
  type?: string
  address?: string
  city?: string
  state?: string
  country?: string
  phone?: string
  info?: string
  status?: string
}

// Map domain types to user-friendly role names for users
const getUserRoleLabel = (domainType: string | undefined): string => {
  if (!domainType) return 'Staff'
  
  switch (domainType.toUpperCase()) {
    case 'ESTATE':
      return 'Resident'
    case 'EVENT':
    case 'EVENT_CENTER':
      return 'Event Stakeholder'
    case 'ORGANIZATION':
    default:
      return 'Staff'
  }
}

const getDomainTypeDisplayName = (domainType: string | undefined): string => {
  if (!domainType) return 'Organization'
  
  switch (domainType.toUpperCase()) {
    case 'ESTATE':
      return 'Estate'
    case 'EVENT_CENTER':
      return 'Event Center'
    case 'ORGANIZATION':
    default:
      return 'Organization'
  }
}

export default function OrgUserDashboard() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [domainInfo, setDomainInfo] = useState<DomainInfo | null>(null)
  const [domainMenuAnchor, setDomainMenuAnchor] = useState<null | HTMLElement>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDomainInfo()
  }, [])

  const loadDomainInfo = async () => {
    try {
      setLoading(true)
      // Assuming there's an endpoint to get current domain info
      const response = await api.get('/domains/current')
      setDomainInfo(response.data.data)
    } catch (error) {
      console.error('Failed to load domain info:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleDomainMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setDomainMenuAnchor(event.currentTarget)
  }

  const handleDomainMenuClose = () => {
    setDomainMenuAnchor(null)
  }

  const isDomainSuspended = domainInfo?.status === 'SUSPENDED'
  const userRoleLabel = getUserRoleLabel(domainInfo?.type)
  const domainTypeLabel = getDomainTypeDisplayName(domainInfo?.type)

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            ViPass - My Workspace
          </Typography>
          <Button
            color="inherit"
            startIcon={<LogoutOutlined />}
            onClick={handleLogout}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Suspended Domain Warning */}
        {isDomainSuspended && (
          <Alert severity="error" sx={{ mb: 3 }}>
            This {domainTypeLabel.toLowerCase()} is currently suspended. Please contact your administrator for assistance.
          </Alert>
        )}

        {/* Welcome Header */}
        <Paper
          elevation={3}
          sx={{
            p: 4,
            mb: 4,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            borderRadius: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Avatar
              sx={{
                width: 80,
                height: 80,
                bgcolor: 'rgba(255,255,255,0.2)',
                fontSize: '2rem',
              }}
            >
              {user?.fullName?.charAt(0).toUpperCase() || 'U'}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h3" sx={{ fontWeight: 600, mb: 1 }}>
                Welcome, {user?.fullName || 'User'}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                <Chip
                  icon={<Badge />}
                  label={userRoleLabel}
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.2)',
                    color: 'white',
                    fontWeight: 600,
                  }}
                />
                {domainInfo?.name && (
                  <Typography variant="body1" sx={{ opacity: 0.9 }}>
                    @ {domainInfo.name}
                  </Typography>
                )}
              </Box>
            </Box>
            {/* Domain Switch Button - Placeholder for future implementation */}
            <Button
              variant="outlined"
              startIcon={<SwapHoriz />}
              onClick={handleDomainMenuOpen}
              sx={{
                borderColor: 'white',
                color: 'white',
                '&:hover': {
                  borderColor: 'white',
                  bgcolor: 'rgba(255,255,255,0.1)',
                },
              }}
            >
              Switch {domainTypeLabel}
            </Button>
          </Box>
        </Paper>

        <Grid container spacing={3}>
          {/* My Account Information */}
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Person color="primary" />
                  My Account Information
                </Typography>
                <Divider sx={{ my: 2 }} />
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Email color="action" />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Email
                      </Typography>
                      <Typography variant="body1">{user?.email || 'N/A'}</Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Person color="action" />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Full Name
                      </Typography>
                      <Typography variant="body1">{user?.fullName || 'N/A'}</Typography>
                    </Box>
                  </Box>

                  {user?.phoneNumber && (
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <Phone color="action" />
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Phone Number
                        </Typography>
                        <Typography variant="body1">{user.phoneNumber}</Typography>
                      </Box>
                    </Box>
                  )}

                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Badge color="action" />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Role
                      </Typography>
                      <Typography variant="body1">{userRoleLabel}</Typography>
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Current Domain Information */}
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Business color="primary" />
                  Current {domainTypeLabel} Information
                </Typography>
                <Divider sx={{ my: 2 }} />
                
                {loading ? (
                  <Typography color="text.secondary">
                    Loading {domainTypeLabel.toLowerCase()} information...
                  </Typography>
                ) : domainInfo ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <Business color="action" />
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          {domainTypeLabel} Name
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          {domainInfo.name}
                        </Typography>
                      </Box>
                    </Box>

                    {domainInfo.type && (
                      <Box sx={{ display: 'flex', gap: 2 }}>
                        <Badge color="action" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Type
                          </Typography>
                          <Typography variant="body1">
                            {getDomainTypeDisplayName(domainInfo.type)}
                          </Typography>
                        </Box>
                      </Box>
                    )}

                    {(domainInfo.address || domainInfo.city || domainInfo.state || domainInfo.country) && (
                      <Box sx={{ display: 'flex', gap: 2 }}>
                        <LocationOn color="action" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Location
                          </Typography>
                          <Typography variant="body1">
                            {[domainInfo.address, domainInfo.city, domainInfo.state, domainInfo.country]
                              .filter(Boolean)
                              .join(', ')}
                          </Typography>
                        </Box>
                      </Box>
                    )}

                    {domainInfo.phone && (
                      <Box sx={{ display: 'flex', gap: 2 }}>
                        <Phone color="action" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Contact Phone
                          </Typography>
                          <Typography variant="body1">{domainInfo.phone}</Typography>
                        </Box>
                      </Box>
                    )}

                    {domainInfo.info && (
                      <Box sx={{ display: 'flex', gap: 2 }}>
                        <InfoIcon color="action" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            About
                          </Typography>
                          <Typography variant="body1">{domainInfo.info}</Typography>
                        </Box>
                      </Box>
                    )}

                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <CheckCircle color="action" />
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Status
                        </Typography>
                        <Chip
                          label={domainInfo.status || 'ACTIVE'}
                          size="small"
                          color={domainInfo.status === 'ACTIVE' ? 'success' : 'warning'}
                          sx={{ mt: 0.5 }}
                        />
                      </Box>
                    </Box>
                  </Box>
                ) : (
                  <Typography color="text.secondary">
                    No {domainTypeLabel.toLowerCase()} information available
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Quick Actions / Appointments Section */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">My Appointments</Typography>
                  <Button variant="contained" startIcon={<Add />}>
                    Create Appointment
                  </Button>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                  Appointment management features coming soon...
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
                  Frequent visitors
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Box sx={{ mt: 4 }}>
          <Typography variant="body1" color="text.secondary">
            Org User features: Create appointments, manage visitors, and track
            visitor history.
          </Typography>
        </Box>
      </Container>
    </Box>
  )
}
