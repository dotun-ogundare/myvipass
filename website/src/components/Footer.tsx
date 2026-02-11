import {
  Box,
  Container,
  Typography,
  Grid,
  Link,
  Stack,
  IconButton,
  Divider,
} from '@mui/material'
import { LinkedIn, Twitter, Facebook, Email } from '@mui/icons-material'

const footerColumns = {
  company: {
    title: 'Company',
    links: [
      { label: 'About Us', href: '#about' },
      { label: 'Contact Us', href: '#contact' },
      { label: 'Data Processing Agreement', href: '#dpa' },
      { label: 'Customer Stories', href: '#stories' },
      { label: 'Referral Program', href: '/referral' },
      { label: 'Affiliate Program', href: '/affiliate' },
    ],
  },
  solutions: {
    title: 'Solutions',
    links: [
      { label: 'Pricing', href: '#pricing' },
      { label: 'Enterprise Plan', href: '#enterprise' },
      { label: 'Event Guest Management', href: '#event' },
      { label: 'Residential Area Access', href: '#residential' },
      { label: 'Institutional Access', href: '#institutional' },
      { label: 'Critical Infrastructure', href: '#critical' },
      { label: 'Appointment Management', href: '#appointment' },
      { label: 'Queue Management', href: '#queue' },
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
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  mb: 3,
                }}
              >
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 2,
                    background:
                      'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 800,
                    fontSize: '1rem',
                  }}
                >
                  V
                </Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    color: 'white',
                    letterSpacing: '-0.02em',
                  }}
                >
                  myVipass
                </Typography>
              </Box>

              {/* Legal links */}
              <Stack spacing={1.5} sx={{ mb: 3 }}>
                <Link
                  href="#terms"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.875rem',
                    '&:hover': { color: 'white' },
                  }}
                >
                  Terms of Use
                </Link>
                <Link
                  href="#privacy"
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
        </Grid>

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
