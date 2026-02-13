import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useDomain } from '../hooks/useDomains'
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Typography,
  Divider,
  Chip,
  useMediaQuery,
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Snackbar,
  Alert,
  ListItemAvatar,
  Collapse,
} from '@mui/material'
import {
  Business,
  People,
  Menu as MenuIcon,
  Logout,
  Lock,
  Edit,
  KeyboardArrowDown,
  SwapHoriz,
  Check,
  Home,
  PersonAdd,
  Schedule,
  Contacts,
  IntegrationInstructions,
  ExpandLess,
  ExpandMore,
  ManageAccounts,
  Insights,
  Campaign,
  Security,
  ConfirmationNumber,
  EventNote,
  Receipt,
  Settings,
  HelpOutline,
  Feedback,
  Share,
  Language,
  KeyboardDoubleArrowLeft,
  KeyboardDoubleArrowRight,
} from '@mui/icons-material'
import { formatRolesString } from '../utils/roleDisplayUtils'
import { accountService } from '../services/accountService'

const DRAWER_WIDTH = 260
const DRAWER_WIDTH_COLLAPSED = 72

interface ModernLayoutProps {
  children: React.ReactNode
}

export const ModernLayout: React.FC<ModernLayoutProps> = ({ children }) => {
  const {
    user,
    activeDomain,
    availableDomains,
    logout,
    selectDomain,
    isSuperAdmin,
    noDomainAccess,
  } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  // Fetch domain details to get logo
  const { data: domainData } = useDomain(activeDomain?.domainId || 0)
  const domain = domainData?.data

  // Build logo URL
  const logoUrl = domain?.logoUrl
    ? domain.logoUrl.startsWith('http')
      ? domain.logoUrl
      : `${import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1'}/uploads${domain.logoUrl}`
    : null

  // Check user roles - ordinary user only has DOMAIN_USER role
  const checkRole = (roleToCheck: string): boolean => {
    if (!activeDomain?.roles) return false
    const rolesStr = Array.isArray(activeDomain.roles)
      ? activeDomain.roles.join(',')
      : String(activeDomain.roles)
    return rolesStr.includes(roleToCheck)
  }

  const isDomainChiefAdmin = checkRole('DOMAIN_CHIEF_ADMIN')
  const isDomainAdmin = checkRole('DOMAIN_ADMIN')
  const isDomainSecurity =
    checkRole('SECURITY_CONTROL') || checkRole('DOMAIN_SECURITY_CONTROL')
  // Ordinary user = has DOMAIN_USER but not admin/chief/security
  const isOrdinaryUser =
    !isDomainChiefAdmin && !isDomainAdmin && !isDomainSecurity && !isSuperAdmin

  const [mobileOpen, setMobileOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [domainMenuAnchor, setDomainMenuAnchor] = useState<null | HTMLElement>(
    null,
  )
  const [profileDialogOpen, setProfileDialogOpen] = useState(false)
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false)
  const [visitorsMenuOpen, setVisitorsMenuOpen] = useState(true)
  const [managementMenuOpen, setManagementMenuOpen] = useState(true)
  const [myVipassMenuOpen, setMyVipassMenuOpen] = useState(true)
  const [preferentialMenuOpen, setPreferentialMenuOpen] = useState(true)
  const [helpMenuAnchor, setHelpMenuAnchor] = useState<null | HTMLElement>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Profile state
  const [profileFormData, setProfileFormData] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
  })
  const [profileLoading, setProfileLoading] = useState(false)

  // Password state
  const [passwordFormData, setPasswordFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordError, setPasswordError] = useState('')

  // Snackbar state
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [snackbarMessage, setSnackbarMessage] = useState('')
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>(
    'success',
  )

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleDomainMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setDomainMenuAnchor(event.currentTarget)
  }

  const handleDomainMenuClose = () => {
    setDomainMenuAnchor(null)
  }

  const handleDomainSwitch = async (domainId: number) => {
    handleDomainMenuClose()
    try {
      await selectDomain(domainId, undefined, availableDomains)
      // Navigate to home page of the new domain
      navigate('/')
      window.location.reload()
    } catch (error) {
      console.error('Failed to switch domain:', error)
      setSnackbarMessage('Failed to switch domain')
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    }
  }

  const handleLogout = async () => {
    handleMenuClose()
    handleDomainMenuClose()
    await logout()
    navigate('/login')
  }

  const handleOpenProfile = () => {
    setProfileFormData({
      fullName: user?.fullName || '',
      phone: user?.phone || '',
    })
    setProfileDialogOpen(true)
    handleMenuClose()
  }

  const handleOpenPasswordDialog = () => {
    setPasswordDialogOpen(true)
    handleMenuClose()
  }

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfileFormData({
      ...profileFormData,
      [e.target.name]: e.target.value,
    })
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordFormData({
      ...passwordFormData,
      [e.target.name]: e.target.value,
    })
    setPasswordError('')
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
      window.location.reload() // Reload to update user data
    } catch (error) {
      setSnackbarMessage('Failed to update profile')
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    } finally {
      setProfileLoading(false)
    }
  }

  const handlePasswordSubmit = async () => {
    if (passwordFormData.newPassword !== passwordFormData.confirmPassword) {
      setPasswordError('Passwords do not match')
      return
    }

    if (passwordFormData.newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters')
      return
    }

    setPasswordLoading(true)
    try {
      await accountService.changePassword({
        currentPassword: passwordFormData.currentPassword,
        newPassword: passwordFormData.newPassword,
        confirmPassword: passwordFormData.confirmPassword,
      })
      setSnackbarMessage('Password changed successfully')
      setSnackbarSeverity('success')
      setSnackbarOpen(true)
      setPasswordDialogOpen(false)
      setPasswordFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
    } catch (error: any) {
      setPasswordError(
        error.response?.data?.message || 'Failed to change password',
      )
    } finally {
      setPasswordLoading(false)
    }
  }

  // Navigation items based on user role
  interface NavItem {
    text: string
    icon: React.ReactNode
    path?: string
    collapsible?: boolean
    menuKey?: string
    children?: NavItem[]
    disabled?: boolean
  }

  const getNavItems = (): NavItem[] => {
    if (isSuperAdmin) {
      return [
        { text: 'Home', icon: <Home />, path: '/' },
        { text: 'Domains', icon: <Business />, path: '/domains' },
        { text: 'Accounts', icon: <People />, path: '/accounts' },
      ]
    }

    if (noDomainAccess) {
      return [{ text: 'Home', icon: <Home />, path: '/' }]
    }

    // Regular domain users - full menu structure
    const items: NavItem[] = [
      { text: 'Home', icon: <Home />, path: '/' },
      {
        text: 'My Visitors',
        icon: <PersonAdd />,
        collapsible: true,
        menuKey: 'visitors',
        children: [
          {
            text: 'Schedule Access',
            icon: <Schedule />,
            path: '/schedule-access',
          },
          { text: 'Contacts', icon: <Contacts />, path: '/contacts' },
          {
            text: 'Integration',
            icon: <IntegrationInstructions />,
            path: '/integration',
          },
        ],
      },
      {
        text: 'Management',
        icon: <ManageAccounts />,
        collapsible: true,
        menuKey: 'management',
        disabled: isOrdinaryUser, // Ordinary users cannot access management
        children: [
          { text: 'Members', icon: <People />, path: '/memberships' },
          { text: 'Insights', icon: <Insights />, path: '/insights' },
          { text: 'Broadcasts', icon: <Campaign />, path: '/broadcasts' },
          { text: 'Manage Access', icon: <Security />, path: '/appointments' },
        ],
      },
      {
        text: 'My Vipass',
        icon: <ConfirmationNumber />,
        collapsible: true,
        menuKey: 'myvipass',
        children: [
          {
            text: 'Visitation Pass',
            icon: <ConfirmationNumber />,
            path: '/my-access',
          },
          { text: 'Events Pass', icon: <EventNote />, path: '/events-pass' },
        ],
      },
      {
        text: 'Preferential',
        icon: <Settings />,
        collapsible: true,
        menuKey: 'preferential',
        children: [
          { text: 'Billing', icon: <Receipt />, path: '/billing' },
          { text: 'Settings', icon: <Settings />, path: '/settings' },
        ],
      },
    ]

    return items
  }

  const navItems = getNavItems()

  // Menu toggle handlers
  const menuStates: Record<string, boolean> = {
    visitors: visitorsMenuOpen,
    management: managementMenuOpen,
    myvipass: myVipassMenuOpen,
    preferential: preferentialMenuOpen,
  }

  const menuTogglers: Record<string, () => void> = {
    visitors: () => setVisitorsMenuOpen(!visitorsMenuOpen),
    management: () => setManagementMenuOpen(!managementMenuOpen),
    myvipass: () => setMyVipassMenuOpen(!myVipassMenuOpen),
    preferential: () => setPreferentialMenuOpen(!preferentialMenuOpen),
  }

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Domain/Organization Header */}
      {activeDomain && !isSuperAdmin ? (
        <Box
          sx={{
            p: sidebarCollapsed ? 1.5 : 2.5,
            cursor: 'pointer',
            '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.02)' },
            transition: 'all 0.2s ease',
            display: 'flex',
            justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
          }}
          onClick={handleDomainMenuOpen}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: sidebarCollapsed ? 0 : 1.5,
              width: '100%',
            }}
          >
            {/* Domain Logo */}
            <Avatar
              src={logoUrl || undefined}
              sx={{
                width: sidebarCollapsed ? 40 : 44,
                height: sidebarCollapsed ? 40 : 44,
                bgcolor: logoUrl ? 'transparent' : 'primary.main',
                fontSize: sidebarCollapsed ? '1rem' : '1.25rem',
                fontWeight: 600,
                transition: 'all 0.2s ease',
                flexShrink: 0,
                border: logoUrl ? '2px solid' : 'none',
                borderColor: 'divider',
              }}
            >
              {activeDomain.domainName?.charAt(0) || 'D'}
            </Avatar>

            {/* Domain Info - Hidden when collapsed */}
            {!sidebarCollapsed && (
              <Box sx={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
                <Typography variant="body2" fontWeight={600} noWrap>
                  {activeDomain.domainName}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap>
                  {formatRolesString(
                    activeDomain.roles || '',
                    activeDomain.domainType,
                  )}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  noWrap
                >
                  {user?.email}
                </Typography>
              </Box>
            )}

            {/* Switch Domain Icon - Hidden when collapsed */}
            {!sidebarCollapsed && (
              <SwapHoriz
                sx={{
                  color: 'text.secondary',
                  fontSize: 22,
                  flexShrink: 0,
                  ml: 'auto',
                  transition: 'color 0.2s ease',
                  '&:hover': {
                    color: 'primary.main',
                  },
                }}
              />
            )}
          </Box>
        </Box>
      ) : (
        /* Super Admin Header */
        <Box
          sx={{
            p: sidebarCollapsed ? 2 : 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
            gap: 2,
            transition: 'all 0.2s ease',
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 700,
              fontSize: '1.25rem',
              flexShrink: 0,
            }}
          >
            V
          </Box>
          {!sidebarCollapsed && (
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              ViPass
            </Typography>
          )}
        </Box>
      )}

      {/* Collapse Toggle */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: sidebarCollapsed ? 'center' : 'flex-end',
          px: sidebarCollapsed ? 0 : 2,
          py: 1,
        }}
      >
        <IconButton
          size="small"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          sx={{
            color: 'text.secondary',
            '&:hover': {
              bgcolor: 'rgba(102, 126, 234, 0.08)',
              color: 'primary.main',
            },
          }}
        >
          {sidebarCollapsed ? (
            <KeyboardDoubleArrowRight fontSize="small" />
          ) : (
            <KeyboardDoubleArrowLeft fontSize="small" />
          )}
        </IconButton>
      </Box>

      <Divider sx={{ mx: sidebarCollapsed ? 1 : 2 }} />

      {/* Navigation */}
      <List sx={{ px: sidebarCollapsed ? 1 : 2, flex: 1 }}>
        {navItems.map((item) => {
          const isActive = item.path ? location.pathname === item.path : false
          const hasActiveChild = item.children?.some(
            (child) => location.pathname === child.path,
          )

          // Collapsible menu item
          if (item.collapsible && item.children && item.menuKey) {
            const isMenuOpen = menuStates[item.menuKey] ?? true
            const toggleMenu = menuTogglers[item.menuKey]
            const isDisabled = item.disabled === true

            // When collapsed, show only the parent icon as a link to first child
            if (sidebarCollapsed) {
              return (
                <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    component={isDisabled ? 'div' : Link}
                    to={isDisabled ? undefined : item.children[0]?.path || '/'}
                    onClick={
                      isDisabled
                        ? undefined
                        : () => isMobile && setMobileOpen(false)
                    }
                    disabled={isDisabled}
                    sx={{
                      borderRadius: 2,
                      py: 1.5,
                      justifyContent: 'center',
                      backgroundColor: hasActiveChild
                        ? 'rgba(102, 126, 234, 0.08)'
                        : 'transparent',
                      color: isDisabled
                        ? 'text.disabled'
                        : hasActiveChild
                          ? 'primary.main'
                          : 'text.primary',
                      cursor: isDisabled ? 'not-allowed' : 'pointer',
                      opacity: isDisabled ? 0.5 : 1,
                      '&:hover': {
                        backgroundColor: isDisabled
                          ? 'transparent'
                          : hasActiveChild
                            ? 'rgba(102, 126, 234, 0.12)'
                            : 'rgba(0, 0, 0, 0.04)',
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        color: isDisabled
                          ? 'text.disabled'
                          : hasActiveChild
                            ? 'primary.main'
                            : 'text.secondary',
                        minWidth: 'auto',
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                  </ListItemButton>
                </ListItem>
              )
            }

            return (
              <React.Fragment key={item.text}>
                <ListItem disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    onClick={isDisabled ? undefined : toggleMenu}
                    disabled={isDisabled}
                    sx={{
                      borderRadius: 2,
                      py: 1.5,
                      backgroundColor: hasActiveChild
                        ? 'rgba(102, 126, 234, 0.08)'
                        : 'transparent',
                      color: isDisabled
                        ? 'text.disabled'
                        : hasActiveChild
                          ? 'primary.main'
                          : 'text.primary',
                      cursor: isDisabled ? 'not-allowed' : 'pointer',
                      opacity: isDisabled ? 0.5 : 1,
                      '&:hover': {
                        backgroundColor: isDisabled
                          ? 'transparent'
                          : hasActiveChild
                            ? 'rgba(102, 126, 234, 0.12)'
                            : 'rgba(0, 0, 0, 0.04)',
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        color: isDisabled
                          ? 'text.disabled'
                          : hasActiveChild
                            ? 'primary.main'
                            : 'text.secondary',
                        minWidth: 40,
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.text}
                      primaryTypographyProps={{
                        fontSize: '0.875rem',
                        fontWeight: hasActiveChild ? 600 : 500,
                        color: isDisabled ? 'text.disabled' : undefined,
                      }}
                    />
                    {!isDisabled &&
                      (isMenuOpen ? (
                        <ExpandLess sx={{ color: 'text.secondary' }} />
                      ) : (
                        <ExpandMore sx={{ color: 'text.secondary' }} />
                      ))}
                  </ListItemButton>
                </ListItem>
                {!isDisabled && (
                  <Collapse in={isMenuOpen} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                      {item.children.map((child) => {
                        const isChildActive = location.pathname === child.path
                        return (
                          <ListItem
                            key={child.text}
                            disablePadding
                            sx={{ mb: 0.5 }}
                          >
                            <ListItemButton
                              component={Link}
                              to={child.path || '/'}
                              onClick={() => isMobile && setMobileOpen(false)}
                              sx={{
                                borderRadius: 2,
                                py: 1.25,
                                pl: 4,
                                backgroundColor: isChildActive
                                  ? 'rgba(102, 126, 234, 0.08)'
                                  : 'transparent',
                                color: isChildActive
                                  ? 'primary.main'
                                  : 'text.primary',
                                '&:hover': {
                                  backgroundColor: isChildActive
                                    ? 'rgba(102, 126, 234, 0.12)'
                                    : 'rgba(0, 0, 0, 0.04)',
                                },
                              }}
                            >
                              <ListItemIcon
                                sx={{
                                  color: isChildActive
                                    ? 'primary.main'
                                    : 'text.secondary',
                                  minWidth: 36,
                                  '& svg': { fontSize: '1.1rem' },
                                }}
                              >
                                {child.icon}
                              </ListItemIcon>
                              <ListItemText
                                primary={child.text}
                                primaryTypographyProps={{
                                  fontSize: '0.8125rem',
                                  fontWeight: isChildActive ? 600 : 500,
                                }}
                              />
                            </ListItemButton>
                          </ListItem>
                        )
                      })}
                    </List>
                  </Collapse>
                )}
              </React.Fragment>
            )
          }

          // Regular menu item
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={Link}
                to={item.path || '/'}
                onClick={() => isMobile && setMobileOpen(false)}
                sx={{
                  borderRadius: 2,
                  py: 1.5,
                  justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                  backgroundColor: isActive
                    ? 'rgba(102, 126, 234, 0.08)'
                    : 'transparent',
                  color: isActive ? 'primary.main' : 'text.primary',
                  '&:hover': {
                    backgroundColor: isActive
                      ? 'rgba(102, 126, 234, 0.12)'
                      : 'rgba(0, 0, 0, 0.04)',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: isActive ? 'primary.main' : 'text.secondary',
                    minWidth: sidebarCollapsed ? 'auto' : 40,
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                {!sidebarCollapsed && (
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontSize: '0.875rem',
                      fontWeight: isActive ? 600 : 500,
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          )
        })}
      </List>

      <Divider sx={{ mx: sidebarCollapsed ? 1 : 2 }} />

      {/* User Profile Section - Only for Super Admin */}
      {isSuperAdmin && !sidebarCollapsed && (
        <Box
          sx={{
            p: 2,
            cursor: 'pointer',
            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
          }}
          onClick={handleMenuOpen}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: 'primary.main',
                fontSize: '0.875rem',
              }}
            >
              {user?.fullName?.charAt(0) || 'U'}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" fontWeight={600} noWrap>
                {user?.fullName || 'User'}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {user?.email}
              </Typography>
            </Box>
          </Box>
        </Box>
      )}

      {/* Bottom Collapse Toggle */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: sidebarCollapsed ? 'center' : 'flex-end',
          px: sidebarCollapsed ? 0 : 2,
          py: 1,
          mt: 'auto',
        }}
      >
        <IconButton
          size="small"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          sx={{
            color: 'text.secondary',
            '&:hover': {
              bgcolor: 'rgba(102, 126, 234, 0.08)',
              color: 'primary.main',
            },
          }}
        >
          {sidebarCollapsed ? (
            <KeyboardDoubleArrowRight fontSize="small" />
          ) : (
            <KeyboardDoubleArrowLeft fontSize="small" />
          )}
        </IconButton>
      </Box>

      {/* Powered by Footer */}
      <Box
        sx={{
          p: sidebarCollapsed ? 1 : 2,
          display: 'flex',
          flexDirection: sidebarCollapsed ? 'row' : 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: sidebarCollapsed ? 1 : 0.5,
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        {/* Powered by text - above logo when expanded */}
        {!sidebarCollapsed && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontSize: '0.75rem', fontWeight: 500 }}
          >
            Powered by
          </Typography>
        )}

        {/* Logo + Help icon row */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1.5,
          }}
        >
          {/* Logo */}
          <Box
            component="img"
            src="/myvipass_logo.png"
            alt="MyVipass"
            sx={{
              height: sidebarCollapsed ? 24 : 48,
              width: 'auto',
              opacity: sidebarCollapsed ? 0.7 : 1,
              transition: 'all 0.2s ease',
            }}
          />

          {/* Help icon - vertically centered with logo */}
          <IconButton
            size="small"
            onClick={(e) => setHelpMenuAnchor(e.currentTarget)}
            sx={{
              color: 'text.secondary',
              bgcolor: 'rgba(0, 0, 0, 0.04)',
              '&:hover': {
                bgcolor: 'rgba(0, 0, 0, 0.08)',
              },
              p: sidebarCollapsed ? 0.5 : 0.75,
            }}
          >
            <HelpOutline sx={{ fontSize: sidebarCollapsed ? 16 : 20 }} />
          </IconButton>
        </Box>

        {/* Help Dropup Menu */}
        <Menu
          anchorEl={helpMenuAnchor}
          open={Boolean(helpMenuAnchor)}
          onClose={() => setHelpMenuAnchor(null)}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          PaperProps={{
            sx: {
              mb: 1,
              minWidth: 180,
              borderRadius: 2,
              boxShadow: 3,
            },
          }}
        >
          <MenuItem
            onClick={() => {
              window.open('https://myvipass.com/feedback', '_blank')
              setHelpMenuAnchor(null)
            }}
            sx={{ py: 1.5 }}
          >
            <ListItemIcon>
              <Feedback fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Give feedback" />
          </MenuItem>
          <MenuItem
            onClick={() => {
              window.open('https://myvipass.com/referrals', '_blank')
              setHelpMenuAnchor(null)
            }}
            sx={{ py: 1.5 }}
          >
            <ListItemIcon>
              <Share fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Join referrals" />
          </MenuItem>
          <MenuItem
            onClick={() => {
              window.open('https://myvipass.com', '_blank')
              setHelpMenuAnchor(null)
            }}
            sx={{ py: 1.5 }}
          >
            <ListItemIcon>
              <Language fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="myvipass.com" />
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  )

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        bgcolor: 'background.default',
      }}
    >
      {/* App Bar for Mobile */}
      <AppBar
        position="fixed"
        sx={{
          display: { xs: 'block', md: 'none' },
          bgcolor: 'background.paper',
          color: 'text.primary',
          boxShadow: 1,
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" fontWeight={700}>
            ViPass
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Sidebar Drawer */}
      <Drawer
        variant={isMobile ? 'temporary' : 'permanent'}
        open={isMobile ? mobileOpen : true}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          width: isMobile
            ? DRAWER_WIDTH
            : sidebarCollapsed
              ? DRAWER_WIDTH_COLLAPSED
              : DRAWER_WIDTH,
          flexShrink: 0,
          transition: 'width 0.2s ease',
          '& .MuiDrawer-paper': {
            width: isMobile
              ? DRAWER_WIDTH
              : sidebarCollapsed
                ? DRAWER_WIDTH_COLLAPSED
                : DRAWER_WIDTH,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            transition: 'width 0.2s ease',
            overflowX: 'hidden',
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: {
            xs: '100%',
            md: `calc(100% - ${sidebarCollapsed ? DRAWER_WIDTH_COLLAPSED : DRAWER_WIDTH}px)`,
          },
          minHeight: '100vh',
          bgcolor: 'background.default',
          pt: { xs: 8, md: 0 },
          transition: 'width 0.2s ease',
        }}
      >
        <Box
          sx={{ p: { xs: 2, sm: 3, md: 4 }, maxWidth: '1400px', mx: 'auto' }}
        >
          {children}
        </Box>
      </Box>

      {/* Domain Switcher Menu */}
      <Menu
        anchorEl={domainMenuAnchor}
        open={Boolean(domainMenuAnchor)}
        onClose={handleDomainMenuClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        PaperProps={{
          sx: {
            mt: 1,
            width: 320,
            maxHeight: 480,
            borderRadius: 2,
            boxShadow: 4,
          },
        }}
      >
        {/* User Email Header */}
        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="caption" color="text.secondary">
            Signed in as
          </Typography>
          <Typography variant="body2" fontWeight={600} noWrap>
            {user?.email}
          </Typography>
        </Box>

        {/* Active Domain */}
        {activeDomain && (
          <>
            <Box sx={{ px: 2, pt: 2, pb: 1 }}>
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={600}
                sx={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}
              >
                Active Domain
              </Typography>
            </Box>
            <MenuItem
              selected
              sx={{
                py: 1.5,
                px: 2,
                bgcolor: 'rgba(102, 126, 234, 0.08) !important',
                '&:hover': {
                  bgcolor: 'rgba(102, 126, 234, 0.12) !important',
                },
              }}
            >
              <ListItemAvatar>
                <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main' }}>
                  {activeDomain.domainName?.charAt(0) || 'D'}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Typography variant="body2" fontWeight={600} noWrap>
                    {activeDomain.domainName}
                  </Typography>
                }
                secondary={
                  <Typography variant="caption" color="text.secondary" noWrap>
                    {formatRolesString(
                      activeDomain.roles || '',
                      activeDomain.domainType,
                    )}
                  </Typography>
                }
              />
              <Check sx={{ color: 'primary.main', ml: 1 }} />
            </MenuItem>
          </>
        )}

        {/* Other Domains */}
        {availableDomains && availableDomains.length > 1 && (
          <>
            <Divider sx={{ my: 1 }} />
            <Box sx={{ px: 2, pt: 1, pb: 0.5 }}>
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={600}
                sx={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}
              >
                Other Domains
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
                sx={{ mt: 0.5, lineHeight: 1.4 }}
              >
                Your account is linked to other premises. Click on any to switch
              </Typography>
            </Box>
            <Box sx={{ maxHeight: 240, overflowY: 'auto' }}>
              {availableDomains
                .filter((domain) => domain.domainId !== activeDomain?.domainId)
                .map((domain) => (
                  <MenuItem
                    key={domain.domainId}
                    onClick={() => handleDomainSwitch(domain.domainId)}
                    sx={{ py: 1.5, px: 2 }}
                  >
                    <ListItemAvatar>
                      <Avatar
                        sx={{
                          width: 36,
                          height: 36,
                          bgcolor: 'secondary.main',
                        }}
                      >
                        {domain.domainName?.charAt(0) || 'D'}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Typography variant="body2" fontWeight={500} noWrap>
                          {domain.domainName || 'Domain'}
                        </Typography>
                      }
                      secondary={
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          noWrap
                        >
                          {formatRolesString(
                            domain.roles || '',
                            domain.domainType,
                          )}
                        </Typography>
                      }
                    />
                  </MenuItem>
                ))}
            </Box>
          </>
        )}

        {/* Sign Out */}
        <Divider sx={{ my: 1 }} />
        <MenuItem
          onClick={handleLogout}
          sx={{ py: 1.5, px: 2, color: 'error.main' }}
        >
          <ListItemIcon>
            <Logout fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText primary="Sign out" />
        </MenuItem>
      </Menu>

      {/* User Menu (for Super Admin) */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        PaperProps={{
          sx: {
            mt: -1,
            minWidth: 220,
            borderRadius: 2,
            boxShadow: 3,
          },
        }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="body2" fontWeight={600}>
            {user?.fullName}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {user?.email}
          </Typography>
          {activeDomain?.roles && (
            <Box sx={{ mt: 1 }}>
              <Chip
                label={formatRolesString(
                  activeDomain.roles,
                  activeDomain.domainType,
                )}
                size="small"
                sx={{ fontSize: '0.7rem', height: 22 }}
              />
            </Box>
          )}
        </Box>
        <MenuItem onClick={handleOpenProfile} sx={{ py: 1.5 }}>
          <ListItemIcon>
            <Edit fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Edit Profile" />
        </MenuItem>
        <MenuItem onClick={handleOpenPasswordDialog} sx={{ py: 1.5 }}>
          <ListItemIcon>
            <Lock fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Change Password" />
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout} sx={{ py: 1.5, color: 'error.main' }}>
          <ListItemIcon>
            <Logout fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText primary="Logout" />
        </MenuItem>
      </Menu>

      {/* Profile Dialog */}
      <Dialog
        open={profileDialogOpen}
        onClose={() => setProfileDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label="Full Name"
              name="fullName"
              value={profileFormData.fullName}
              onChange={handleProfileChange}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Phone"
              name="phone"
              value={profileFormData.phone}
              onChange={handleProfileChange}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 0 }}>
          <Button onClick={() => setProfileDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleProfileSubmit}
            disabled={profileLoading}
          >
            {profileLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Password Dialog */}
      <Dialog
        open={passwordDialogOpen}
        onClose={() => setPasswordDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Change Password</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              type="password"
              label="Current Password"
              name="currentPassword"
              value={passwordFormData.currentPassword}
              onChange={handlePasswordChange}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              type="password"
              label="New Password"
              name="newPassword"
              value={passwordFormData.newPassword}
              onChange={handlePasswordChange}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              type="password"
              label="Confirm New Password"
              name="confirmPassword"
              value={passwordFormData.confirmPassword}
              onChange={handlePasswordChange}
              error={!!passwordError}
              helperText={passwordError}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 0 }}>
          <Button onClick={() => setPasswordDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handlePasswordSubmit}
            disabled={passwordLoading}
          >
            {passwordLoading ? 'Changing...' : 'Change Password'}
          </Button>
        </DialogActions>
      </Dialog>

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
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default ModernLayout
