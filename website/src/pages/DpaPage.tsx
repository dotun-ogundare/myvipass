import { Box, Container, Typography, Button, Chip, Stack } from '@mui/material'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Shield, Description } from '@mui/icons-material'
import { Header, Footer } from '../components'

const MotionBox = motion.create(Box)

export default function DpaPage() {
  const navigate = useNavigate()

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
            pb: { xs: 8, md: 12 },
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
                  label="Legal"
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
                  Data Processing{' '}
                  <Box component="span" sx={{ color: '#5E82D8' }}>
                    Agreement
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
                    fontSize: { xs: '1rem', md: '1.15rem' },
                    lineHeight: 1.85,
                    maxWidth: 680,
                    mx: 'auto',
                    mt: 2,
                  }}
                >
                  At myVIPASS, we are committed to respecting and upholding data
                  privacy laws in every jurisdiction we operate. Our data
                  processing practices are governed by and fully detailed in our
                  Privacy Policy and Terms & Conditions.
                </Typography>
              </MotionBox>

              <MotionBox
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15 }}
              >
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={2}
                  justifyContent="center"
                  sx={{ mt: 5 }}
                >
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<Shield />}
                    onClick={() => navigate('/privacy')}
                    sx={{
                      px: 4,
                      py: 1.5,
                      fontWeight: 700,
                      fontSize: '0.95rem',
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
                    Privacy Policy
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    startIcon={<Description />}
                    onClick={() => navigate('/terms')}
                    sx={{
                      px: 4,
                      py: 1.5,
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      borderRadius: '10px',
                      textTransform: 'none',
                      borderWidth: 2,
                      borderColor: 'primary.main',
                      color: 'primary.main',
                      '&:hover': {
                        borderWidth: 2,
                        bgcolor: 'rgba(37, 99, 235, 0.04)',
                      },
                    }}
                  >
                    Terms & Conditions
                  </Button>
                </Stack>
              </MotionBox>
            </Box>
          </Container>
        </Box>
      </Box>

      <Footer />
    </Box>
  )
}
