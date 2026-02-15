import { Box, Container, Typography, Button, Stack } from '@mui/material'
import {
  PlayArrow,
  Shield,
  CalendarMonth,
  Groups,
  QrCode,
  Assessment,
  Lock,
} from '@mui/icons-material'
import { motion } from 'framer-motion'
import WorkflowAnimation from './WorkflowAnimation'

const MotionBox = motion.create(Box)

const benefitIcons = [
  { icon: <Shield sx={{ fontSize: 28 }} />, label: 'Secure Access' },
  { icon: <CalendarMonth sx={{ fontSize: 28 }} />, label: 'Easy Scheduling' },
  { icon: <Groups sx={{ fontSize: 28 }} />, label: 'Guest Management' },
  { icon: <QrCode sx={{ fontSize: 28 }} />, label: 'QR Verification' },
  { icon: <Assessment sx={{ fontSize: 28 }} />, label: 'Real-time Logs' },
  { icon: <Lock sx={{ fontSize: 28 }} />, label: 'Data Privacy' },
]

export default function HeroSection() {
  return (
    <Box
      component="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        pt: { xs: 8, md: 12 },
        pb: { xs: 6, md: 10 },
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
          left: -100,
          width: 400,
          height: 400,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(37, 99, 235, 0.03) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <Container maxWidth="lg">
        <Box
          sx={{
            textAlign: 'center',
            maxWidth: 900,
            mx: 'auto',
          }}
        >
          {/* Main Headline */}
          <MotionBox
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Typography
              variant="h1"
              component="h1"
              sx={{
                mb: 3,
                color: 'secondary.main',
                fontSize: {
                  xs: '2.5rem',
                  sm: '3rem',
                  md: '3.75rem',
                  lg: '4.25rem',
                },
                lineHeight: 1.1,
                fontWeight: 800,
                letterSpacing: '-0.02em',
              }}
            >
              Guest and Access Management{' '}
              <Box
                component="span"
                sx={{
                  color: '#5E82D8',
                }}
              >
                Made Simple!
              </Box>
            </Typography>
          </MotionBox>

          {/* Supporting paragraph */}
          <MotionBox
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Typography
              variant="h6"
              component="p"
              sx={{
                mb: 5,
                color: 'text.secondary',
                fontSize: { xs: '1rem', md: '1.25rem' },
                fontWeight: 400,
                lineHeight: 1.7,
                maxWidth: 720,
                mx: 'auto',
              }}
            >
              Whether for private functions, residential areas, or private
              offices, our solution makes it easy to manage invitations, verify
              guest access, and monitor access logs in real time.
            </Typography>
          </MotionBox>

          {/* CTA Buttons */}
          <MotionBox
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              justifyContent="center"
              alignItems="center"
              sx={{ mb: 6 }}
            >
              <Button
                variant="contained"
                size="large"
                href="/contact"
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
                Start a Free Trial
              </Button>
              <Button
                variant="outlined"
                size="large"
                href="/contact"
                startIcon={<PlayArrow />}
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
                Watch a Demo
              </Button>
            </Stack>
          </MotionBox>

          {/* Benefit Icons Row */}
          <MotionBox
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: { xs: 3, md: 5 },
                mb: 8,
              }}
            >
              {benefitIcons.map((benefit, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 3,
                      bgcolor: 'grey.100',
                      color: 'primary.main',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        bgcolor: 'primary.main',
                        color: 'white',
                        transform: 'translateY(-4px)',
                        boxShadow: '0 12px 24px rgba(37, 99, 235, 0.3)',
                      },
                    }}
                  >
                    {benefit.icon}
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'text.secondary',
                      fontWeight: 500,
                      fontSize: '0.8rem',
                    }}
                  >
                    {benefit.label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </MotionBox>

          {/* Workflow Animation */}
          <MotionBox
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <Box
              sx={{
                position: 'relative',
                width: '100%',
                maxWidth: 1000,
                mx: 'auto',
                aspectRatio: '16/9',
                borderRadius: 4,
                overflow: 'hidden',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
                border: '1px solid',
                borderColor: 'grey.200',
              }}
            >
              <WorkflowAnimation />
            </Box>
          </MotionBox>
        </Box>
      </Container>
    </Box>
  )
}
