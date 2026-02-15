import { Box, Container, Typography, Chip, Button } from '@mui/material'
import {
  HomeWork,
  Celebration,
  AccountBalance,
  Shield,
  CalendarMonth,
  Groups,
  CheckCircle,
  ArrowForward,
} from '@mui/icons-material'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { Header, Footer } from '../components'

const MotionBox = motion.create(Box)

interface ServiceItem {
  id: string
  icon: React.ReactNode
  title: string
  tagline: string
  description: string[]
  benefits: string[]
}

const services: ServiceItem[] = [
  {
    id: 'residential',
    icon: <HomeWork sx={{ fontSize: 32 }} />,
    title: 'Residential Area Access',
    tagline: 'Smart visitor access for estates and gated communities',
    description: [
      'myVIPASS simplifies access control for residential estates by putting full control in the hands of residents.',
      'Residents can securely invite visitors through their personal dashboard, while security personnel verify access using the myVIPASS mobile scanning app — no physical scanners or hardware required.',
    ],
    benefits: [
      'Resident-initiated visitor invitations',
      'Secure, time-bound access passes',
      'Fast QR code scanning via mobile app',
      'OTP for guests without smart phones',
      'No upfront hardware or maintenance costs',
      'Complete audit trail of entries and exits',
    ],
  },
  {
    id: 'event',
    icon: <Celebration sx={{ fontSize: 32 }} />,
    title: 'Event Guest Management',
    tagline: 'Seamless access for conferences, shows, and private events',
    description: [
      "Whether you're organizing a paid conference, an exclusive show, or an invitation-only event, myVIPASS ensures smooth and secure guest entry.",
      'Event organizers issue digital passes in advance, while on-ground staff validate guests instantly using the scanning app — reducing queues and preventing unauthorized access.',
    ],
    benefits: [
      'Digital guest passes (QR and NFC-based)',
      'Support for paid and invitation-only events',
      'Fast check-in and reduced congestion',
      'Real-time attendance tracking',
      'Exportable guest and access data',
    ],
  },
  {
    id: 'institutional',
    icon: <AccountBalance sx={{ fontSize: 32 }} />,
    title: 'Institution Access',
    tagline: 'Controlled access for schools, hospitals, and organizations',
    description: [
      'myVIPASS provides institutions with a structured and secure way to manage access for staff, visitors, and contractors.',
      'The flow remains simple: authorized users issue passes, security validates entry, and administrators maintain visibility across all access activities.',
    ],
    benefits: [
      'Centralized access control',
      'Role-based permissions',
      'Visitors and staff access tracking',
      'Scalable across departments',
      'Easy integration with existing workflows',
    ],
  },
  {
    id: 'critical',
    icon: <Shield sx={{ fontSize: 32 }} />,
    title: 'Critical Infrastructure Access',
    tagline: 'High-security access for sensitive facilities',
    description: [
      'Designed for environments where security is non-negotiable, myVIPASS supports controlled access to critical infrastructure such as power facilities, data centers, government buildings, and industrial sites.',
      'The platform offers configurable rules, detailed logs, and enterprise-grade reliability.',
    ],
    benefits: [
      'Strict access authorization rules',
      'Time-limited and purpose-specific passes',
      'Comprehensive audit logs',
      'Cloud or on-premise deployment options',
      'Enterprise-level support and customization',
    ],
  },
  {
    id: 'appointment',
    icon: <CalendarMonth sx={{ fontSize: 32 }} />,
    title: 'Appointment Management',
    tagline: 'Structured scheduling with controlled access',
    description: [
      'myVIPASS doubles as an appointment-based access system, ensuring only approved visitors gain entry at scheduled times.',
      'This is ideal for offices, embassies, service centers, and any environment where visitor flow must be regulated.',
    ],
    benefits: [
      'Appointment-based access control',
      'Automatic pass issuance after approval',
      'Reduced crowding and wait times',
      'Clear visibility of daily schedules',
      'Secure visitor validation at entry points',
    ],
  },
  {
    id: 'queue',
    icon: <Groups sx={{ fontSize: 32 }} />,
    title: 'Queue Management',
    tagline: 'Smarter queues, better customer service',
    description: [
      'Our queue management system helps customer service teams operate more efficiently by organizing and prioritizing visitors digitally.',
      'Staff can manage queues in real time, serve customers faster, and improve the overall service experience.',
    ],
    benefits: [
      'Digital queue creation and management',
      'Reduced physical congestion',
      'Improved service efficiency',
      'Real-time queue insights',
      'Better customer satisfaction',
    ],
  },
]

export default function ServicePage() {
  const navigate = useNavigate()

  useEffect(() => {
    const hash = window.location.hash
    if (hash) {
      const id = hash.slice(1)
      // Poll for the element since it may not be rendered yet on full page load
      let attempts = 0
      const interval = setInterval(() => {
        const el = document.getElementById(id)
        if (el) {
          clearInterval(interval)
          el.scrollIntoView({ behavior: 'smooth' })
        }
        attempts++
        if (attempts > 20) clearInterval(interval)
      }, 100)
      return () => clearInterval(interval)
    } else {
      window.scrollTo({ top: 0 })
    }
  }, [])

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
            pb: { xs: 6, md: 8 },
            background: 'linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%)',
          }}
        >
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
                  label="What We Offer"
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
                  Our{' '}
                  <Box component="span" sx={{ color: '#5E82D8' }}>
                    Services
                  </Box>
                </Typography>
              </MotionBox>

              <MotionBox
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <Typography
                  variant="body1"
                  sx={{
                    color: 'text.secondary',
                    fontSize: { xs: '1rem', md: '1.1rem' },
                    lineHeight: 1.85,
                    maxWidth: 700,
                    mx: 'auto',
                  }}
                >
                  A unified, cloud-based access management platform designed for
                  residential estates, events, institutions, and high-security
                  environments — all without requiring hardware.
                </Typography>
              </MotionBox>
            </Box>
          </Container>
        </Box>

        {/* Service Sections */}
        {services.map((service, index) => (
          <Box
            key={service.id}
            id={service.id}
            component="section"
            sx={{
              py: { xs: 6, md: 8 },
              bgcolor: index % 2 === 0 ? '#fff' : '#F8FAFC',
            }}
          >
            <Container maxWidth="md">
              <MotionBox
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.05 }}
              >
                {/* Icon + Title */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    mb: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 2.5,
                      bgcolor: 'rgba(37, 99, 235, 0.08)',
                      color: 'primary.main',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {service.icon}
                  </Box>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 700,
                      color: 'secondary.main',
                      fontSize: { xs: '1.5rem', md: '1.75rem' },
                    }}
                  >
                    {service.title}
                  </Typography>
                </Box>

                {/* Tagline */}
                <Typography
                  variant="body1"
                  sx={{
                    color: 'primary.main',
                    fontWeight: 600,
                    fontSize: { xs: '0.95rem', md: '1.05rem' },
                    mb: 2.5,
                    fontStyle: 'italic',
                  }}
                >
                  {service.tagline}
                </Typography>

                {/* Description */}
                {service.description.map((para, i) => (
                  <Typography
                    key={i}
                    variant="body1"
                    sx={{
                      color: 'text.secondary',
                      fontSize: { xs: '0.93rem', md: '1rem' },
                      lineHeight: 1.85,
                      mb: 2,
                    }}
                  >
                    {para}
                  </Typography>
                ))}

                {/* Benefits Card */}
                <Box
                  sx={{
                    mt: 3,
                    p: { xs: 3, md: 3.5 },
                    borderRadius: 3,
                    bgcolor: index % 2 === 0 ? '#F8FAFC' : '#fff',
                    border: '1px solid',
                    borderColor: 'grey.100',
                    boxShadow: '0 1px 4px rgba(0, 0, 0, 0.03)',
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      color: 'secondary.main',
                      mb: 2,
                      fontSize: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <Box
                      sx={{
                        width: 5,
                        height: 24,
                        borderRadius: 1,
                        bgcolor: 'primary.main',
                        flexShrink: 0,
                      }}
                    />
                    Key Benefits
                  </Typography>
                  <Box component="ul" sx={{ listStyle: 'none', pl: 0, mb: 0 }}>
                    {service.benefits.map((benefit, i) => (
                      <Box
                        key={i}
                        component="li"
                        sx={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 1.5,
                          mb: 1.5,
                          '&:last-child': { mb: 0 },
                        }}
                      >
                        <CheckCircle
                          sx={{
                            fontSize: 20,
                            color: 'primary.main',
                            mt: 0.2,
                            flexShrink: 0,
                          }}
                        />
                        <Typography
                          variant="body2"
                          sx={{
                            color: 'text.secondary',
                            fontSize: { xs: '0.88rem', md: '0.93rem' },
                            lineHeight: 1.6,
                          }}
                        >
                          {benefit}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </MotionBox>
            </Container>
          </Box>
        ))}

        {/* Bottom CTA */}
        <Box
          component="section"
          sx={{
            py: { xs: 7, md: 10 },
            backgroundImage: 'url(/background.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            textAlign: 'center',
          }}
        >
          <Container maxWidth="sm">
            <MotionBox
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Typography
                variant="h3"
                sx={{
                  color: 'white',
                  fontWeight: 700,
                  mb: 2,
                  fontSize: { xs: '1.5rem', md: '2rem' },
                }}
              >
                Ready to get started?
              </Typography>
              <Typography
                sx={{
                  color: 'rgba(255, 255, 255, 0.9)',
                  fontSize: '1.05rem',
                  mb: 4,
                  lineHeight: 1.7,
                }}
              >
                Contact our team to find the right solution for your
                organization.
              </Typography>
              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowForward />}
                onClick={() => navigate('/contact')}
                sx={{
                  px: 4,
                  py: 1.5,
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  borderRadius: '10px',
                  textTransform: 'none',
                  bgcolor: 'white',
                  color: 'primary.main',
                  boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)',
                  '&:hover': {
                    bgcolor: 'white',
                    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.3)',
                  },
                }}
              >
                Contact Sales
              </Button>
            </MotionBox>
          </Container>
        </Box>
      </Box>

      <Footer />
    </Box>
  )
}
