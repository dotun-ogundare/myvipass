import { Box, Container, Typography, Chip, Button } from '@mui/material'
import {
  Celebration,
  HomeWork,
  Security,
  CardGiftcard,
  SupportAgent,
  Email,
  HistoryEdu,
} from '@mui/icons-material'
import { motion } from 'framer-motion'
import { Header, Footer } from '../components'

const MotionBox = motion.create(Box)

interface UseCase {
  icon: React.ReactNode
  text: string
}

const useCases: UseCase[] = [
  {
    icon: <Celebration sx={{ fontSize: 24, color: 'primary.main' }} />,
    text: 'A paid conference where you need a single platform for people to buy tickets and receive access passes. You create accounts for administrators of your events, and you can track every activity from your dashboard.',
  },
  {
    icon: <HomeWork sx={{ fontSize: 24, color: 'primary.main' }} />,
    text: 'A residential estate where access is only permitted by invitations from residents and authorized staff. Every resident and authorized staff of the estate will have an account from where they can send invitation access to their visitors.',
  },
  {
    icon: <Security sx={{ fontSize: 24, color: 'primary.main' }} />,
    text: 'An access restricted zone such as private offices, or critical infrastructure areas where only authorized persons can issue access permits and there is need to track visitation history at any point in time.',
  },
  {
    icon: <CardGiftcard sx={{ fontSize: 24, color: 'primary.main' }} />,
    text: 'A private function where you need to send invitations and require invitees to confirm their participation ahead of the event. Those you invite will receive an invitation along with a link to confirm their participation by completing a short form. This form can be configured to collect vital information that aids your planning, such as the number of escorts and any food allergies. Thereafter, confirmed invitees will receive an access pass, which they can save to their Google Wallet, Apple Wallet, or our dedicated Vipass wallet. From your dashboard, you will be able to see how many invitations have been issued and how many have been confirmed as the event date approaches. After the event, you will have access to audit information such as the number of invitations sent, the number of confirmed attendees, and the number of people who actually attended.',
  },
  {
    icon: <SupportAgent sx={{ fontSize: 24, color: 'primary.main' }} />,
    text: 'A customer-facing environment, such as banks and utility service centers, where customer service teams handle a high volume of customers. Our efficient queue management system has put an end to the rowdy line of queues and the paper numbers. Our system works by establishing a live session between the customer service desk and the people waiting to get service. Customers can view their estimated waiting time on their phones and receive a prompt when it is their turn to be served. Our innovative solution adapts and caters effectively for waiting customers without phones.',
  },
]

export default function AboutPage() {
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
                  label="About Us"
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
                  variant="body1"
                  sx={{
                    color: 'text.secondary',
                    fontSize: { xs: '1.05rem', md: '1.2rem' },
                    fontWeight: 500,
                    mb: 2,
                  }}
                >
                  Hey there!
                </Typography>
              </MotionBox>

              <MotionBox
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <Typography
                  variant="h1"
                  component="h1"
                  sx={{
                    mb: 2.5,
                    color: 'secondary.main',
                    fontSize: {
                      xs: '2rem',
                      sm: '2.5rem',
                      md: '3rem',
                      lg: '3.25rem',
                    },
                    lineHeight: 1.15,
                    fontWeight: 800,
                    letterSpacing: '-0.02em',
                  }}
                >
                  We're all about making visitors and access management{' '}
                  <Box component="span" sx={{ color: '#5E82D8' }}>
                    easy
                  </Box>
                </Typography>
              </MotionBox>
            </Box>
          </Container>
        </Box>

        {/* Our Passion */}
        <Box
          component="section"
          sx={{
            py: { xs: 6, md: 8 },
            bgcolor: '#fff',
          }}
        >
          <Container maxWidth="md">
            <MotionBox
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              <Chip
                label="Our Passion"
                sx={{
                  mb: 3,
                  bgcolor: 'rgba(37, 99, 235, 0.08)',
                  color: 'primary.main',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  px: 1,
                  py: 2.2,
                  borderRadius: '16px',
                }}
              />

              <Typography
                variant="body1"
                sx={{
                  color: 'text.secondary',
                  fontSize: { xs: '0.95rem', md: '1.05rem' },
                  lineHeight: 1.85,
                  mb: 3,
                }}
              >
                Managing access to restricted areas, events and people can be
                challenging. In a manual process, visitor records and security
                logs become difficult to track while access approval processes
                are time-consuming. In today's world, where companies are
                rapidly adopting solutions that unclog workflow and accelerate
                operational performance, relying on paper logs or repetitive
                verification processes is no longer an option.
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: 'text.secondary',
                  fontSize: { xs: '0.95rem', md: '1.05rem' },
                  lineHeight: 1.85,
                  mb: 3,
                }}
              >
                That's where we come in. Our mission is to make access
                management simple and efficient by systematizing the entire
                access management lifecycle, from appointment issuance to access
                verification.
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: 'text.secondary',
                  fontSize: { xs: '0.95rem', md: '1.05rem' },
                  lineHeight: 1.85,
                }}
              >
                Our automated access control solution allows users to create
                visitation appointments, issue access passes, verify entries,
                and securely monitor access activity from one centralized
                platform with minimal effort and visual clarity. Our clients do
                not need special hardware like scanners or RFID/QR/NFC readers
                to use our access control solution. All your security control
                needs is to install our dedicated Vipass mobile app.
              </Typography>
            </MotionBox>
          </Container>
        </Box>

        {/* Use Cases */}
        <Box
          component="section"
          sx={{
            py: { xs: 6, md: 8 },
            background: 'linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%)',
          }}
        >
          <Container maxWidth="md">
            <MotionBox
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 700,
                  color: 'secondary.main',
                  mb: 1,
                  fontSize: { xs: '1.5rem', md: '1.85rem' },
                }}
              >
                You will find our solution useful in any of these scenarios
              </Typography>

              <Box
                sx={{
                  width: 48,
                  height: 4,
                  borderRadius: 2,
                  bgcolor: 'primary.main',
                  mb: 4,
                }}
              />
            </MotionBox>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {useCases.map((useCase, index) => (
                <MotionBox
                  key={index}
                  initial={{ opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.08 * index }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: { xs: 2, md: 3 },
                      py: { xs: 3, md: 3.5 },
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
                    {/* Number & Icon */}
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: 2.5,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: 'rgba(37, 99, 235, 0.07)',
                        flexShrink: 0,
                        mt: 0.5,
                      }}
                    >
                      {useCase.icon}
                    </Box>

                    {/* Text */}
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'text.secondary',
                        lineHeight: 1.8,
                        fontSize: { xs: '0.875rem', md: '0.925rem' },
                      }}
                    >
                      {useCase.text}
                    </Typography>
                  </Box>
                </MotionBox>
              ))}
            </Box>
          </Container>
        </Box>

        {/* Our Story */}
        <Box
          component="section"
          sx={{
            py: { xs: 6, md: 8 },
            bgcolor: '#fff',
          }}
        >
          <Container maxWidth="md">
            <MotionBox
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  mb: 3,
                }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2.5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'rgba(37, 99, 235, 0.07)',
                  }}
                >
                  <HistoryEdu sx={{ fontSize: 24, color: 'primary.main' }} />
                </Box>
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 700,
                    color: 'secondary.main',
                    fontSize: { xs: '1.5rem', md: '1.85rem' },
                  }}
                >
                  Our Story{' '}
                  <Box
                    component="span"
                    sx={{ color: '#5E82D8', fontWeight: 600 }}
                  >
                    since 2018
                  </Box>
                </Typography>
              </Box>

              <Typography
                variant="body1"
                sx={{
                  color: 'text.secondary',
                  fontSize: { xs: '0.95rem', md: '1.05rem' },
                  lineHeight: 1.85,
                  mb: 3,
                }}
              >
                We've been providing our users with simple solutions for
                managing access and visitation logs for events, residential
                areas or anywhere where access is granted only by invitation.
                Our solution can handle all forms of access and appointment
                management.
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: 'text.secondary',
                  fontSize: { xs: '0.95rem', md: '1.05rem' },
                  lineHeight: 1.85,
                }}
              >
                We work hard to keep our software up to date with the
                ever-changing Internet, and we're always looking for ways to
                improve the experience of our clients.
              </Typography>
            </MotionBox>
          </Container>
        </Box>

        {/* Contact CTA */}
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
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              <Box
                sx={{
                  textAlign: 'center',
                  py: { xs: 5, md: 6 },
                  px: { xs: 3, sm: 5, md: 6 },
                  borderRadius: 4,
                  background:
                    'linear-gradient(135deg, #FFFFFF 0%, #F1F5F9 100%)',
                  border: '1px solid',
                  borderColor: 'grey.200',
                  boxShadow: '0 4px 24px rgba(0, 0, 0, 0.04)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Decorative orbs */}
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

                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 700,
                    color: 'secondary.main',
                    mb: 2,
                    position: 'relative',
                    fontSize: { xs: '1.25rem', md: '1.5rem' },
                  }}
                >
                  Have any questions?
                </Typography>

                <Typography
                  variant="body1"
                  sx={{
                    color: 'text.secondary',
                    fontSize: { xs: '0.95rem', md: '1.05rem' },
                    lineHeight: 1.7,
                    mb: 4,
                    position: 'relative',
                  }}
                >
                  Contact us and we'll be happy to help.
                </Typography>

                <Button
                  variant="contained"
                  size="large"
                  startIcon={<Email />}
                  href="mailto:support@myvipass.com"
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
                    position: 'relative',
                    '&:hover': {
                      boxShadow: '0 12px 40px rgba(37, 99, 235, 0.4)',
                      transform: 'translateY(-2px)',
                    },
                    transition: 'all 0.3s ease',
                  }}
                >
                  support@myvipass.com
                </Button>
              </Box>
            </MotionBox>
          </Container>
        </Box>
      </Box>

      <Footer />
    </Box>
  )
}
