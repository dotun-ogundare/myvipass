import { useState } from 'react'
import {
  Box,
  Container,
  Typography,
  Grid,
  Link,
  Stack,
  IconButton,
  Divider,
  Dialog,
  DialogContent,
  Button,
} from '@mui/material'
import {
  LinkedIn,
  Twitter,
  Facebook,
  Email,
  IntegrationInstructions,
  Close,
  SupportAgent,
} from '@mui/icons-material'

const footerColumns = {
  company: {
    title: 'Company',
    links: [
      { label: 'About Us', href: '/about' },
      { label: 'Contact Us', href: '/contact' },
      { label: 'Data Processing Agreement', href: '/dpa' },
      { label: 'Referral Program', href: '/referral' },
      { label: 'Affiliate Program', href: '/affiliate' },
    ],
  },
  solutions: {
    title: 'Solutions',
    links: [
      { label: 'Pricing', href: '/pricing' },
      { label: 'Enterprise Plan', href: '/pricing' },
      { label: 'Event Guest Management', href: '/service#event' },
      { label: 'Residential Area Access', href: '/service#residential' },
      { label: 'Institutional Access', href: '/service#institutional' },
      { label: 'Critical Infrastructure', href: '/service#critical' },
      { label: 'Appointment Management', href: '/service#appointment' },
      { label: 'Queue Management', href: '/service#queue' },
    ],
  },
  support: {
    title: 'Support',
    links: [
      { label: 'Help Center', href: '#help' },
      { label: 'FAQ', href: '#faq' },
    ],
  },
  integrations: {
    title: 'Integrations',
    links: [{ label: 'Google Calendar & Contacts', href: '#google' }],
  },
}

const socialLinks = [
  { icon: <LinkedIn />, href: 'https://linkedin.com', label: 'LinkedIn' },
  { icon: <Twitter />, href: 'https://twitter.com', label: 'X (Twitter)' },
  { icon: <Facebook />, href: 'https://facebook.com', label: 'Facebook' },
]

export default function Footer() {
  const currentYear = new Date().getFullYear()
  const [integrationModalOpen, setIntegrationModalOpen] = useState(false)
  const [supportModalOpen, setSupportModalOpen] = useState(false)

  return (
    <Box
      component="footer"
      sx={{
        bgcolor: 'secondary.main',
        color: 'white',
        pt: { xs: 8, md: 10 },
        pb: { xs: 4, md: 6 },
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={{ xs: 4, md: 6 }}>
          {/* Column 1 - Brand */}
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Box>
              {/* Logo */}
              <Box
                sx={{
                  mb: 3,
                }}
              >
                <Box
                  component="img"
                  src="/myvipass_logo.png"
                  alt="myVipass"
                  sx={{
                    height: 64,
                    width: 'auto',
                    filter: 'brightness(0) invert(1)',
                  }}
                />
              </Box>

              {/* Legal links */}
              <Stack spacing={1.5} sx={{ mb: 3 }}>
                <Link
                  href="/terms"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.875rem',
                    '&:hover': { color: 'white' },
                  }}
                >
                  Terms of Use
                </Link>
                <Link
                  href="/privacy"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.875rem',
                    '&:hover': { color: 'white' },
                  }}
                >
                  Privacy Policy
                </Link>
              </Stack>

              {/* Contact */}
              <Box
                sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}
              >
                <Email
                  sx={{ fontSize: 18, color: 'rgba(255, 255, 255, 0.5)' }}
                />
                <Link
                  href="mailto:support@myvipass.com"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.875rem',
                    '&:hover': { color: 'white' },
                  }}
                >
                  support@myvipass.com
                </Link>
              </Box>

              {/* Social links */}
              <Stack direction="row" spacing={1}>
                {socialLinks.map((social) => (
                  <IconButton
                    key={social.label}
                    component="a"
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    sx={{
                      color: 'rgba(255, 255, 255, 0.6)',
                      bgcolor: 'rgba(255, 255, 255, 0.05)',
                      '&:hover': {
                        color: 'white',
                        bgcolor: 'rgba(255, 255, 255, 0.1)',
                      },
                    }}
                  >
                    {social.icon}
                  </IconButton>
                ))}
              </Stack>
            </Box>
          </Grid>

          {/* Column 2 - Company */}
          <Grid size={{ xs: 6, sm: 6, md: 2 }}>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                color: 'white',
                mb: 2.5,
                textTransform: 'uppercase',
                letterSpacing: 1,
                fontSize: '0.75rem',
              }}
            >
              {footerColumns.company.title}
            </Typography>
            <Stack spacing={1.5}>
              {footerColumns.company.links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.875rem',
                    '&:hover': { color: 'white' },
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </Stack>
          </Grid>

          {/* Column 3 - Solutions */}
          <Grid size={{ xs: 6, sm: 6, md: 3 }}>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                color: 'white',
                mb: 2.5,
                textTransform: 'uppercase',
                letterSpacing: 1,
                fontSize: '0.75rem',
              }}
            >
              {footerColumns.solutions.title}
            </Typography>
            <Stack spacing={1.5}>
              {footerColumns.solutions.links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.875rem',
                    '&:hover': { color: 'white' },
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </Stack>
          </Grid>

          {/* Column 4 - Support */}
          <Grid size={{ xs: 6, sm: 6, md: 2 }}>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                color: 'white',
                mb: 2.5,
                textTransform: 'uppercase',
                letterSpacing: 1,
                fontSize: '0.75rem',
              }}
            >
              {footerColumns.support.title}
            </Typography>
            <Stack spacing={1.5}>
              {footerColumns.support.links.map((link) => (
                <Link
                  key={link.label}
                  component="button"
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault()
                    setSupportModalOpen(true)
                  }}
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.875rem',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    '&:hover': { color: 'white' },
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </Stack>
          </Grid>

          {/* Column 5 - Integrations */}
          <Grid size={{ xs: 6, sm: 6, md: 2 }}>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                color: 'white',
                mb: 2.5,
                textTransform: 'uppercase',
                letterSpacing: 1,
                fontSize: '0.75rem',
              }}
            >
              {footerColumns.integrations.title}
            </Typography>
            <Stack spacing={1.5}>
              {footerColumns.integrations.links.map((link) => (
                <Link
                  key={link.label}
                  component="button"
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault()
                    setIntegrationModalOpen(true)
                  }}
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.875rem',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    '&:hover': { color: 'white' },
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </Stack>
          </Grid>
        </Grid>

        {/* Integration Modal */}
        <Dialog
          open={integrationModalOpen}
          onClose={() => setIntegrationModalOpen(false)}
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
            onClick={() => setIntegrationModalOpen(false)}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              color: 'grey.500',
            }}
          >
            <Close />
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
              <IntegrationInstructions sx={{ fontSize: 32, color: 'white' }} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
              Integration Feature
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: 'text.secondary', mb: 3, lineHeight: 1.7 }}
            >
              Only logged-in users can use the integration feature in their
              management console.
            </Typography>
            <Button
              variant="contained"
              onClick={() => setIntegrationModalOpen(false)}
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
            <Close />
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

        <Divider
          sx={{ borderColor: 'rgba(255, 255, 255, 0.1)', my: { xs: 4, md: 6 } }}
        />

        {/* Bottom bar */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Typography
            variant="body2"
            sx={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.8rem' }}
          >
            DDN Consulting © {currentYear}
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.8rem' }}
          >
            All rights reserved
          </Typography>
        </Box>
      </Container>
    </Box>
  )
}
