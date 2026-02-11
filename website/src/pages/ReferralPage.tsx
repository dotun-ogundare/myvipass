import { useState, useRef } from 'react'
import {
  Box,
  Container,
  Typography,
  Button,
  Stack,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Link,
} from '@mui/material'
import {
  ExpandMore,
  PersonAdd,
  Share,
  AttachMoney,
  MonetizationOn,
  AllInclusive,
  SupportAgent,
  QueryStats,
  CheckCircle,
  ArrowForward,
  TrendingUp,
  People,
  ShowChart,
} from '@mui/icons-material'
import { motion, useInView } from 'framer-motion'
import { Header, Footer } from '../components'

const MotionBox = motion.create(Box)

// FAQ Data
const faqItems = [
  {
    question: 'What is myVIPASS referral program and how can I apply?',
    answer:
      'Our referral program allows you to earn a financial reward when you refer a customer to us.',
  },
  {
    question: 'Can I refer myself?',
    answer:
      'Self-referrals are not allowed. The spirit of the program is to reward you for referring other people. This is not a way to get a discount on your own account.',
  },
  {
    question: 'What qualifies as a successful conversion?',
    answer:
      'All new users who contacted our sales team with your referral code and purchased a paid plan on one or more of our services.',
  },
  {
    question: 'What if a referred user downgrades?',
    answer:
      'If a user downgrades from a paying plan to a free plan or receives a refund within the first 2 months of the subscription, we may claw back the reward or deduct the amount from future commissions.',
  },
  {
    question:
      'Do I need to purchase a plan or be a client before joining the referral program?',
    answer:
      'Not necessarily; however, you automatically sign up for an account when you join our referral program, and you can use the account in future to purchase one or more of our services.',
  },
  {
    question: 'How do I get paid?',
    answer:
      'Payments will be done whenever you request to an agreed payment method.',
  },
  {
    question: 'When do I get paid?',
    answer:
      "Commissions are paid out from subscriptions via a Net-30 payout term, which means you'll receive payment 30 days after the previous month's earnings.",
  },
  {
    question: 'How do I know if my referral has paid?',
    answer:
      'You can log in to your myVIPASS account and monitor the journey of your referred customer. You can also see your earnings from your account.',
  },
  {
    question:
      'If the customer I referred refers another person, will I earn commission on the second customer?',
    answer:
      'No. You only earn commission on the customer you directly referred. The customer must use your referral code when contacting sales or when signing up for our service.',
  },
]

// Benefits Data
const benefits = [
  {
    icon: <MonetizationOn sx={{ fontSize: 32 }} />,
    title: '20% Recurring Commission',
    description: 'Earn 20% commission on every purchase your referrals make',
    highlighted: true,
  },
  {
    icon: <AllInclusive sx={{ fontSize: 32 }} />,
    title: 'Unlimited Referrals',
    description: 'No cap on the number of people you can refer',
    highlighted: false,
  },
  {
    icon: <SupportAgent sx={{ fontSize: 32 }} />,
    title: 'Reliable Support',
    description: 'Dedicated support team to help you succeed',
    highlighted: false,
  },
  {
    icon: <QueryStats sx={{ fontSize: 32 }} />,
    title: 'Real-time Reporting',
    description: 'Track your referrals and earnings in real-time',
    highlighted: false,
  },
  {
    icon: <CheckCircle sx={{ fontSize: 32 }} />,
    title: 'Free to Sign Up',
    description: 'No upfront costs or hidden fees',
    highlighted: false,
  },
]

// How It Works Steps
const steps = [
  {
    number: '01',
    icon: <PersonAdd sx={{ fontSize: 40 }} />,
    title: 'Join the Program',
    description: 'Apply and receive your unique referral ID',
  },
  {
    number: '02',
    icon: <Share sx={{ fontSize: 40 }} />,
    title: 'Promote MyVIPASS',
    description: 'Share your referral ID with friends and associates',
  },
  {
    number: '03',
    icon: <AttachMoney sx={{ fontSize: 40 }} />,
    title: 'Earn Rewards',
    description: 'Earn 20% commission when they sign up and purchase',
  },
]

// Hero Section Component
function HeroSection() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <Box
      component="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        pt: { xs: 10, md: 14 },
        pb: { xs: 8, md: 12 },
        background: 'linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%)',
      }}
    >
      {/* Background decorative elements */}
      <Box
        sx={{
          position: 'absolute',
          top: -200,
          right: -200,
          width: 600,
          height: 600,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(37, 99, 235, 0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: -100,
          left: -100,
          width: 400,
          height: 400,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(16, 185, 129, 0.04) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <Container maxWidth="lg">
        <MotionBox
          ref={ref}
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.7 }}
          sx={{
            textAlign: 'center',
            maxWidth: 800,
            mx: 'auto',
          }}
        >
          {/* Badge */}
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 2.5,
              py: 1,
              mb: 4,
              borderRadius: 5,
              bgcolor: 'rgba(37, 99, 235, 0.08)',
              border: '1px solid rgba(37, 99, 235, 0.15)',
            }}
          >
            <MonetizationOn sx={{ fontSize: 18, color: 'primary.main' }} />
            <Typography
              sx={{
                fontSize: '0.875rem',
                fontWeight: 600,
                color: 'primary.main',
              }}
            >
              Referral Program
            </Typography>
          </Box>

          {/* Main Headline */}
          <Typography
            variant="h1"
            component="h1"
            sx={{
              mb: 3,
              color: 'secondary.main',
              fontSize: {
                xs: '2.25rem',
                sm: '2.75rem',
                md: '3.5rem',
              },
              lineHeight: 1.15,
              fontWeight: 800,
              letterSpacing: '-0.02em',
            }}
          >
            Join MyVIPASS{' '}
            <Box
              component="span"
              sx={{
                color: '#5E82D8',
              }}
            >
              Referral Program
            </Box>
          </Typography>

          {/* Subheadline */}
          <Typography
            variant="h6"
            component="p"
            sx={{
              mb: 5,
              color: 'text.secondary',
              fontSize: { xs: '1rem', md: '1.25rem' },
              fontWeight: 400,
              lineHeight: 1.7,
              maxWidth: 600,
              mx: 'auto',
            }}
          >
            Refer MyVIPASS to your friends and earn{' '}
            <Box
              component="span"
              sx={{ color: 'success.main', fontWeight: 600 }}
            >
              20% recurring commission
            </Box>{' '}
            on every successful purchase
          </Typography>

          {/* CTA Buttons */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            justifyContent="center"
            alignItems="center"
          >
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForward />}
              sx={{
                px: { xs: 4, md: 5 },
                py: 1.75,
                fontSize: '1rem',
                fontWeight: 600,
                backgroundImage: 'url(/background.png)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                boxShadow: '0 8px 30px rgba(37, 99, 235, 0.3)',
                '&:hover': {
                  boxShadow: '0 12px 40px rgba(37, 99, 235, 0.4)',
                  transform: 'translateY(-2px)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              Apply Now
            </Button>
            <Button
              variant="outlined"
              size="large"
              sx={{
                px: { xs: 4, md: 5 },
                py: 1.75,
                fontSize: '1rem',
                fontWeight: 600,
                borderColor: 'grey.300',
                color: 'text.primary',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'rgba(37, 99, 235, 0.04)',
                },
              }}
            >
              Log In
            </Button>
          </Stack>

          {/* Trust indicators */}
          <Box
            sx={{
              mt: 6,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: { xs: 2, md: 4 },
            }}
          >
            {['Free to join', 'No minimum payout', 'Unlimited referrals'].map(
              (item) => (
                <Box
                  key={item}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <CheckCircle sx={{ fontSize: 18, color: 'success.main' }} />
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'text.secondary',
                      fontWeight: 500,
                    }}
                  >
                    {item}
                  </Typography>
                </Box>
              ),
            )}
          </Box>
        </MotionBox>
      </Container>
    </Box>
  )
}

// Transition Wave Component
function TransitionWave() {
  return (
    <Box
      sx={{
        position: 'relative',
        height: { xs: 60, md: 80 },
        bgcolor: 'white',
        overflow: 'hidden',
        mt: -1,
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '100%',
          background: 'linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%)',
        }}
      />
      <svg
        viewBox="0 0 1440 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: 'auto',
        }}
        preserveAspectRatio="none"
      >
        <path
          d="M0 40C240 80 480 0 720 40C960 80 1200 0 1440 40V80H0V40Z"
          fill="white"
        />
        <path
          d="M0 50C240 70 480 30 720 50C960 70 1200 30 1440 50V80H0V50Z"
          fill="rgba(37, 99, 235, 0.03)"
        />
      </svg>
    </Box>
  )
}

// How It Works Section
function HowItWorksSection() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <Box
      component="section"
      sx={{
        py: { xs: 8, md: 12 },
        bgcolor: 'white',
      }}
    >
      <Container maxWidth="lg">
        <MotionBox
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.6 }}
          sx={{ textAlign: 'center', mb: 8 }}
        >
          <Typography
            variant="h2"
            sx={{
              fontWeight: 700,
              color: 'secondary.main',
              mb: 2,
            }}
          >
            How It Works
          </Typography>
          <Typography
            sx={{
              color: 'text.secondary',
              fontSize: '1.125rem',
              maxWidth: 600,
              mx: 'auto',
            }}
          >
            Start earning in three simple steps
          </Typography>
        </MotionBox>

        <Grid container spacing={4}>
          {steps.map((step, index) => (
            <Grid size={{ xs: 12, md: 4 }} key={step.number}>
              <MotionBox
                initial={{ opacity: 0, y: 40 }}
                animate={
                  isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }
                }
                transition={{ duration: 0.6, delay: index * 0.15 }}
                sx={{ height: '100%' }}
              >
                <Box
                  sx={{
                    position: 'relative',
                    textAlign: 'center',
                    p: 4,
                    borderRadius: 4,
                    bgcolor: 'grey.50',
                    border: '1px solid',
                    borderColor: 'grey.100',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 20px 50px rgba(0, 0, 0, 0.08)',
                      borderColor: 'primary.light',
                    },
                  }}
                >
                  {/* Step Number */}
                  <Typography
                    sx={{
                      position: 'absolute',
                      top: 16,
                      left: 20,
                      fontSize: '0.875rem',
                      fontWeight: 800,
                      color: 'primary.main',
                      opacity: 0.5,
                    }}
                  >
                    {step.number}
                  </Typography>

                  {/* Icon */}
                  <Box
                    sx={{
                      width: 80,
                      height: 80,
                      mx: 'auto',
                      mb: 3,
                      borderRadius: '50%',
                      bgcolor: 'primary.main',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 10px 30px rgba(37, 99, 235, 0.3)',
                    }}
                  >
                    {step.icon}
                  </Box>

                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 700,
                      color: 'secondary.main',
                      mb: 1.5,
                    }}
                  >
                    {step.title}
                  </Typography>

                  <Typography
                    sx={{
                      color: 'text.secondary',
                      fontSize: '0.9375rem',
                      lineHeight: 1.7,
                    }}
                  >
                    {step.description}
                  </Typography>
                </Box>
              </MotionBox>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  )
}

// Why Join Section (Benefits)
function WhyJoinSection() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <Box
      component="section"
      sx={{
        py: { xs: 8, md: 12 },
        bgcolor: 'grey.50',
      }}
    >
      <Container maxWidth="lg">
        <MotionBox
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.6 }}
          sx={{ textAlign: 'center', mb: 8 }}
        >
          <Typography
            variant="h2"
            sx={{
              fontWeight: 700,
              color: 'secondary.main',
              mb: 2,
            }}
          >
            Why Join Our Referral Program?
          </Typography>
          <Typography
            sx={{
              color: 'text.secondary',
              fontSize: '1.125rem',
              maxWidth: 600,
              mx: 'auto',
            }}
          >
            Unlock rewarding benefits when you partner with us
          </Typography>
        </MotionBox>

        <Grid container spacing={3}>
          {benefits.map((benefit, index) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={benefit.title}>
              <MotionBox
                initial={{ opacity: 0, y: 40 }}
                animate={
                  isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }
                }
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Box
                  sx={{
                    height: '100%',
                    p: 4,
                    borderRadius: 3,
                    bgcolor: 'white',
                    border: '1px solid',
                    borderColor: benefit.highlighted
                      ? 'primary.main'
                      : 'grey.200',
                    boxShadow: benefit.highlighted
                      ? '0 10px 40px rgba(37, 99, 235, 0.15)'
                      : '0 4px 20px rgba(0, 0, 0, 0.03)',
                    position: 'relative',
                    overflow: 'hidden',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 15px 40px rgba(0, 0, 0, 0.1)',
                    },
                  }}
                >
                  {benefit.highlighted && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 12,
                        right: -30,
                        px: 4,
                        py: 0.5,
                        bgcolor: 'success.main',
                        color: 'white',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        transform: 'rotate(45deg)',
                        textTransform: 'uppercase',
                      }}
                    >
                      Deal
                    </Box>
                  )}

                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      mb: 2,
                      borderRadius: 2,
                      bgcolor: benefit.highlighted
                        ? 'primary.main'
                        : 'grey.100',
                      color: benefit.highlighted ? 'white' : 'primary.main',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {benefit.icon}
                  </Box>

                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      color: 'secondary.main',
                      mb: 1,
                    }}
                  >
                    {benefit.title}
                  </Typography>

                  <Typography
                    sx={{
                      color: 'text.secondary',
                      fontSize: '0.9375rem',
                      lineHeight: 1.6,
                    }}
                  >
                    {benefit.description}
                  </Typography>
                </Box>
              </MotionBox>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  )
}

// Dashboard Preview Section
function DashboardPreviewSection() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <Box
      component="section"
      sx={{
        py: { xs: 8, md: 12 },
        bgcolor: 'white',
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={6} alignItems="center">
          <Grid size={{ xs: 12, md: 5 }}>
            <MotionBox
              ref={ref}
              initial={{ opacity: 0, x: -40 }}
              animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -40 }}
              transition={{ duration: 0.7 }}
            >
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 700,
                  color: 'secondary.main',
                  mb: 3,
                }}
              >
                Track Your Earnings with Our{' '}
                <Box component="span" sx={{ color: 'primary.main' }}>
                  Referral Dashboard
                </Box>
              </Typography>

              <Typography
                sx={{
                  color: 'text.secondary',
                  fontSize: '1.0625rem',
                  lineHeight: 1.8,
                  mb: 4,
                }}
              >
                Monitor your referral performance in real-time with our
                intuitive dashboard. Track conversions, view earnings, and
                optimize your referral strategy.
              </Typography>

              <Stack spacing={2}>
                {[
                  { icon: <TrendingUp />, text: 'Real-time referral tracking' },
                  { icon: <ShowChart />, text: 'Detailed earnings analytics' },
                  { icon: <People />, text: 'Conversion rate insights' },
                ].map((item) => (
                  <Box
                    key={item.text}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                    }}
                  >
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 2,
                        bgcolor: 'grey.100',
                        color: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {item.icon}
                    </Box>
                    <Typography
                      sx={{
                        fontWeight: 500,
                        color: 'text.primary',
                      }}
                    >
                      {item.text}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </MotionBox>
          </Grid>

          <Grid size={{ xs: 12, md: 7 }}>
            <MotionBox
              initial={{ opacity: 0, x: 40 }}
              animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 40 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              {/* Dashboard Mockup */}
              <Box
                sx={{
                  borderRadius: 4,
                  overflow: 'hidden',
                  boxShadow: '0 25px 80px rgba(0, 0, 0, 0.12)',
                  bgcolor: 'white',
                  border: '1px solid',
                  borderColor: 'grey.200',
                }}
              >
                {/* Browser Header */}
                <Box
                  sx={{
                    height: 44,
                    bgcolor: 'grey.100',
                    display: 'flex',
                    alignItems: 'center',
                    px: 2,
                    gap: 1,
                    borderBottom: '1px solid',
                    borderColor: 'grey.200',
                  }}
                >
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      bgcolor: '#FF5F57',
                    }}
                  />
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      bgcolor: '#FEBC2E',
                    }}
                  />
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      bgcolor: '#28C840',
                    }}
                  />
                  <Box
                    sx={{
                      ml: 2,
                      flex: 1,
                      height: 28,
                      borderRadius: 1,
                      bgcolor: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      px: 2,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '0.75rem',
                        color: 'text.secondary',
                      }}
                    >
                      dashboard.myvipass.com/referrals
                    </Typography>
                  </Box>
                </Box>

                {/* Dashboard Content */}
                <Box sx={{ p: 3 }}>
                  {/* Stats Row */}
                  <Grid container spacing={2} sx={{ mb: 3 }}>
                    {[
                      {
                        label: 'Total Referrals',
                        value: '247',
                        change: '+12%',
                        color: 'primary.main',
                      },
                      {
                        label: 'Conversions',
                        value: '68',
                        change: '+8%',
                        color: 'success.main',
                      },
                      {
                        label: 'Earnings',
                        value: '$2,450',
                        change: '+23%',
                        color: 'warning.main',
                      },
                      {
                        label: 'Pending',
                        value: '$340',
                        change: '',
                        color: 'info.main',
                      },
                    ].map((stat) => (
                      <Grid size={{ xs: 6, sm: 3 }} key={stat.label}>
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: 2,
                            bgcolor: 'grey.50',
                            border: '1px solid',
                            borderColor: 'grey.100',
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: '0.75rem',
                              color: 'text.secondary',
                              mb: 0.5,
                            }}
                          >
                            {stat.label}
                          </Typography>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'baseline',
                              gap: 1,
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: '1.25rem',
                                fontWeight: 700,
                                color: stat.color,
                              }}
                            >
                              {stat.value}
                            </Typography>
                            {stat.change && (
                              <Typography
                                sx={{
                                  fontSize: '0.7rem',
                                  color: 'success.main',
                                  fontWeight: 600,
                                }}
                              >
                                {stat.change}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>

                  {/* Chart Placeholder */}
                  <Box
                    sx={{
                      height: 160,
                      borderRadius: 2,
                      bgcolor: 'grey.50',
                      border: '1px solid',
                      borderColor: 'grey.100',
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'center',
                      p: 2,
                      gap: 1,
                    }}
                  >
                    {[40, 65, 45, 80, 55, 70, 90, 60, 75, 85, 95, 70].map(
                      (height, i) => (
                        <MotionBox
                          key={i}
                          initial={{ height: 0 }}
                          animate={
                            isInView ? { height: `${height}%` } : { height: 0 }
                          }
                          transition={{ duration: 0.5, delay: i * 0.05 }}
                          sx={{
                            flex: 1,
                            maxWidth: 24,
                            borderRadius: 1,
                            bgcolor:
                              i === 10 ? 'primary.main' : 'primary.light',
                            opacity: i === 10 ? 1 : 0.6,
                          }}
                        />
                      ),
                    )}
                  </Box>
                </Box>
              </Box>
            </MotionBox>
          </Grid>
        </Grid>
      </Container>
    </Box>
  )
}

// FAQ Section
function FAQSection() {
  const [expanded, setExpanded] = useState<string | false>('panel0')
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  const handleChange =
    (panel: string) => (_event: React.SyntheticEvent, isExpanded: boolean) => {
      setExpanded(isExpanded ? panel : false)
    }

  return (
    <Box
      component="section"
      sx={{
        py: { xs: 8, md: 12 },
        bgcolor: 'grey.50',
      }}
    >
      <Container maxWidth="md">
        <MotionBox
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.6 }}
          sx={{ textAlign: 'center', mb: 6 }}
        >
          <Typography
            variant="h2"
            sx={{
              fontWeight: 700,
              color: 'secondary.main',
              mb: 2,
            }}
          >
            Frequently Asked Questions
          </Typography>
          <Typography
            sx={{
              color: 'text.secondary',
              fontSize: '1.0625rem',
            }}
          >
            Everything you need to know about our referral program
          </Typography>
        </MotionBox>

        <Box>
          {faqItems.map((item, index) => (
            <MotionBox
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
            >
              <Accordion
                expanded={expanded === `panel${index}`}
                onChange={handleChange(`panel${index}`)}
                sx={{
                  mb: 1.5,
                  borderRadius: '12px !important',
                  border: '1px solid',
                  borderColor:
                    expanded === `panel${index}` ? 'primary.light' : 'grey.200',
                  boxShadow: 'none',
                  bgcolor: 'white',
                  '&:before': { display: 'none' },
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                }}
              >
                <AccordionSummary
                  expandIcon={
                    <ExpandMore
                      sx={{
                        color:
                          expanded === `panel${index}`
                            ? 'primary.main'
                            : 'text.secondary',
                      }}
                    />
                  }
                  sx={{
                    px: 3,
                    py: 1,
                    '& .MuiAccordionSummary-content': {
                      my: 1.5,
                    },
                  }}
                >
                  <Typography
                    sx={{
                      fontWeight: 600,
                      color:
                        expanded === `panel${index}`
                          ? 'primary.main'
                          : 'secondary.main',
                      fontSize: '0.9375rem',
                    }}
                  >
                    {item.question}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails
                  sx={{
                    px: 3,
                    pb: 3,
                    pt: 0,
                  }}
                >
                  <Typography
                    sx={{
                      color: 'text.secondary',
                      lineHeight: 1.7,
                      fontSize: '0.9375rem',
                    }}
                  >
                    {item.answer}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            </MotionBox>
          ))}
        </Box>

        {/* Additional Help */}
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          sx={{
            textAlign: 'center',
            mt: 5,
            p: 4,
            borderRadius: 3,
            bgcolor: 'white',
            border: '1px solid',
            borderColor: 'grey.200',
          }}
        >
          <Typography
            sx={{
              fontWeight: 600,
              color: 'secondary.main',
              mb: 1,
            }}
          >
            Have more questions?
          </Typography>
          <Typography sx={{ color: 'text.secondary', mb: 2 }}>
            If you have more questions, you can reach out to us at
          </Typography>
          <Link
            href="mailto:support@myvipass.com"
            sx={{
              color: 'primary.main',
              fontWeight: 600,
              fontSize: '1.0625rem',
              textDecoration: 'none',
              '&:hover': {
                textDecoration: 'underline',
              },
            }}
          >
            support@myvipass.com
          </Link>
        </MotionBox>
      </Container>
    </Box>
  )
}

// Final CTA Section
function FinalCTASection() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <Box
      component="section"
      sx={{
        py: { xs: 8, md: 10 },
        position: 'relative',
        overflow: 'hidden',
        backgroundImage: 'url(/background.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <Container maxWidth="md" sx={{ position: 'relative' }}>
        <MotionBox
          ref={ref}
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.7 }}
          sx={{ textAlign: 'center' }}
        >
          <Typography
            variant="h2"
            sx={{
              color: 'white',
              fontWeight: 700,
              mb: 2,
              lineHeight: 1.2,
              fontSize: { xs: '1.75rem', sm: '2rem', md: '2.5rem' },
            }}
          >
            Ready to Start Earning?
          </Typography>

          <Typography
            sx={{
              color: 'rgba(255, 255, 255, 0.9)',
              fontSize: '1.125rem',
              mb: 4,
              maxWidth: 500,
              mx: 'auto',
            }}
          >
            Join our referral program today and earn 20% recurring commission on
            every successful referral
          </Typography>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            justifyContent="center"
            alignItems="center"
          >
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForward />}
              sx={{
                px: { xs: 3, md: 4 },
                py: 1.5,
                fontSize: '0.9375rem',
                fontWeight: 600,
                bgcolor: 'white',
                color: 'primary.main',
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)',
                '&:hover': {
                  bgcolor: 'white',
                  boxShadow: '0 12px 40px rgba(0, 0, 0, 0.3)',
                  transform: 'translateY(-2px)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              Apply Now
            </Button>
          </Stack>

          <Typography
            sx={{
              mt: 3,
              color: 'rgba(255, 255, 255, 0.8)',
              fontSize: '0.875rem',
            }}
          >
            Already a partner?{' '}
            <Link
              href="#"
              sx={{
                color: 'white',
                fontWeight: 600,
                textDecoration: 'underline',
                '&:hover': {
                  textDecoration: 'none',
                },
              }}
            >
              Log in
            </Link>
          </Typography>
        </MotionBox>
      </Container>
    </Box>
  )
}

// Main ReferralPage Component
export default function ReferralPage() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />

      <Box component="main" sx={{ flex: 1 }}>
        <HeroSection />
        <TransitionWave />
        <HowItWorksSection />
        <WhyJoinSection />
        <DashboardPreviewSection />
        <FAQSection />
        <FinalCTASection />
      </Box>

      <Footer />
    </Box>
  )
}
