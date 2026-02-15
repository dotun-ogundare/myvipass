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
  Dialog,
  DialogContent,
  IconButton,
} from '@mui/material'
import {
  ExpandMore,
  PersonAdd,
  Share,
  CheckCircle,
  ArrowForward,
  TrendingUp,
  AccountBalanceWallet,
  VerifiedUser,
  Speed,
  Visibility,
  ContentPaste,
  ThumbUp,
  MonetizationOn,
  CardGiftcard,
  Security,
  Insights,
  Assignment,
  Facebook,
  Twitter,
  LinkedIn,
  Instagram,
  Close,
  Email,
  RocketLaunch,
} from '@mui/icons-material'
import { motion, useInView } from 'framer-motion'
import { Header, Footer } from '../components'

const MotionBox = motion.create(Box)

// FAQ Data
const faqItems = [
  {
    question: 'What is the MyVIPASS Affiliate Program?',
    answer:
      'Our affiliate program rewards you for sharing MyVIPASS news and updates on your social media platforms. You earn credit points based on your engagement and compliance, which can be redeemed for services or cashed out.',
  },
  {
    question: 'How do I join the program?',
    answer:
      'Simply sign up through our affiliate portal and submit your active social media profile links. Once your application is reviewed and approved by our team, you can start sharing and earning.',
  },
  {
    question: 'What content can I share?',
    answer:
      'Only officially approved MyVIPASS content counts toward your earnings. After approval, you will receive access to our content library with ready-to-share posts, announcements, and updates.',
  },
  {
    question: 'How are credit points calculated?',
    answer:
      'Credit points are calculated based on verified shares, engagement metrics (likes, comments, shares), and compliance with our content guidelines. We track and validate your activity.',
  },
  {
    question: 'What can I do with my credit points?',
    answer:
      'You can redeem credit points for MyVIPASS services at discounted rates or request a cash payout to your preferred payment method once you reach the minimum threshold.',
  },
  {
    question: 'How do I request a payout?',
    answer:
      'Log into your MyVIPASS account, navigate to the Affiliate Dashboard, and click "Request Payout." Payouts are processed within 7-14 business days after verification.',
  },
  {
    question: 'What are the eligibility requirements?',
    answer:
      'You must have an active social media presence with genuine followers. We verify account authenticity and engagement quality to maintain program integrity.',
  },
  {
    question: 'What happens if I share unapproved content?',
    answer:
      'Only approved content earns credit points. Sharing unapproved content or engaging in fraudulent activity may result in disqualification from the program.',
  },
]

// How It Works Steps
const steps = [
  {
    number: '01',
    icon: <PersonAdd sx={{ fontSize: 36 }} />,
    title: 'Sign Up',
    description:
      'Create your affiliate account and submit your social media profile links for verification',
  },
  {
    number: '02',
    icon: <VerifiedUser sx={{ fontSize: 36 }} />,
    title: 'Get Approved',
    description:
      'Our team reviews your application and grants access to official MyVIPASS content',
  },
  {
    number: '03',
    icon: <Share sx={{ fontSize: 36 }} />,
    title: 'Share Content',
    description:
      'Post approved MyVIPASS news and updates on your social media platforms',
  },
  {
    number: '04',
    icon: <TrendingUp sx={{ fontSize: 36 }} />,
    title: 'Earn Points',
    description:
      'Accumulate credit points based on your engagement and compliance metrics',
  },
  {
    number: '05',
    icon: <AccountBalanceWallet sx={{ fontSize: 36 }} />,
    title: 'Redeem or Cash Out',
    description:
      'Use points for MyVIPASS services or request a payout to your account',
  },
]

// Benefits Data
const benefits = [
  {
    icon: <CardGiftcard sx={{ fontSize: 32 }} />,
    title: 'Credit Points for Shares',
    description:
      'Earn points for every verified share across your social platforms',
  },
  {
    icon: <MonetizationOn sx={{ fontSize: 32 }} />,
    title: 'Cash Payouts',
    description:
      'Convert your credit points to real money with flexible payout options',
  },
  {
    icon: <ContentPaste sx={{ fontSize: 32 }} />,
    title: 'Ready-to-Share Content',
    description:
      'Access professionally crafted posts and updates ready for sharing',
  },
  {
    icon: <Insights sx={{ fontSize: 32 }} />,
    title: 'Real-time Analytics',
    description:
      'Track your performance, engagement, and earnings in real-time',
  },
  {
    icon: <Security sx={{ fontSize: 32 }} />,
    title: 'Fair & Transparent',
    description:
      'Clear guidelines and dedicated human review ensure fair rewards',
  },
  {
    icon: <Speed sx={{ fontSize: 32 }} />,
    title: 'Quick Redemption',
    description:
      'Redeem points for services or request payouts with minimal wait time',
  },
]

// Eligibility Items
const eligibilityItems = [
  {
    icon: <Visibility />,
    title: 'Active Social Presence',
    description:
      'Maintain active accounts on at least one major social platform',
  },
  {
    icon: <ThumbUp />,
    title: 'Genuine Engagement',
    description: 'Have real followers with authentic engagement on your posts',
  },
  {
    icon: <Assignment />,
    title: 'Content Compliance',
    description: 'Share only approved MyVIPASS content to earn credit points',
  },
  {
    icon: <VerifiedUser />,
    title: 'Account Verification',
    description: 'Complete identity verification to protect program integrity',
  },
]

// Social platforms
const socialPlatforms = [
  { icon: <Facebook />, name: 'Facebook' },
  { icon: <Twitter />, name: 'Twitter/X' },
  { icon: <LinkedIn />, name: 'LinkedIn' },
  { icon: <Instagram />, name: 'Instagram' },
]

// Hero Section Component
function HeroSection({ onJoinClick }: { onJoinClick: () => void }) {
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
            <Share sx={{ fontSize: 18, color: 'primary.main' }} />
            <Typography
              sx={{
                fontSize: '0.875rem',
                fontWeight: 600,
                color: 'primary.main',
              }}
            >
              Affiliate Program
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
            Share.{' '}
            <Box
              component="span"
              sx={{
                color: '#5E82D8',
              }}
            >
              Engage.
            </Box>{' '}
            Earn.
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
              maxWidth: 650,
              mx: 'auto',
            }}
          >
            Turn your social media influence into rewards. Share MyVIPASS
            updates, earn credit points, and redeem them for services or{' '}
            <Box
              component="span"
              sx={{ color: 'success.main', fontWeight: 600 }}
            >
              cash payouts
            </Box>
          </Typography>

          {/* CTA Button */}
          <Button
            variant="contained"
            size="large"
            endIcon={<ArrowForward />}
            onClick={onJoinClick}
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
            Join the Affiliate Program
          </Button>

          {/* Social platforms */}
          <Box sx={{ mt: 6 }}>
            <Typography
              sx={{
                fontSize: '0.875rem',
                color: 'text.secondary',
                mb: 2,
              }}
            >
              Share on your favorite platforms
            </Typography>
            <Stack
              direction="row"
              spacing={2}
              justifyContent="center"
              sx={{ flexWrap: 'wrap', gap: 2 }}
            >
              {socialPlatforms.map((platform) => (
                <Box
                  key={platform.name}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    px: 2,
                    py: 1,
                    borderRadius: 2,
                    bgcolor: 'grey.100',
                    color: 'text.secondary',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      bgcolor: 'primary.main',
                      color: 'white',
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  {platform.icon}
                  <Typography sx={{ fontSize: '0.875rem', fontWeight: 500 }}>
                    {platform.name}
                  </Typography>
                </Box>
              ))}
            </Stack>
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
            Start earning in five simple steps
          </Typography>
        </MotionBox>

        {/* Steps Timeline */}
        <Box sx={{ position: 'relative' }}>
          {/* Connection Line - Hidden on mobile */}
          <Box
            sx={{
              display: { xs: 'none', md: 'block' },
              position: 'absolute',
              top: 60,
              left: '10%',
              right: '10%',
              height: 2,
              bgcolor: 'grey.200',
              zIndex: 0,
            }}
          />

          <Grid container spacing={3} justifyContent="center">
            {steps.map((step, index) => (
              <Grid size={{ xs: 12, sm: 6, md: 2.4 }} key={step.number}>
                <MotionBox
                  initial={{ opacity: 0, y: 40 }}
                  animate={
                    isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }
                  }
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  {/* Step Circle */}
                  <Box
                    sx={{
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      bgcolor: 'primary.main',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 2,
                      boxShadow: '0 10px 30px rgba(37, 99, 235, 0.3)',
                      position: 'relative',
                    }}
                  >
                    {step.icon}
                    {/* Step Number Badge */}
                    <Box
                      sx={{
                        position: 'absolute',
                        top: -8,
                        right: -8,
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        bgcolor: 'white',
                        color: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                      }}
                    >
                      {step.number}
                    </Box>
                  </Box>

                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      color: 'secondary.main',
                      mb: 1,
                      fontSize: '1rem',
                    }}
                  >
                    {step.title}
                  </Typography>

                  <Typography
                    sx={{
                      color: 'text.secondary',
                      fontSize: '0.875rem',
                      lineHeight: 1.6,
                      maxWidth: 200,
                    }}
                  >
                    {step.description}
                  </Typography>
                </MotionBox>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
    </Box>
  )
}

// Rewards & Benefits Section
function RewardsSection() {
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
            Rewards & Benefits
          </Typography>
          <Typography
            sx={{
              color: 'text.secondary',
              fontSize: '1.125rem',
              maxWidth: 600,
              mx: 'auto',
            }}
          >
            Unlock valuable rewards for your social engagement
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
                    borderColor: 'grey.200',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 15px 40px rgba(0, 0, 0, 0.1)',
                      borderColor: 'primary.light',
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      mb: 2,
                      borderRadius: 2,
                      bgcolor: 'grey.100',
                      color: 'primary.main',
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
                Your{' '}
                <Box component="span" sx={{ color: 'primary.main' }}>
                  Affiliate Dashboard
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
                Log into your MyVIPASS account to access your personalized
                affiliate dashboard. Track your performance, view your credit
                points, and manage your rewards all in one place.
              </Typography>

              <Stack spacing={2}>
                {[
                  { icon: <TrendingUp />, text: 'Track engagement metrics' },
                  {
                    icon: <AccountBalanceWallet />,
                    text: 'View credit balance & history',
                  },
                  { icon: <MonetizationOn />, text: 'Request payouts easily' },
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
                      dashboard.myvipass.com/affiliate
                    </Typography>
                  </Box>
                </Box>

                {/* Dashboard Content */}
                <Box sx={{ p: 3 }}>
                  {/* Stats Row */}
                  <Grid container spacing={2} sx={{ mb: 3 }}>
                    {[
                      {
                        label: 'Credit Points',
                        value: '3,450',
                        icon: <CardGiftcard sx={{ fontSize: 18 }} />,
                        color: 'primary.main',
                      },
                      {
                        label: 'Total Shares',
                        value: '126',
                        icon: <Share sx={{ fontSize: 18 }} />,
                        color: 'success.main',
                      },
                      {
                        label: 'Engagement Rate',
                        value: '8.4%',
                        icon: <TrendingUp sx={{ fontSize: 18 }} />,
                        color: 'warning.main',
                      },
                      {
                        label: 'Available Payout',
                        value: '$172',
                        icon: <MonetizationOn sx={{ fontSize: 18 }} />,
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
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5,
                              mb: 0.5,
                            }}
                          >
                            <Box sx={{ color: stat.color }}>{stat.icon}</Box>
                            <Typography
                              sx={{
                                fontSize: '0.7rem',
                                color: 'text.secondary',
                              }}
                            >
                              {stat.label}
                            </Typography>
                          </Box>
                          <Typography
                            sx={{
                              fontSize: '1.25rem',
                              fontWeight: 700,
                              color: stat.color,
                            }}
                          >
                            {stat.value}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>

                  {/* Recent Activity */}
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
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        color: 'secondary.main',
                        mb: 2,
                      }}
                    >
                      Recent Activity
                    </Typography>
                    <Stack spacing={1.5}>
                      {[
                        { platform: 'LinkedIn', points: '+25', time: '2h ago' },
                        {
                          platform: 'Twitter/X',
                          points: '+15',
                          time: '5h ago',
                        },
                        { platform: 'Facebook', points: '+20', time: '1d ago' },
                      ].map((activity, i) => (
                        <Box
                          key={i}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            py: 1,
                            borderBottom: i < 2 ? '1px solid' : 'none',
                            borderColor: 'grey.200',
                          }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                            }}
                          >
                            <CheckCircle
                              sx={{ fontSize: 16, color: 'success.main' }}
                            />
                            <Typography
                              sx={{ fontSize: '0.8rem', color: 'text.primary' }}
                            >
                              Shared on {activity.platform}
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 2,
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                color: 'success.main',
                              }}
                            >
                              {activity.points}
                            </Typography>
                            <Typography
                              sx={{
                                fontSize: '0.7rem',
                                color: 'text.secondary',
                              }}
                            >
                              {activity.time}
                            </Typography>
                          </Box>
                        </Box>
                      ))}
                    </Stack>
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

// Eligibility & Compliance Section
function EligibilitySection() {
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
        <Grid container spacing={6} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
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
                Eligibility &{' '}
                <Box component="span" sx={{ color: 'primary.main' }}>
                  Compliance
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
                We maintain a fair and transparent program for all participants.
                Our dedicated team manually verifies engagement authenticity and
                ensures rewards are distributed fairly. Once confirmed, each
                affiliate account is assigned a personal manager for support.
              </Typography>

              <Box
                sx={{
                  p: 3,
                  borderRadius: 2,
                  bgcolor: 'rgba(37, 99, 235, 0.05)',
                  border: '1px solid rgba(37, 99, 235, 0.15)',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    mb: 1,
                  }}
                >
                  <Security sx={{ color: 'primary.main' }} />
                  <Typography sx={{ fontWeight: 600, color: 'secondary.main' }}>
                    Anti-Fraud Protection
                  </Typography>
                </Box>
                <Typography
                  sx={{ fontSize: '0.9rem', color: 'text.secondary' }}
                >
                  Our systems automatically detect and prevent fraudulent
                  activity, fake engagement, and bot interactions to protect
                  program integrity.
                </Typography>
              </Box>
            </MotionBox>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <MotionBox
              initial={{ opacity: 0, x: 40 }}
              animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 40 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              <Grid container spacing={2}>
                {eligibilityItems.map((item, index) => (
                  <Grid size={{ xs: 12, sm: 6 }} key={item.title}>
                    <MotionBox
                      initial={{ opacity: 0, y: 20 }}
                      animate={
                        isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
                      }
                      transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                    >
                      <Box
                        sx={{
                          p: 3,
                          borderRadius: 2,
                          bgcolor: 'white',
                          border: '1px solid',
                          borderColor: 'grey.200',
                          height: '100%',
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
                            mb: 2,
                          }}
                        >
                          {item.icon}
                        </Box>
                        <Typography
                          sx={{
                            fontWeight: 600,
                            color: 'secondary.main',
                            mb: 0.5,
                            fontSize: '0.9375rem',
                          }}
                        >
                          {item.title}
                        </Typography>
                        <Typography
                          sx={{
                            color: 'text.secondary',
                            fontSize: '0.8125rem',
                            lineHeight: 1.6,
                          }}
                        >
                          {item.description}
                        </Typography>
                      </Box>
                    </MotionBox>
                  </Grid>
                ))}
              </Grid>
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
        bgcolor: 'white',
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
            Everything you need to know about our affiliate program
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
            bgcolor: 'grey.50',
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
            Contact our affiliate support team for assistance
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
function FinalCTASection({ onJoinClick }: { onJoinClick: () => void }) {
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
            Join our affiliate program today and turn your social media presence
            into real rewards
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
              onClick={onJoinClick}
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
              Join the Affiliate Program
            </Button>
          </Stack>

          <Typography
            sx={{
              mt: 3,
              color: 'rgba(255, 255, 255, 0.8)',
              fontSize: '0.875rem',
            }}
          >
            Already an affiliate?{' '}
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
              Log in to your dashboard
            </Link>
          </Typography>
        </MotionBox>
      </Container>
    </Box>
  )
}

// Coming Soon Modal Component
function ComingSoonModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          borderRadius: 3,
          maxWidth: 440,
          mx: 2,
          p: 0,
          overflow: 'visible',
        },
      }}
    >
      <IconButton
        onClick={onClose}
        sx={{
          position: 'absolute',
          top: 12,
          right: 12,
          color: 'text.secondary',
        }}
      >
        <Close />
      </IconButton>
      <DialogContent sx={{ textAlign: 'center', py: 5, px: 4 }}>
        <RocketLaunch
          sx={{ fontSize: 56, color: 'primary.main', opacity: 0.2, mb: 2 }}
        />
        <Typography
          variant="h5"
          sx={{ fontWeight: 700, color: 'secondary.main', mb: 1.5 }}
        >
          Coming Soon
        </Typography>
        <Typography
          sx={{
            color: 'text.secondary',
            fontSize: '0.95rem',
            lineHeight: 1.7,
            mb: 3,
          }}
        >
          Our Affiliate Program is not yet available in all locations. We are
          actively working to expand and will announce availability as new
          regions are added.
        </Typography>
        <Typography
          sx={{
            color: 'text.secondary',
            fontSize: '0.9rem',
            mb: 2.5,
          }}
        >
          For more information, please reach out to our marketing team:
        </Typography>
        <Button
          variant="contained"
          startIcon={<Email />}
          href="mailto:marketing@myvipass.com"
          sx={{
            px: 3.5,
            py: 1.25,
            fontWeight: 700,
            fontSize: '0.9rem',
            borderRadius: '10px',
            textTransform: 'none',
            backgroundImage: 'url(/background.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)',
            '&:hover': {
              boxShadow: '0 6px 20px rgba(37, 99, 235, 0.4)',
            },
          }}
        >
          marketing@myvipass.com
        </Button>
      </DialogContent>
    </Dialog>
  )
}

// Main AffiliatePage Component
export default function AffiliatePage() {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />

      <Box component="main" sx={{ flex: 1 }}>
        <HeroSection onJoinClick={() => setModalOpen(true)} />
        <TransitionWave />
        <HowItWorksSection />
        <RewardsSection />
        <DashboardPreviewSection />
        <EligibilitySection />
        <FAQSection />
        <FinalCTASection onJoinClick={() => setModalOpen(true)} />
      </Box>

      <ComingSoonModal open={modalOpen} onClose={() => setModalOpen(false)} />
      <Footer />
    </Box>
  )
}
