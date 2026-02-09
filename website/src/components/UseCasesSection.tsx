import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
} from '@mui/material'
import {
  TheaterComedy,
  AccountBalance,
  Stars,
  Groups,
  Business,
  Home,
  School,
  Apartment,
  QueuePlayNext,
} from '@mui/icons-material'
import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

const MotionBox = motion.create(Box)
const MotionCard = motion.create(Card)

const useCases = [
  {
    icon: <TheaterComedy sx={{ fontSize: 36 }} />,
    title: 'Entertainment',
    subtitle: 'Paid events & shows',
    color: '#8B5CF6',
  },
  {
    icon: <AccountBalance sx={{ fontSize: 36 }} />,
    title: 'Embassy',
    subtitle: 'Appointment management',
    color: '#0EA5E9',
  },
  {
    icon: <Stars sx={{ fontSize: 36 }} />,
    title: 'VIP Functions',
    subtitle: 'Exclusive access control',
    color: '#F59E0B',
  },
  {
    icon: <Groups sx={{ fontSize: 36 }} />,
    title: 'Conferences & Events',
    subtitle: 'Large-scale gatherings',
    color: '#10B981',
  },
  {
    icon: <Business sx={{ fontSize: 36 }} />,
    title: 'Government Facility',
    subtitle: 'Access control',
    color: '#EF4444',
  },
  {
    icon: <Home sx={{ fontSize: 36 }} />,
    title: 'Residential Areas',
    subtitle: 'Invitation-only estates',
    color: '#6366F1',
  },
  {
    icon: <School sx={{ fontSize: 36 }} />,
    title: 'Schools & Institutions',
    subtitle: 'Campus security',
    color: '#EC4899',
  },
  {
    icon: <Apartment sx={{ fontSize: 36 }} />,
    title: 'Private Facilities',
    subtitle: 'Corporate offices',
    color: '#14B8A6',
  },
  {
    icon: <QueuePlayNext sx={{ fontSize: 36 }} />,
    title: 'Queue Management',
    subtitle: 'Public services',
    color: '#F97316',
  },
]

interface UseCaseCardProps {
  useCase: (typeof useCases)[0]
  index: number
}

function UseCaseCard({ useCase, index }: UseCaseCardProps) {
  return (
    <MotionCard
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      whileHover={{ y: -8 }}
      sx={{
        height: '100%',
        borderRadius: 4,
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        border: '1px solid',
        borderColor: 'grey.100',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        transition: 'all 0.3s ease',
        '&:hover': {
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.12)',
          borderColor: 'transparent',
          '& .icon-box': {
            transform: 'scale(1.1)',
            bgcolor: useCase.color,
            color: 'white',
          },
          '& .card-bg': {
            opacity: 1,
          },
        },
      }}
    >
      {/* Background gradient on hover */}
      <Box
        className="card-bg"
        sx={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(135deg, ${useCase.color}08 0%, ${useCase.color}03 100%)`,
          opacity: 0,
          transition: 'opacity 0.3s ease',
        }}
      />

      <CardContent
        sx={{
          p: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Box
          className="icon-box"
          sx={{
            width: 72,
            height: 72,
            borderRadius: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: `${useCase.color}15`,
            color: useCase.color,
            mb: 3,
            transition: 'all 0.3s ease',
          }}
        >
          {useCase.icon}
        </Box>

        <Typography
          variant="h5"
          sx={{
            fontWeight: 600,
            color: 'secondary.main',
            mb: 1,
          }}
        >
          {useCase.title}
        </Typography>

        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            lineHeight: 1.6,
          }}
        >
          {useCase.subtitle}
        </Typography>
      </CardContent>
    </MotionCard>
  )
}

export default function UseCasesSection() {
  const headerRef = useRef(null)
  const headerInView = useInView(headerRef, { once: true, margin: '-100px' })

  return (
    <Box
      component="section"
      id="use-cases"
      sx={{
        py: { xs: 10, md: 16 },
        bgcolor: 'grey.50',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background decoration */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 800,
          height: 800,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(37, 99, 235, 0.03) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative' }}>
        {/* Section Header */}
        <MotionBox
          ref={headerRef}
          initial={{ opacity: 0, y: 30 }}
          animate={headerInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.6 }}
          sx={{ textAlign: 'center', mb: { xs: 6, md: 10 } }}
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
            Applications
          </Typography>
          <Typography
            variant="h2"
            sx={{
              mb: 3,
              fontWeight: 700,
              color: 'secondary.main',
            }}
          >
            Use Cases for Nearly Every Sector and Industry
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: 'text.secondary',
              fontSize: '1.125rem',
              maxWidth: 600,
              mx: 'auto',
            }}
          >
            From corporate offices to residential communities, our platform
            adapts to meet your unique access management needs.
          </Typography>
        </MotionBox>

        {/* Use Case Cards Grid */}
        <Grid container spacing={3}>
          {useCases.map((useCase, index) => (
            <Grid key={useCase.title} size={{ xs: 12, sm: 6, md: 4 }}>
              <UseCaseCard useCase={useCase} index={index} />
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  )
}
