import React, { useState } from 'react'
import { Layout } from '../components/Layout'
import { useAuth } from '../contexts/AuthContext'
import { useDomain } from '../hooks/useDomains'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Paper,
  Avatar,
  Divider,
  Button,
  Menu,
  MenuItem,
  Alert,
} from '@mui/material'
import {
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
import {
  getUserRoleLabel,
  getDomainTypeDisplayName,
} from '../utils/domainUserRoleMapping'

export const DomainUserDashboard: React.FC = () => {
  const { activeDomain, user, availableDomains, selectDomain } = useAuth()
  const { data: domainData, isLoading: domainLoading } = useDomain(
    activeDomain?.domainId || 0
  )

  // Use domain data from query if available, otherwise fall back to activeDomain
  const domain = domainData?.data || activeDomain
  const [domainMenuAnchor, setDomainMenuAnchor] = useState<null | HTMLElement>(
    null
  )

  // Check if domain is suspended
  const isDomainSuspended =
    domain?.status === 'SUSPENDED' || domain?.domainStatus === 'SUSPENDED'

  // Get user role label based on domain type
  const userRoleLabel = getUserRoleLabel(domain?.type || domain?.domainType)
  const domainTypeLabel = getDomainTypeDisplayName(
    domain?.type || domain?.domainType
  )

  const handleDomainMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setDomainMenuAnchor(event.currentTarget)
  }

  const handleDomainMenuClose = () => {
    setDomainMenuAnchor(null)
  }

  const handleDomainSwitch = (domainId: number) => {
    selectDomain(domainId)
    handleDomainMenuClose()
  }

  return (
    <Layout>
      <Box sx={{ p: 3 }}>
        {/* Suspended Domain Warning */}
        {isDomainSuspended && (
          <Alert severity="error" sx={{ mb: 3 }}>
            This {domainTypeLabel.toLowerCase()} is currently suspended. Please
            contact your administrator for assistance.
          </Alert>
        )}

        {/* Welcome Header */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            mb: 3,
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
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <Chip
                  icon={<Badge />}
                  label={userRoleLabel}
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.2)',
                    color: 'white',
                    fontWeight: 600,
                  }}
                />
                {domain && (domain.name || domain.domainName) && (
                  <Typography variant="body1" sx={{ opacity: 0.9 }}>
                    @ {domain.name || domain.domainName}
                  </Typography>
                )}
              </Box>
            </Box>
            {availableDomains && availableDomains.length > 1 && (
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
            )}
          </Box>
        </Paper>

        {/* Domain Switch Menu */}
        <Menu
          anchorEl={domainMenuAnchor}
          open={Boolean(domainMenuAnchor)}
          onClose={handleDomainMenuClose}
          PaperProps={{
            sx: { minWidth: 250 },
          }}
        >
          {availableDomains?.map((d) => (
            <MenuItem
              key={d.domainId}
              onClick={() => handleDomainSwitch(d.domainId)}
              selected={d.domainId === activeDomain?.domainId}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  width: '100%',
                }}
              >
                <Business fontSize="small" />
                <Typography sx={{ flex: 1 }}>{d.domainName}</Typography>
                {d.domainId === activeDomain?.domainId && (
                  <CheckCircle fontSize="small" color="primary" />
                )}
              </Box>
            </MenuItem>
          ))}
        </Menu>

        <Grid container spacing={3}>
          {/* My Account Information */}
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                >
                  <Person color="primary" />
                  My Account Information
                </Typography>
                <Divider sx={{ my: 2 }} />

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Email color="action" />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Email
                      </Typography>
                      <Typography variant="body1">
                        {user?.email || 'N/A'}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Person color="action" />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Full Name
                      </Typography>
                      <Typography variant="body1">
                        {user?.fullName || 'N/A'}
                      </Typography>
                    </Box>
                  </Box>

                  {user?.phone && (
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <Phone color="action" />
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Phone Number
                        </Typography>
                        <Typography variant="body1">{user.phone}</Typography>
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
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                >
                  <Business color="primary" />
                  Current {domainTypeLabel} Information
                </Typography>
                <Divider sx={{ my: 2 }} />

                {domain ? (
                  <Box
                    sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
                  >
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <Business color="action" />
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          {domainTypeLabel} Name
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          {domain.name || domain.domainName}
                        </Typography>
                      </Box>
                    </Box>

                    {(domain.type || domain.domainType) && (
                      <Box sx={{ display: 'flex', gap: 2 }}>
                        <Badge color="action" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Type
                          </Typography>
                          <Typography variant="body1">
                            {getDomainTypeDisplayName(
                              domain.type || domain.domainType
                            )}
                          </Typography>
                        </Box>
                      </Box>
                    )}

                    {(domain.address ||
                      domain.city ||
                      domain.state ||
                      domain.country) && (
                      <Box sx={{ display: 'flex', gap: 2 }}>
                        <LocationOn color="action" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Location
                          </Typography>
                          <Typography variant="body1">
                            {[
                              domain.address,
                              domain.city,
                              domain.state,
                              domain.country,
                            ]
                              .filter(Boolean)
                              .join(', ')}
                          </Typography>
                        </Box>
                      </Box>
                    )}

                    {domain.phone && (
                      <Box sx={{ display: 'flex', gap: 2 }}>
                        <Phone color="action" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Contact Phone
                          </Typography>
                          <Typography variant="body1">
                            {domain.phone}
                          </Typography>
                        </Box>
                      </Box>
                    )}

                    {domain.info && (
                      <Box sx={{ display: 'flex', gap: 2 }}>
                        <InfoIcon color="action" />
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            About
                          </Typography>
                          <Typography variant="body1">{domain.info}</Typography>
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
                          label={
                            domain.status || domain.domainStatus || 'ACTIVE'
                          }
                          size="small"
                          color={
                            (domain.status || domain.domainStatus) === 'ACTIVE'
                              ? 'success'
                              : 'warning'
                          }
                          sx={{ mt: 0.5 }}
                        />
                      </Box>
                    </Box>
                  </Box>
                ) : (
                  <Typography color="text.secondary">
                    Loading {domainTypeLabel.toLowerCase()} information...
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Placeholder for Future Features */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Actions
                </Typography>
                <Divider sx={{ my: 2 }} />
                <Typography
                  color="text.secondary"
                  sx={{ py: 3, textAlign: 'center' }}
                >
                  Additional features coming soon...
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Layout>
  )
}
