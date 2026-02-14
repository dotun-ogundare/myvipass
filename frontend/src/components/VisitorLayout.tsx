import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  Box,
  Drawer,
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
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  Menu as MenuIcon,
  Logout,
  Home,
  Settings,
  KeyboardArrowDown,
  Close,
  Share,
  Handshake,
} from '@mui/icons-material'

const DRAWER_WIDTH = 260

interface VisitorLayoutProps {
  children: React.ReactNode
}

export const VisitorLayout: React.FC<VisitorLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null)

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const handleUserMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setUserMenuAnchor(event.currentTarget)
  }

  const handleUserMenuClose = () => {
    setUserMenuAnchor(null)
  }

  const handleLogout = async () => {
    handleUserMenuClose()
    await logout()
    navigate('/login')
  }

  const mainNavItems = [{ text: 'Home', icon: <Home />, path: '/my-access' }]

  const myVipassItems = [
    { text: 'Referral Program', icon: <Share />, path: '/referral-program' },
    {
      text: 'Affiliate Program',
      icon: <Handshake />,
      path: '/upcoming_affiliate',
    },
  ]

  const settingsItems = [
    { text: 'Settings', icon: <Settings />, path: '/visitor-settings' },
  ]

  const isActive = (path: string) => location.pathname === path

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)',
      }}
    >
      {/* User Header */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          '&:hover': {
            backgroundColor: 'rgba(255,255,255,0.05)',
          },
        }}
        onClick={handleUserMenuOpen}
      >
        <Avatar
          sx={{
            width: 44,
            height: 44,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            fontSize: '1.1rem',
            fontWeight: 600,
            boxShadow: '0 4px 14px rgba(102, 126, 234, 0.4)',
          }}
        >
          {user?.fullName?.charAt(0) || user?.firstName?.charAt(0) || 'U'}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            sx={{
              color: '#fff',
              fontWeight: 600,
              fontSize: '0.95rem',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              fontFamily: '"Inter", sans-serif',
            }}
          >
            {user?.fullName || `${user?.firstName} ${user?.lastName}` || 'User'}
          </Typography>
          <Typography
            sx={{
              color: 'rgba(255,255,255,0.5)',
              fontSize: '0.75rem',
              fontFamily: '"Inter", sans-serif',
            }}
          >
            Personal Account
          </Typography>
        </Box>
        <KeyboardArrowDown
          sx={{
            color: 'rgba(255,255,255,0.5)',
            fontSize: 20,
            transition: 'transform 0.2s ease',
            transform: userMenuAnchor ? 'rotate(180deg)' : 'none',
          }}
        />
      </Box>

      {/* User Dropdown Menu */}
      <Menu
        anchorEl={userMenuAnchor}
        open={Boolean(userMenuAnchor)}
        onClose={handleUserMenuClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        PaperProps={{
          sx: {
            mt: 1,
            minWidth: 200,
            borderRadius: '12px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
            border: '1px solid rgba(0,0,0,0.08)',
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography
            sx={{ fontWeight: 600, fontSize: '0.9rem', color: '#1f2937' }}
          >
            {user?.fullName || `${user?.firstName} ${user?.lastName}`}
          </Typography>
          <Typography sx={{ fontSize: '0.8rem', color: '#6b7280' }}>
            {user?.email}
          </Typography>
        </Box>
        <Divider />
        <MenuItem
          onClick={handleLogout}
          sx={{
            py: 1.5,
            color: '#dc2626',
            '&:hover': {
              backgroundColor: '#fef2f2',
            },
          }}
        >
          <ListItemIcon>
            <Logout sx={{ color: '#dc2626', fontSize: 20 }} />
          </ListItemIcon>
          <ListItemText
            primary="Sign Out"
            primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: 500 }}
          />
        </MenuItem>
      </Menu>

      {/* Navigation */}
      <Box sx={{ flex: 1, py: 2 }}>
        <List sx={{ px: 1.5 }}>
          {mainNavItems.map((item) => (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={Link}
                to={item.path}
                sx={{
                  borderRadius: '10px',
                  py: 1.5,
                  px: 2,
                  transition: 'all 0.2s ease',
                  backgroundColor: isActive(item.path)
                    ? 'rgba(102, 126, 234, 0.2)'
                    : 'transparent',
                  '&:hover': {
                    backgroundColor: isActive(item.path)
                      ? 'rgba(102, 126, 234, 0.25)'
                      : 'rgba(255,255,255,0.06)',
                  },
                }}
                onClick={() => isMobile && setMobileOpen(false)}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 40,
                    color: isActive(item.path)
                      ? '#667eea'
                      : 'rgba(255,255,255,0.6)',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: '0.9rem',
                    fontWeight: isActive(item.path) ? 600 : 500,
                    color: isActive(item.path)
                      ? '#fff'
                      : 'rgba(255,255,255,0.8)',
                    fontFamily: '"Inter", sans-serif',
                  }}
                />
                {isActive(item.path) && (
                  <Box
                    sx={{
                      width: 4,
                      height: 20,
                      borderRadius: '4px',
                      background:
                        'linear-gradient(180deg, #667eea 0%, #764ba2 100%)',
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          ))}

          {/* My Vipass Section */}
          <Typography
            sx={{
              px: 2,
              pt: 2.5,
              pb: 1,
              fontSize: '0.7rem',
              fontWeight: 700,
              color: 'rgba(255,255,255,0.4)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              fontFamily: '"Inter", sans-serif',
            }}
          >
            My Vipass
          </Typography>
          {myVipassItems.map((item) => (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={Link}
                to={item.path}
                sx={{
                  borderRadius: '10px',
                  py: 1.5,
                  px: 2,
                  transition: 'all 0.2s ease',
                  backgroundColor: isActive(item.path)
                    ? 'rgba(102, 126, 234, 0.2)'
                    : 'transparent',
                  '&:hover': {
                    backgroundColor: isActive(item.path)
                      ? 'rgba(102, 126, 234, 0.25)'
                      : 'rgba(255,255,255,0.06)',
                  },
                }}
                onClick={() => isMobile && setMobileOpen(false)}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 40,
                    color: isActive(item.path)
                      ? '#667eea'
                      : 'rgba(255,255,255,0.6)',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: '0.9rem',
                    fontWeight: isActive(item.path) ? 600 : 500,
                    color: isActive(item.path)
                      ? '#fff'
                      : 'rgba(255,255,255,0.8)',
                    fontFamily: '"Inter", sans-serif',
                  }}
                />
                {isActive(item.path) && (
                  <Box
                    sx={{
                      width: 4,
                      height: 20,
                      borderRadius: '4px',
                      background:
                        'linear-gradient(180deg, #667eea 0%, #764ba2 100%)',
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          ))}

          {/* Settings Section */}
          {settingsItems.map((item) => (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5, mt: 1 }}>
              <ListItemButton
                component={Link}
                to={item.path}
                sx={{
                  borderRadius: '10px',
                  py: 1.5,
                  px: 2,
                  transition: 'all 0.2s ease',
                  backgroundColor: isActive(item.path)
                    ? 'rgba(102, 126, 234, 0.2)'
                    : 'transparent',
                  '&:hover': {
                    backgroundColor: isActive(item.path)
                      ? 'rgba(102, 126, 234, 0.25)'
                      : 'rgba(255,255,255,0.06)',
                  },
                }}
                onClick={() => isMobile && setMobileOpen(false)}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 40,
                    color: isActive(item.path)
                      ? '#667eea'
                      : 'rgba(255,255,255,0.6)',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: '0.9rem',
                    fontWeight: isActive(item.path) ? 600 : 500,
                    color: isActive(item.path)
                      ? '#fff'
                      : 'rgba(255,255,255,0.8)',
                    fontFamily: '"Inter", sans-serif',
                  }}
                />
                {isActive(item.path) && (
                  <Box
                    sx={{
                      width: 4,
                      height: 20,
                      borderRadius: '4px',
                      background:
                        'linear-gradient(180deg, #667eea 0%, #764ba2 100%)',
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>

      {/* Powered by Footer */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0.5,
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <Typography
          variant="body2"
          sx={{
            fontSize: '0.75rem',
            fontWeight: 500,
            color: 'rgba(255,255,255,0.5)',
            fontFamily: '"Inter", sans-serif',
          }}
        >
          Powered by
        </Typography>
        <Box
          component="img"
          src="/myvipass_logo.png"
          alt="MyVipass"
          sx={{
            height: 48,
            width: 'auto',
            filter: 'brightness(0) invert(1)',
            opacity: 0.9,
          }}
        />
      </Box>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', background: '#f8f9fa' }}>
      {/* Mobile Menu Button */}
      {isMobile && (
        <IconButton
          onClick={handleDrawerToggle}
          sx={{
            position: 'fixed',
            top: 16,
            left: 16,
            zIndex: theme.zIndex.drawer + 2,
            backgroundColor: '#1a1a2e',
            color: '#fff',
            boxShadow: '0 4px 14px rgba(0,0,0,0.2)',
            '&:hover': {
              backgroundColor: '#16213e',
            },
          }}
        >
          {mobileOpen ? <Close /> : <MenuIcon />}
        </IconButton>
      )}

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: DRAWER_WIDTH,
            border: 'none',
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            border: 'none',
            boxShadow: '2px 0 20px rgba(0,0,0,0.08)',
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
          minHeight: '100vh',
          backgroundColor: '#f8f9fa',
          ml: { md: 0 },
        }}
      >
        {children}
      </Box>
    </Box>
  )
}

export default VisitorLayout
