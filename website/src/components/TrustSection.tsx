import { Box, Container, Typography } from '@mui/material'
import { VerifiedUser, Public, Shield } from '@mui/icons-material'
import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

const MotionBox = motion.create(Box)

export default function TrustSection() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <Box
      component="section"
      id="trust"
      sx={{
        py: { xs: 12, md: 20 },
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
      }}
    >
      {/* Background decorations */}
      <Box
        sx={{
          position: 'absolute',
          top: '20%',
          right: '-10%',
          width: 400,
          height: 400,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(37, 99, 235, 0.15) 0%, transparent 70%)',
          filter: 'blur(60px)',
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: '10%',
          left: '-5%',
          width: 300,
          height: 300,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(99, 102, 241, 0.1) 0%, transparent 70%)',
          filter: 'blur(40px)',
          pointerEvents: 'none',
        }}
      />

      {/* Grid pattern overlay */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.02) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
          pointerEvents: 'none',
        }}
      />

      <Container maxWidth="md" sx={{ position: 'relative' }}>
        <MotionBox
          ref={ref}
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.8 }}
          sx={{ textAlign: 'center' }}
        >
          {/* Trust badges */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: 3,
              mb: 6,
            }}
          >
            {[
              { icon: <VerifiedUser />, label: 'Verified' },
              { icon: <Public />, label: 'Global' },
              { icon: <Shield />, label: 'Secure' },
            ].map((badge, index) => (
              <MotionBox
                key={badge.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={
                  isInView
                    ? { opacity: 1, scale: 1 }
                    : { opacity: 0, scale: 0.8 }
                }
                transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
              >
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'rgba(255, 255, 255, 0.05)',
                    color: 'primary.light',
                    border: '1px solid',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    '& svg': { fontSize: 28 },
                  }}
                >
                  {badge.icon}
                </Box>
              </MotionBox>
            ))}
          </Box>

          {/* Headline */}
          <Typography
            variant="overline"
            sx={{
              color: 'primary.light',
              fontWeight: 600,
              letterSpacing: 4,
              mb: 3,
              display: 'block',
              fontSize: '0.875rem',
            }}
          >
            TESTED AND TRUSTED WORLDWIDE
          </Typography>

          <Typography
            variant="h2"
            sx={{
              color: 'white',
              fontWeight: 700,
              mb: 4,
              lineHeight: 1.2,
              fontSize: { xs: '2rem', md: '2.75rem' },
            }}
          >
            Powering secure access for organizations across the globe
          </Typography>

          <Typography
            variant="body1"
            sx={{
              color: 'rgba(255, 255, 255, 0.7)',
              fontSize: { xs: '1rem', md: '1.25rem' },
              lineHeight: 1.8,
              maxWidth: 600,
              mx: 'auto',
              mb: 6,
            }}
          >
            Trusted worldwide for access management, we take a different
            approach by keeping our clients' identities confidential. Your
            security is our priority.
          </Typography>

          {/* Stats row */}
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: { xs: 4, md: 8 },
            }}
          >
            {[
              { value: '1M+', label: 'Access Created' },
              { value: '500+', label: 'Active Users' },
              { value: '13+', label: 'Countries' },
            ].map((stat, index) => (
              <MotionBox
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={
                  isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
                }
                transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                sx={{ textAlign: 'center' }}
              >
                <Typography
                  variant="h3"
                  sx={{
                    color: 'white',
                    fontWeight: 700,
                    fontSize: { xs: '2rem', md: '2.5rem' },
                    mb: 0.5,
                    background:
                      'linear-gradient(135deg, #60A5FA 0%, #A78BFA 100%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {stat.value}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.5)',
                    fontWeight: 500,
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                    fontSize: '0.75rem',
                  }}
                >
                  {stat.label}
                </Typography>
              </MotionBox>
            ))}
          </Box>
        </MotionBox>
      </Container>
    </Box>
  )
}
