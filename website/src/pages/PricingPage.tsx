import { useRef, useState } from 'react'
import { Box, Container, Typography, Button, Stack, Chip } from '@mui/material'
import {
  Check,
  Star,
  Groups,
  Business,
  Apartment,
  Email,
} from '@mui/icons-material'
import { motion } from 'framer-motion'
import { Header, Footer } from '../components'

const MotionBox = motion.create(Box)

interface PricingFeature {
  text: string
}

interface PricingPlan {
  name: string
  label: string
  price: string
  period?: string
  features: PricingFeature[]
  cta: string
  popular?: boolean
  icon: React.ReactNode
}

const plans: PricingPlan[] = [
  {
    name: 'Standard',
    label: 'Small Teams & Events',
    price: '$120',
    period: '/ month',
    icon: <Groups sx={{ fontSize: 32, color: 'primary.main' }} />,
    features: [
      { text: 'Up to 30 users' },
      { text: '1 access pass per user per day' },
      { text: 'Access creation resets every day' },
      { text: 'Scalable based on usage' },
      { text: 'Runs on myVIPASS Cloud' },
      { text: 'Up to 3 concurrent cloud processes' },
      { text: 'Unlimited data export' },
      { text: 'Standard support' },
    ],
    cta: 'Get Started',
  },
  {
    name: 'Professional',
    label: 'Medium Organizations & Large Events',
    price: '$300',
    period: '/ month',
    icon: <Business sx={{ fontSize: 32, color: '#fff' }} />,
    popular: true,
    features: [
      { text: 'Up to 90 users' },
      { text: '2 access passes per user per day' },
      { text: 'Passes reset weekly' },
      { text: 'Scalable as demand grows' },
      { text: 'Up to 10 concurrent cloud processes' },
      { text: 'Advanced API integration' },
      { text: 'Priority support' },
      { text: 'One-on-one onboarding & training' },
    ],
    cta: 'Start Professional',
  },
  {
    name: 'Enterprise',
    label: 'Large Enterprise',
    price: 'Custom',
    icon: <Apartment sx={{ fontSize: 32, color: 'primary.main' }} />,
    features: [
      { text: 'Unlimited users' },
      { text: 'Unlimited pass creation' },
      { text: 'On-premises or VIPASS high-performance cloud' },
      { text: 'Expansive enterprise capacity' },
      { text: 'Fully customizable & configurable' },
      { text: 'Dedicated account manager' },
      { text: 'Prioritized enterprise support' },
    ],
    cta: 'Contact Sales',
  },
]

function PricingCard({
  plan,
  index,
  onCtaClick,
}: {
  plan: PricingPlan
  index: number
  onCtaClick: () => void
}) {
  const isPopular = plan.popular

  return (
    <MotionBox
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 * index }}
      sx={{
        position: 'relative',
        flex: { xs: '1 1 100%', md: '1 1 0' },
        maxWidth: { xs: '100%', md: isPopular ? 400 : 370 },
        mx: 'auto',
      }}
    >
      {/* Most Popular badge */}
      {isPopular && (
        <Box
          sx={{
            position: 'absolute',
            top: -16,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 2,
          }}
        >
          <Chip
            icon={<Star sx={{ fontSize: 16, color: '#F59E0B !important' }} />}
            label="Most Popular"
            sx={{
              bgcolor: '#0F172A',
              color: '#fff',
              fontWeight: 700,
              fontSize: '0.8rem',
              px: 2,
              py: 2.5,
              borderRadius: '20px',
              boxShadow: '0 4px 14px rgba(15, 23, 42, 0.3)',
              '& .MuiChip-icon': {
                ml: 0.5,
              },
            }}
          />
        </Box>
      )}

      <Box
        sx={{
          position: 'relative',
          borderRadius: 4,
          overflow: 'hidden',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: isPopular ? 'primary.main' : '#fff',
          color: isPopular ? '#fff' : 'text.primary',
          border: isPopular ? 'none' : '1px solid',
          borderColor: isPopular ? 'transparent' : 'grey.200',
          boxShadow: isPopular
            ? '0 25px 60px -12px rgba(37, 99, 235, 0.35)'
            : '0 4px 24px rgba(0, 0, 0, 0.06)',
          transform: isPopular ? { md: 'scale(1.05)' } : 'none',
          transition: 'all 0.3s ease-in-out',
          '&:hover': {
            transform: isPopular
              ? { xs: 'translateY(-6px)', md: 'scale(1.07)' }
              : 'translateY(-6px)',
            boxShadow: isPopular
              ? '0 30px 70px -12px rgba(37, 99, 235, 0.45)'
              : '0 20px 40px rgba(0, 0, 0, 0.1)',
          },
        }}
      >
        {/* Card header */}
        <Box
          sx={{
            px: { xs: 3, sm: 4 },
            pt: { xs: 4, sm: 5 },
            pb: 3,
          }}
        >
          {/* Icon */}
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: isPopular
                ? 'rgba(255, 255, 255, 0.15)'
                : 'rgba(37, 99, 235, 0.08)',
              mb: 2.5,
            }}
          >
            {plan.icon}
          </Box>

          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              mb: 0.5,
              color: isPopular ? '#fff' : 'secondary.main',
            }}
          >
            {plan.name}
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: isPopular ? 'rgba(255,255,255,0.75)' : 'text.secondary',
              fontWeight: 500,
              mb: 3,
            }}
          >
            {plan.label}
          </Typography>

          {/* Price */}
          <Box sx={{ display: 'flex', alignItems: 'baseline', mb: 1 }}>
            <Typography
              sx={{
                fontSize: plan.period ? '3rem' : '2.25rem',
                fontWeight: 800,
                lineHeight: 1,
                color: isPopular ? '#fff' : 'secondary.main',
                letterSpacing: '-0.02em',
              }}
            >
              {plan.price}
            </Typography>
            {plan.period && (
              <Typography
                sx={{
                  fontSize: '1.1rem',
                  fontWeight: 500,
                  ml: 0.5,
                  color: isPopular ? 'rgba(255,255,255,0.7)' : 'text.secondary',
                }}
              >
                {plan.period}
              </Typography>
            )}
          </Box>

          {!plan.period && (
            <Typography
              variant="body2"
              sx={{
                color: isPopular ? 'rgba(255,255,255,0.7)' : 'text.secondary',
                fontWeight: 500,
              }}
            >
              Tailored to your needs
            </Typography>
          )}
        </Box>

        {/* Divider */}
        <Box
          sx={{
            mx: { xs: 3, sm: 4 },
            borderBottom: '1px solid',
            borderColor: isPopular ? 'rgba(255,255,255,0.15)' : 'grey.200',
          }}
        />

        {/* Features */}
        <Box
          sx={{
            px: { xs: 3, sm: 4 },
            py: 3,
            flex: 1,
          }}
        >
          <Stack spacing={1.75}>
            {plan.features.map((feature, i) => (
              <Box
                key={i}
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 1.5,
                }}
              >
                <Box
                  sx={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: isPopular
                      ? 'rgba(255,255,255,0.2)'
                      : 'rgba(16, 185, 129, 0.1)',
                    flexShrink: 0,
                    mt: 0.1,
                  }}
                >
                  <Check
                    sx={{
                      fontSize: 14,
                      color: isPopular ? '#fff' : 'success.main',
                      fontWeight: 'bold',
                    }}
                  />
                </Box>
                <Typography
                  variant="body2"
                  sx={{
                    color: isPopular
                      ? 'rgba(255,255,255,0.9)'
                      : 'text.secondary',
                    fontWeight: 500,
                    lineHeight: 1.5,
                  }}
                >
                  {feature.text}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>

        {/* CTA Button */}
        <Box
          sx={{
            px: { xs: 3, sm: 4 },
            pb: { xs: 4, sm: 5 },
            pt: 1,
          }}
        >
          <Button
            variant={isPopular ? 'contained' : 'outlined'}
            size="large"
            fullWidth
            onClick={onCtaClick}
            sx={{
              py: 1.75,
              fontSize: '1rem',
              fontWeight: 700,
              borderRadius: 2.5,
              ...(isPopular
                ? {
                    bgcolor: '#fff',
                    color: 'primary.main',
                    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.15)',
                    '&:hover': {
                      bgcolor: 'rgba(255,255,255,0.92)',
                      boxShadow: '0 6px 20px rgba(0, 0, 0, 0.2)',
                      transform: 'translateY(-1px)',
                    },
                  }
                : {
                    borderColor: 'primary.main',
                    borderWidth: 2,
                    color: 'primary.main',
                    '&:hover': {
                      borderWidth: 2,
                      bgcolor: 'rgba(37, 99, 235, 0.04)',
                      transform: 'translateY(-1px)',
                    },
                  }),
              transition: 'all 0.2s ease-in-out',
            }}
          >
            {plan.cta}
          </Button>
        </Box>
      </Box>
    </MotionBox>
  )
}

export default function PricingPage() {
  const contactRef = useRef<HTMLDivElement>(null)
  const [highlight, setHighlight] = useState(false)

  const scrollToContact = () => {
    contactRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    // Trigger highlight pulse
    setTimeout(() => {
      setHighlight(true)
      setTimeout(() => setHighlight(false), 1800)
    }, 600)
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />

      <Box component="main" sx={{ flex: 1 }}>
        {/* Hero / Header Section */}
        <Box
          component="section"
          sx={{
            position: 'relative',
            overflow: 'hidden',
            pt: { xs: 14, md: 18 },
            pb: { xs: 2, md: 4 },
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

          <Container maxWidth="lg">
            <Box sx={{ textAlign: 'center', maxWidth: 700, mx: 'auto' }}>
              <MotionBox
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <Chip
                  label="Pricing"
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
                  Simple, Transparent{' '}
                  <Box component="span" sx={{ color: '#5E82D8' }}>
                    Pricing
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
                    maxWidth: 560,
                    mx: 'auto',
                  }}
                >
                  Choose the right access control plan for your use case
                </Typography>
              </MotionBox>
            </Box>
          </Container>
        </Box>

        {/* Pricing Cards Section */}
        <Box
          component="section"
          sx={{
            py: { xs: 6, md: 8 },
            background: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)',
          }}
        >
          <Container maxWidth="lg">
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                gap: { xs: 5, md: 3 },
                alignItems: { xs: 'center', md: 'stretch' },
                justifyContent: 'center',
                px: { md: 2 },
              }}
            >
              {plans.map((plan, index) => (
                <PricingCard
                  key={plan.name}
                  plan={plan}
                  index={index}
                  onCtaClick={scrollToContact}
                />
              ))}
            </Box>
          </Container>
        </Box>

        {/* Footer CTA Section */}
        <Box
          component="section"
          sx={{
            py: { xs: 8, md: 10 },
            bgcolor: '#F8FAFC',
          }}
        >
          <Container maxWidth="md">
            <MotionBox
              ref={contactRef}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <Box
                sx={{
                  textAlign: 'center',
                  borderRadius: 4,
                  py: { xs: 5, md: 6 },
                  px: { xs: 3, sm: 5, md: 8 },
                  background: highlight
                    ? 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)'
                    : 'linear-gradient(135deg, #FFFFFF 0%, #F1F5F9 100%)',
                  border: '2px solid',
                  borderColor: highlight ? 'primary.main' : 'grey.200',
                  boxShadow: highlight
                    ? '0 0 0 4px rgba(37, 99, 235, 0.15), 0 8px 32px rgba(37, 99, 235, 0.12)'
                    : '0 4px 24px rgba(0, 0, 0, 0.04)',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.4s ease-in-out',
                }}
              >
                {/* Decorative gradient orbs */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: -60,
                    right: -60,
                    width: 180,
                    height: 180,
                    borderRadius: '50%',
                    background:
                      'radial-gradient(circle, rgba(37, 99, 235, 0.06) 0%, transparent 70%)',
                    pointerEvents: 'none',
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: -40,
                    left: -40,
                    width: 140,
                    height: 140,
                    borderRadius: '50%',
                    background:
                      'radial-gradient(circle, rgba(37, 99, 235, 0.04) 0%, transparent 70%)',
                    pointerEvents: 'none',
                  }}
                />

                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 700,
                    mb: 2,
                    color: 'secondary.main',
                    fontSize: { xs: '1.5rem', md: '1.85rem' },
                    position: 'relative',
                  }}
                >
                  Try our solution for free
                </Typography>

                <Typography
                  variant="body1"
                  sx={{
                    color: 'text.secondary',
                    fontSize: { xs: '0.95rem', md: '1.1rem' },
                    lineHeight: 1.7,
                    maxWidth: 520,
                    mx: 'auto',
                    mb: 4,
                    position: 'relative',
                  }}
                >
                  You can try our solution for free on the Standard and
                  Professional plan. Need to get started?
                </Typography>

                <Stack
                  spacing={1.5}
                  justifyContent="center"
                  alignItems="center"
                  sx={{ mb: 3, position: 'relative' }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: 'rgba(37, 99, 235, 0.08)',
                      mb: 0.5,
                    }}
                  >
                    <Email sx={{ fontSize: 24, color: 'primary.main' }} />
                  </Box>

                  <Typography
                    variant="body1"
                    sx={{
                      color: 'text.secondary',
                      fontWeight: 500,
                      fontSize: { xs: '0.95rem', md: '1.05rem' },
                    }}
                  >
                    Send us an email at:
                  </Typography>

                  <Button
                    variant="contained"
                    size="large"
                    href="mailto:sales@myvipass.com"
                    sx={{
                      px: 4,
                      py: 1.75,
                      fontSize: '1rem',
                      fontWeight: 600,
                      backgroundImage: 'url(/background.png)',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      boxShadow: '0 8px 30px rgba(37, 99, 235, 0.3)',
                      borderRadius: 2.5,
                      '&:hover': {
                        boxShadow: '0 12px 40px rgba(37, 99, 235, 0.4)',
                        transform: 'translateY(-2px)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                  >
                    sales@myvipass.com
                  </Button>
                </Stack>

                <Typography
                  variant="body2"
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    position: 'relative',
                  }}
                >
                  We respond to sales requests within 24 hours.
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
