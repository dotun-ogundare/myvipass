import { useState } from 'react'
import {
  Box,
  Container,
  Typography,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material'
import {
  HeadsetMic,
  Storefront,
  Handshake,
  Shield,
  ContentCopy,
  Check,
} from '@mui/icons-material'
import { motion } from 'framer-motion'
import { Header, Footer } from '../components'

const MotionBox = motion.create(Box)

interface ContactCategory {
  title: string
  description: string
  email: string
  icon: React.ReactNode
}

const contacts: ContactCategory[] = [
  {
    title: 'Support',
    description: 'For technical issues, account assistance, and general help',
    email: 'support@myvipass.com',
    icon: <HeadsetMic sx={{ fontSize: 28 }} />,
  },
  {
    title: 'Sales',
    description: 'For pricing inquiries, demos, and enterprise discussions',
    email: 'sales@myvipass.com',
    icon: <Storefront sx={{ fontSize: 28 }} />,
  },
  {
    title: 'Affiliate & Referral Program',
    description:
      'For partnerships, affiliate marketing, and referral opportunities',
    email: 'marketing@myvipass.com',
    icon: <Handshake sx={{ fontSize: 28 }} />,
  },
  {
    title: 'Data Protection & Privacy',
    description:
      'For data protection, privacy requests, and compliance matters',
    email: 'dpo@myvipass.com',
    icon: <Shield sx={{ fontSize: 28 }} />,
  },
]

function CopyButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(email)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Tooltip title={copied ? 'Copied!' : 'Copy email'} arrow>
      <IconButton
        onClick={handleCopy}
        size="small"
        sx={{
          ml: 1,
          color: copied ? 'success.main' : 'grey.400',
          transition: 'all 0.2s ease',
          '&:hover': {
            color: copied ? 'success.main' : 'primary.main',
            bgcolor: 'rgba(37, 99, 235, 0.06)',
          },
        }}
      >
        {copied ? (
          <Check sx={{ fontSize: 18 }} />
        ) : (
          <ContentCopy sx={{ fontSize: 18 }} />
        )}
      </IconButton>
    </Tooltip>
  )
}

function ContactCard({
  contact,
  index,
}: {
  contact: ContactCategory
  index: number
}) {
  return (
    <MotionBox
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.1 * index }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: { xs: 2, sm: 3 },
          py: { xs: 3.5, md: 4 },
          px: { xs: 3, md: 4 },
          borderRadius: 3,
          bgcolor: '#fff',
          border: '1px solid',
          borderColor: 'grey.100',
          boxShadow: '0 1px 4px rgba(0, 0, 0, 0.04)',
          transition: 'all 0.25s ease-in-out',
          '&:hover': {
            borderColor: 'primary.light',
            boxShadow: '0 8px 24px rgba(37, 99, 235, 0.08)',
            transform: 'translateY(-2px)',
          },
        }}
      >
        {/* Icon */}
        <Box
          sx={{
            width: 52,
            height: 52,
            borderRadius: 2.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'rgba(37, 99, 235, 0.07)',
            color: 'primary.main',
            flexShrink: 0,
          }}
        >
          {contact.icon}
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: 'secondary.main',
              mb: 0.5,
              fontSize: { xs: '1.05rem', md: '1.15rem' },
            }}
          >
            {contact.title}
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              lineHeight: 1.6,
              mb: 1.5,
            }}
          >
            {contact.description}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box
              component="a"
              href={`mailto:${contact.email}`}
              sx={{
                color: 'primary.main',
                fontWeight: 600,
                fontSize: '0.95rem',
                textDecoration: 'none',
                transition: 'color 0.2s ease',
                '&:hover': {
                  color: 'primary.dark',
                  textDecoration: 'underline',
                },
              }}
            >
              {contact.email}
            </Box>
            <CopyButton email={contact.email} />
          </Box>
        </Box>
      </Box>
    </MotionBox>
  )
}

export default function ContactPage() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />

      <Box component="main" sx={{ flex: 1 }}>
        {/* Hero */}
        <Box
          component="section"
          sx={{
            position: 'relative',
            overflow: 'hidden',
            pt: { xs: 14, md: 18 },
            pb: { xs: 4, md: 6 },
            background: 'linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%)',
          }}
        >
          {/* Background decorative elements */}
          <Box
            sx={{
              position: 'absolute',
              top: -200,
              right: -200,
              width: 500,
              height: 500,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(37, 99, 235, 0.05) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              bottom: -100,
              left: -150,
              width: 400,
              height: 400,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(37, 99, 235, 0.03) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          <Container maxWidth="md">
            <Box sx={{ textAlign: 'center' }}>
              <MotionBox
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <Chip
                  label="Get in Touch"
                  sx={{
                    mb: 3,
                    bgcolor: 'rgba(37, 99, 235, 0.08)',
                    color: 'primary.main',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    px: 1.5,
                    py: 2.5,
                    borderRadius: '20px',
                  }}
                />
              </MotionBox>

              <MotionBox
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.05 }}
              >
                <Typography
                  variant="h1"
                  component="h1"
                  sx={{
                    mb: 2.5,
                    color: 'secondary.main',
                    fontSize: {
                      xs: '2.25rem',
                      sm: '2.75rem',
                      md: '3.25rem',
                      lg: '3.5rem',
                    },
                    lineHeight: 1.1,
                    fontWeight: 800,
                    letterSpacing: '-0.02em',
                  }}
                >
                  Contact{' '}
                  <Box component="span" sx={{ color: '#5E82D8' }}>
                    Us
                  </Box>
                </Typography>
              </MotionBox>

              <MotionBox
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <Typography
                  variant="h6"
                  component="p"
                  sx={{
                    color: 'text.secondary',
                    fontSize: { xs: '1rem', md: '1.2rem' },
                    fontWeight: 400,
                    lineHeight: 1.7,
                    maxWidth: 540,
                    mx: 'auto',
                  }}
                >
                  Have a question or need assistance? Reach the right team
                  directly using the contacts below.
                </Typography>
              </MotionBox>
            </Box>
          </Container>
        </Box>

        {/* Contact Cards */}
        <Box
          component="section"
          sx={{
            py: { xs: 4, md: 6 },
            background: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)',
          }}
        >
          <Container maxWidth="sm">
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2.5,
              }}
            >
              {contacts.map((contact, index) => (
                <ContactCard
                  key={contact.email}
                  contact={contact}
                  index={index}
                />
              ))}
            </Box>
          </Container>
        </Box>

        {/* Footer Note */}
        <Box
          component="section"
          sx={{
            py: { xs: 6, md: 8 },
            bgcolor: '#F8FAFC',
          }}
        >
          <Container maxWidth="sm">
            <MotionBox
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Box
                sx={{
                  textAlign: 'center',
                  py: 4,
                  px: { xs: 3, md: 5 },
                  borderRadius: 3,
                  bgcolor: '#fff',
                  border: '1px solid',
                  borderColor: 'grey.100',
                  boxShadow: '0 1px 4px rgba(0, 0, 0, 0.03)',
                }}
              >
                <Typography
                  variant="body1"
                  sx={{
                    color: 'text.secondary',
                    fontSize: { xs: '0.95rem', md: '1.05rem' },
                    lineHeight: 1.7,
                    fontWeight: 500,
                  }}
                >
                  We aim to respond to all inquiries as quickly as possible
                  during business hours.
                </Typography>
              </Box>
            </MotionBox>
          </Container>
        </Box>
      </Box>

      <Footer />
    </Box>
  )
}
