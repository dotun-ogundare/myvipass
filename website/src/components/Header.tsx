import { useState, useEffect, useCallback } from 'react'
import {
  AppBar,
  Toolbar,
  Box,
  Button,
  Container,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Collapse,
  Typography,
  Divider,
  useScrollTrigger,
  useMediaQuery,
  useTheme,
  Paper,
  Popper,
  ClickAwayListener,
  Fade,
  Dialog,
  DialogContent,
  Link,
} from '@mui/material'
import {
  Menu as MenuIcon,
  Close as CloseIcon,
  KeyboardArrowDown,
  KeyboardArrowUp,
  SupportAgent,
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'

const solutionsMenu = {
  queueManagement: {
    title: 'Queue Management System',
    description: 'Streamline visitor flow and reduce wait times',
    link: '/service#queue',
  },
  accessControl: {
    title: 'Access Control',
    items: [
      { title: 'Event Guest & Access Management', link: '/service#event' },
      {
        title: 'Residential Area Visitation Management',
        link: '/service#residential',
      },
      {
        title: 'Institutional Visitation Management',
        link: '/service#institutional',
      },
      {
        title: 'Access Management for Critical Infrastructure',
        link: '/service#critical',
      },
    ],
  },
}

const resourcesMenu = [{ title: 'Help & Support', link: '#help' }]

const companyMenu = [
  { title: 'About', link: '/about' },
  { title: 'Contact Us', link: '/contact' },
]

export default function Header() {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'))
  const [mobileOpen, setMobileOpen] = useState(false)
  const [solutionsOpen, setSolutionsOpen] = useState(false)
  const [resourcesOpen, setResourcesOpen] = useState(false)
  const [companyOpen, setCompanyOpen] = useState(false)
  const [supportModalOpen, setSupportModalOpen] = useState(false)
  const navigate = useNavigate()

  const handleInternalLink = useCallback(
    (e: React.MouseEvent, href: string) => {
      if (href.startsWith('/')) {
        e.preventDefault()
        navigate(href)
        if (href.includes('#')) {
          const hash = href.split('#')[1]
          setTimeout(() => {
            const el = document.getElementById(hash)
            if (el) {
              el.scrollIntoView({ behavior: 'smooth' })
            }
          }, 300)
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
        // Close any open menus
        setSolutionsAnchor(null)
        setResourcesAnchor(null)
        setMobileOpen(false)
      }
    },
    [navigate],
  )

  // Desktop menu anchors
  const [solutionsAnchor, setSolutionsAnchor] = useState<null | HTMLElement>(
    null,
  )
  const [resourcesAnchor, setResourcesAnchor] = useState<null | HTMLElement>(
    null,
  )

  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 50,
  })

  useEffect(() => {
    if (!isMobile) {
      setMobileOpen(false)
    }
  }, [isMobile])

  const handleMobileToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const handleSolutionsEnter = (event: React.MouseEvent<HTMLElement>) => {
    setSolutionsAnchor(event.currentTarget)
  }

  const handleSolutionsLeave = () => {
    setSolutionsAnchor(null)
  }

  const handleResourcesEnter = (event: React.MouseEvent<HTMLElement>) => {
    setResourcesAnchor(event.currentTarget)
  }

  const handleResourcesLeave = () => {
    setResourcesAnchor(null)
  }

  const Logo = () => (
    <Box
      component="a"
      href="/"
      onClick={(e: React.MouseEvent) => handleInternalLink(e, '/')}
      sx={{
        display: 'flex',
        alignItems: 'center',
        textDecoration: 'none',
      }}
    >
      <Box
        component="img"
        src="/myvipass_logo.png"
        alt="myVipass"
        sx={{
          height: 64,
          width: 'auto',
        }}
      />
    </Box>
  )

  // Desktop Mega Menu
  const SolutionsMegaMenu = () => (
    <Popper
      open={Boolean(solutionsAnchor)}
      anchorEl={solutionsAnchor}
      placement="bottom-start"
      transition
      sx={{ zIndex: 1300 }}
    >
      {({ TransitionProps }) => (
        <Fade {...TransitionProps} timeout={200}>
          <Paper
            onMouseEnter={() => setSolutionsAnchor(solutionsAnchor)}
            onMouseLeave={handleSolutionsLeave}
            sx={{
              mt: 1.5,
              p: 3,
              minWidth: 560,
              borderRadius: 3,
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: '1px solid',
              borderColor: 'grey.100',
            }}
          >
            <Box sx={{ display: 'flex', gap: 4 }}>
              {/* Left Column - Queue Management */}
              <Box sx={{ flex: 1 }}>
                <Typography
                  variant="subtitle2"
                  sx={{
                    color: 'text.secondary',
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                    fontSize: '0.75rem',
                    mb: 2,
                  }}
                >
                  Queue Management
                </Typography>
                <Box
                  component="a"
                  href={solutionsMenu.queueManagement.link}
                  onClick={(e: React.MouseEvent) =>
                    handleInternalLink(e, solutionsMenu.queueManagement.link)
                  }
                  sx={{
                    display: 'block',
                    p: 2,
                    borderRadius: 2,
                    textDecoration: 'none',
                    transition: 'background 0.2s',
                    '&:hover': {
                      bgcolor: 'grey.50',
                    },
                  }}
                >
                  <Typography
                    variant="body1"
                    sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}
                  >
                    {solutionsMenu.queueManagement.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {solutionsMenu.queueManagement.description}
                  </Typography>
                </Box>
              </Box>

              <Divider orientation="vertical" flexItem />

              {/* Right Column - Access Control */}
              <Box sx={{ flex: 1 }}>
                <Typography
                  variant="subtitle2"
                  sx={{
                    color: 'text.secondary',
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                    fontSize: '0.75rem',
                    mb: 2,
                  }}
                >
                  Access Control
                </Typography>
                {solutionsMenu.accessControl.items.map((item) => (
                  <Box
                    key={item.title}
                    component="a"
                    href={item.link}
                    onClick={(e: React.MouseEvent) =>
                      handleInternalLink(e, item.link)
                    }
                    sx={{
                      display: 'block',
                      py: 1.5,
                      px: 2,
                      borderRadius: 2,
                      textDecoration: 'none',
                      transition: 'background 0.2s',
                      '&:hover': {
                        bgcolor: 'grey.50',
                      },
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 500, color: 'text.primary' }}
                    >
                      {item.title}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          </Paper>
        </Fade>
      )}
    </Popper>
  )

  // Resources Dropdown
  const ResourcesDropdown = () => (
    <Popper
      open={Boolean(resourcesAnchor)}
      anchorEl={resourcesAnchor}
      placement="bottom-start"
      transition
      sx={{ zIndex: 1300 }}
    >
      {({ TransitionProps }) => (
        <Fade {...TransitionProps} timeout={200}>
          <Paper
            onMouseEnter={() => setResourcesAnchor(resourcesAnchor)}
            onMouseLeave={handleResourcesLeave}
            sx={{
              mt: 1.5,
              p: 1,
              minWidth: 200,
              borderRadius: 2,
              boxShadow: '0 10px 40px -10px rgba(0, 0, 0, 0.2)',
              border: '1px solid',
              borderColor: 'grey.100',
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                color: 'text.secondary',
                textTransform: 'uppercase',
                letterSpacing: 1,
                fontSize: '0.7rem',
                px: 2,
                pt: 1,
                pb: 0.5,
              }}
            >
              Resources
            </Typography>
            {resourcesMenu.map((item) => (
              <Box
                key={item.title}
                component="button"
                onClick={() => {
                  setSupportModalOpen(true)
                  setResourcesAnchor(null)
                }}
                sx={{
                  display: 'block',
                  py: 1,
                  px: 2,
                  borderRadius: 1.5,
                  textDecoration: 'none',
                  transition: 'background 0.2s',
                  background: 'none',
                  border: 'none',
                  width: '100%',
                  textAlign: 'left',
                  cursor: 'pointer',
                  '&:hover': {
                    bgcolor: 'grey.50',
                  },
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 500, color: 'text.primary' }}
                >
                  {item.title}
                </Typography>
              </Box>
            ))}

            <Divider sx={{ my: 1 }} />

            <Typography
              variant="subtitle2"
              sx={{
                color: 'text.secondary',
                textTransform: 'uppercase',
                letterSpacing: 1,
                fontSize: '0.7rem',
                px: 2,
                pt: 0.5,
                pb: 0.5,
              }}
            >
              Company
            </Typography>
            {companyMenu.map((item) => (
              <Box
                key={item.title}
                component="a"
                href={item.link}
                onClick={(e: React.MouseEvent) =>
                  handleInternalLink(e, item.link)
                }
                sx={{
                  display: 'block',
                  py: 1,
                  px: 2,
                  borderRadius: 1.5,
                  textDecoration: 'none',
                  transition: 'background 0.2s',
                  '&:hover': {
                    bgcolor: 'grey.50',
                  },
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 500, color: 'text.primary' }}
                >
                  {item.title}
                </Typography>
              </Box>
            ))}
          </Paper>
        </Fade>
      )}
    </Popper>
  )

  // Mobile Drawer
  const MobileDrawer = () => (
    <Drawer
      anchor="right"
      open={mobileOpen}
      onClose={handleMobileToggle}
      PaperProps={{
        sx: {
          width: '100%',
          maxWidth: 400,
          p: 2,
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Logo />
        <IconButton onClick={handleMobileToggle}>
          <CloseIcon />
        </IconButton>
      </Box>

      <List sx={{ flex: 1 }}>
        {/* Solutions */}
        <ListItem
          onClick={() => setSolutionsOpen(!solutionsOpen)}
          sx={{ borderRadius: 2, cursor: 'pointer' }}
        >
          <ListItemText
            primary="Solutions"
            primaryTypographyProps={{ fontWeight: 600 }}
          />
          {solutionsOpen ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
        </ListItem>
        <Collapse in={solutionsOpen}>
          <List sx={{ pl: 2 }}>
            <ListItem sx={{ py: 0.5 }}>
              <ListItemText
                primary="Queue Management System"
                primaryTypographyProps={{
                  variant: 'body2',
                  color: 'text.secondary',
                }}
              />
            </ListItem>
            <Divider sx={{ my: 1 }} />
            <Typography
              variant="caption"
              sx={{
                pl: 2,
                color: 'text.secondary',
                textTransform: 'uppercase',
              }}
            >
              Access Control
            </Typography>
            {solutionsMenu.accessControl.items.map((item) => (
              <ListItem key={item.title} sx={{ py: 0.5 }}>
                <ListItemText
                  primary={item.title}
                  primaryTypographyProps={{
                    variant: 'body2',
                    color: 'text.secondary',
                  }}
                />
              </ListItem>
            ))}
          </List>
        </Collapse>

        {/* Pricing */}
        <ListItem
          component="a"
          href="/pricing"
          onClick={(e: React.MouseEvent) => handleInternalLink(e, '/pricing')}
          sx={{ borderRadius: 2, textDecoration: 'none' }}
        >
          <ListItemText
            primary="Pricing"
            primaryTypographyProps={{ fontWeight: 600, color: 'text.primary' }}
          />
        </ListItem>

        {/* Resources */}
        <ListItem
          onClick={() => setResourcesOpen(!resourcesOpen)}
          sx={{ borderRadius: 2, cursor: 'pointer' }}
        >
          <ListItemText
            primary="Resources"
            primaryTypographyProps={{ fontWeight: 600 }}
          />
          {resourcesOpen ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
        </ListItem>
        <Collapse in={resourcesOpen}>
          <List sx={{ pl: 2 }}>
            {resourcesMenu.map((item) => (
              <ListItem
                key={item.title}
                sx={{ py: 0.5, cursor: 'pointer' }}
                onClick={() => {
                  setSupportModalOpen(true)
                  setMobileOpen(false)
                }}
              >
                <ListItemText
                  primary={item.title}
                  primaryTypographyProps={{
                    variant: 'body2',
                    color: 'text.secondary',
                  }}
                />
              </ListItem>
            ))}
          </List>
        </Collapse>

        {/* Company */}
        <ListItem
          onClick={() => setCompanyOpen(!companyOpen)}
          sx={{ borderRadius: 2, cursor: 'pointer' }}
        >
          <ListItemText
            primary="Company"
            primaryTypographyProps={{ fontWeight: 600 }}
          />
          {companyOpen ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
        </ListItem>
        <Collapse in={companyOpen}>
          <List sx={{ pl: 2 }}>
            {companyMenu.map((item) => (
              <ListItem key={item.title} sx={{ py: 0.5 }}>
                <ListItemText
                  primary={item.title}
                  primaryTypographyProps={{
                    variant: 'body2',
                    color: 'text.secondary',
                  }}
                />
              </ListItem>
            ))}
          </List>
        </Collapse>
      </List>

      <Box
        sx={{
          mt: 'auto',
          pt: 3,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
        }}
      >
        <Button
          variant="contained"
          size="large"
          fullWidth
          href="/contact"
          onClick={(e: React.MouseEvent) => handleInternalLink(e, '/contact')}
          sx={{
            backgroundImage: 'url(/background.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          Start a Free Trial
        </Button>
        <Button
          variant="outlined"
          size="large"
          fullWidth
          href="/contact"
          onClick={(e: React.MouseEvent) => handleInternalLink(e, '/contact')}
        >
          Contact Sales
        </Button>
        <Button
          variant="text"
          size="large"
          fullWidth
          sx={{ color: 'text.secondary' }}
        >
          Log in
        </Button>
      </Box>
    </Drawer>
  )

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          bgcolor: trigger ? 'rgba(255, 255, 255, 0.95)' : 'transparent',
          backdropFilter: trigger ? 'blur(20px)' : 'none',
          borderBottom: trigger ? '1px solid' : 'none',
          borderColor: 'grey.100',
          transition: 'all 0.3s ease',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar
            disableGutters
            sx={{
              height: { xs: 64, lg: 80 },
              justifyContent: 'space-between',
            }}
          >
            {/* Logo */}
            <Logo />

            {/* Desktop Navigation */}
            {!isMobile && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ClickAwayListener onClickAway={handleSolutionsLeave}>
                  <Box
                    onMouseEnter={handleSolutionsEnter}
                    onMouseLeave={handleSolutionsLeave}
                  >
                    <Button
                      endIcon={
                        <KeyboardArrowDown
                          sx={{ fontSize: '1rem !important' }}
                        />
                      }
                      sx={{
                        color: 'text.primary',
                        fontWeight: 500,
                        px: 2,
                        '&:hover': {
                          bgcolor: 'transparent',
                          color: 'primary.main',
                        },
                      }}
                    >
                      Solutions
                    </Button>
                    <SolutionsMegaMenu />
                  </Box>
                </ClickAwayListener>

                <Button
                  href="/pricing"
                  onClick={(e: React.MouseEvent) =>
                    handleInternalLink(e, '/pricing')
                  }
                  sx={{
                    color: 'text.primary',
                    fontWeight: 500,
                    px: 2,
                    '&:hover': {
                      bgcolor: 'transparent',
                      color: 'primary.main',
                    },
                  }}
                >
                  Pricing
                </Button>

                <ClickAwayListener onClickAway={handleResourcesLeave}>
                  <Box
                    onMouseEnter={handleResourcesEnter}
                    onMouseLeave={handleResourcesLeave}
                  >
                    <Button
                      endIcon={
                        <KeyboardArrowDown
                          sx={{ fontSize: '1rem !important' }}
                        />
                      }
                      sx={{
                        color: 'text.primary',
                        fontWeight: 500,
                        px: 2,
                        '&:hover': {
                          bgcolor: 'transparent',
                          color: 'primary.main',
                        },
                      }}
                    >
                      Resources
                    </Button>
                    <ResourcesDropdown />
                  </Box>
                </ClickAwayListener>
              </Box>
            )}

            {/* Desktop CTAs */}
            {!isMobile && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Button
                  sx={{
                    color: 'text.secondary',
                    fontWeight: 500,
                    '&:hover': {
                      bgcolor: 'transparent',
                      color: 'primary.main',
                    },
                  }}
                >
                  Log in
                </Button>
                <Button
                  variant="outlined"
                  href="/contact"
                  onClick={(e: React.MouseEvent) =>
                    handleInternalLink(e, '/contact')
                  }
                  sx={{
                    borderColor: 'grey.300',
                    color: 'text.primary',
                    '&:hover': {
                      borderColor: 'primary.main',
                      bgcolor: 'transparent',
                    },
                  }}
                >
                  Contact Sales
                </Button>
                <Button
                  variant="contained"
                  href="/contact"
                  onClick={(e: React.MouseEvent) =>
                    handleInternalLink(e, '/contact')
                  }
                  sx={{
                    backgroundImage: 'url(/background.png)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    boxShadow: '0 4px 14px 0 rgba(37, 99, 235, 0.39)',
                    '&:hover': {
                      boxShadow: '0 6px 20px rgba(37, 99, 235, 0.5)',
                    },
                  }}
                >
                  Start a Free Trial
                </Button>
              </Box>
            )}

            {/* Mobile Menu Button */}
            {isMobile && (
              <IconButton
                onClick={handleMobileToggle}
                sx={{ color: 'text.primary' }}
              >
                <MenuIcon />
              </IconButton>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      <MobileDrawer />

      {/* Toolbar spacer */}
      <Toolbar sx={{ height: { xs: 64, lg: 80 } }} />

      {/* Support Modal */}
      <Dialog
        open={supportModalOpen}
        onClose={() => setSupportModalOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 3,
            maxWidth: 420,
            p: 0,
            overflow: 'visible',
          },
        }}
      >
        <IconButton
          onClick={() => setSupportModalOpen(false)}
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            color: 'grey.500',
          }}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent sx={{ textAlign: 'center', py: 5, px: 4 }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              bgcolor: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 3,
            }}
          >
            <SupportAgent sx={{ fontSize: 32, color: 'white' }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
            Support
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.7 }}
          >
            Support is only available for logged-in users. Send an email to{' '}
            <Link href="mailto:support@myvipass.com" sx={{ fontWeight: 600 }}>
              support@myvipass.com
            </Link>{' '}
            for any question about our service.
          </Typography>
          <Button
            variant="contained"
            onClick={() => setSupportModalOpen(false)}
            sx={{
              backgroundImage: 'url(/background.png)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              px: 4,
              py: 1,
            }}
          >
            Got it
          </Button>
        </DialogContent>
      </Dialog>
    </>
  )
}
