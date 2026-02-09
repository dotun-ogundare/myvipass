import { Box, Container, Typography, Grid } from '@mui/material'
import {
  Description,
  VerifiedUser,
  Visibility,
  HistoryEdu,
} from '@mui/icons-material'
import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

const MotionBox = motion.create(Box)

const positioningPoints = [
  {
    icon: <Description sx={{ fontSize: 28 }} />,
    title: 'Eliminate paper-based visitor logs',
    description:
      'Go digital and reduce administrative overhead with automated record keeping.',
  },
  {
    icon: <VerifiedUser sx={{ fontSize: 28 }} />,
    title: 'Improve accountability and compliance',
    description:
      'Meet regulatory requirements with comprehensive audit trails.',
  },
  {
    icon: <Visibility sx={{ fontSize: 28 }} />,
    title: 'Monitor access in real time',
    description:
      'Get instant visibility into who is on your premises at any time.',
  },
  {
    icon: <HistoryEdu sx={{ fontSize: 28 }} />,
    title: 'Maintain auditable records effortlessly',
    description:
      'Access complete history with searchable logs and exportable reports.',
  },
]

export default function ProductPositioningSection() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <Box
      component="section"
      id="product"
      sx={{
        py: { xs: 10, md: 16 },
        bgcolor: 'background.default',
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={{ xs: 6, md: 10 }} alignItems="center">
          {/* Left side - Visual placeholder */}
          <Grid size={{ xs: 12, md: 6 }}>
            <MotionBox
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.7 }}
            >
              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '4/3',
                  borderRadius: 4,
                  overflow: 'hidden',
                  bgcolor: 'grey.100',
                  background:
                    'linear-gradient(145deg, #F8FAFC 0%, #E2E8F0 100%)',
                  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
                }}
              >
                {/* Mock visitor log transformation visual */}
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {/* Paper to digital transformation visual */}
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    {/* Paper icon */}
                    <Box
                      sx={{
                        width: 100,
                        height: 130,
                        bgcolor: 'white',
                        borderRadius: 2,
                        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
                        p: 2,
                        position: 'relative',
                        transform: 'rotate(-5deg)',
                      }}
                    >
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Box
                          key={i}
                          sx={{
                            height: 6,
                            width: `${80 - i * 10}%`,
                            bgcolor: 'grey.300',
                            borderRadius: 1,
                            mb: 1.5,
                          }}
                        />
                      ))}
                      {/* X mark */}
                      <Box
                        sx={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          color: 'error.main',
                          opacity: 0.3,
                        }}
                      >
                        <Description sx={{ fontSize: 60 }} />
                      </Box>
                    </Box>

                    {/* Arrow */}
                    <Box
                      sx={{
                        fontSize: 40,
                        color: 'primary.main',
                        fontWeight: 700,
                      }}
                    >
                      →
                    </Box>

                    {/* Digital icon */}
                    <Box
                      sx={{
                        width: 100,
                        height: 130,
                        bgcolor: 'primary.main',
                        borderRadius: 2,
                        boxShadow: '0 8px 30px rgba(37, 99, 235, 0.3)',
                        p: 2,
                        transform: 'rotate(5deg)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1,
                      }}
                    >
                      <Visibility sx={{ fontSize: 40, color: 'white' }} />
                      <Typography
                        sx={{
                          color: 'white',
                          fontSize: '0.625rem',
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: 1,
                        }}
                      >
                        Digital
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </MotionBox>
          </Grid>

          {/* Right side - Content */}
          <Grid size={{ xs: 12, md: 6 }}>
            <MotionBox
              ref={ref}
              initial={{ opacity: 0, x: 50 }}
              animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 50 }}
              transition={{ duration: 0.7 }}
            >
              <Typography
                variant="overline"
                sx={{
                  color: 'primary.main',
                  fontWeight: 600,
                  letterSpacing: 2,
                  mb: 2,
                  display: 'block',
                }}
              >
                Transform Your Operations
              </Typography>

              <Typography
                variant="h2"
                sx={{
                  mb: 4,
                  fontWeight: 700,
                  color: 'secondary.main',
                  lineHeight: 1.2,
                }}
              >
                Digitize your visitor register with our all-in-one access
                management solution
              </Typography>

              <Box sx={{ mt: 4 }}>
                {positioningPoints.map((point, index) => (
                  <MotionBox
                    key={point.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={
                      isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
                    }
                    transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                    sx={{
                      display: 'flex',
                      gap: 3,
                      mb: 3,
                      p: 2,
                      borderRadius: 2,
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        bgcolor: 'grey.50',
                      },
                    }}
                  >
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: 'primary.main',
                        color: 'white',
                        flexShrink: 0,
                      }}
                    >
                      {point.icon}
                    </Box>
                    <Box>
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 600,
                          color: 'secondary.main',
                          mb: 0.5,
                        }}
                      >
                        {point.title}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: 'text.secondary',
                          lineHeight: 1.6,
                        }}
                      >
                        {point.description}
                      </Typography>
                    </Box>
                  </MotionBox>
                ))}
              </Box>
            </MotionBox>
          </Grid>
        </Grid>
      </Container>
    </Box>
  )
}
