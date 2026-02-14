import React from 'react'
import { Box, Typography, Paper, Link } from '@mui/material'
import { LocationOn, Email } from '@mui/icons-material'
import { VisitorLayout } from '../components/VisitorLayout'

// ============================================================================
// STYLES
// ============================================================================

const styles = {
  pageContainer: {
    backgroundColor: '#f8f9fa',
    padding: { xs: '16px', sm: '24px', md: '32px' },
    minHeight: 'calc(100vh - 64px)',
  },
  header: {
    maxWidth: '800px',
    margin: '0 auto 32px',
  },
  headerTitle: {
    fontWeight: 700,
    fontSize: { xs: '1.75rem', md: '2rem' },
    color: '#1a1a2e',
    letterSpacing: '-0.02em',
    fontFamily: '"Inter", sans-serif',
  },
  headerSubtitle: {
    fontSize: '0.95rem',
    color: '#6b7280',
    marginTop: '4px',
    fontFamily: '"Inter", sans-serif',
  },
  card: {
    maxWidth: '800px',
    margin: '0 auto',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    overflow: 'hidden',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  cardHeader: {
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    padding: { xs: '24px', md: '32px' },
    color: '#fff',
  },
  cardContent: {
    padding: { xs: '24px', md: '32px' },
    backgroundColor: '#fff',
  },
}

// ============================================================================
// COMPONENT
// ============================================================================

const UpcomingAffiliatePage: React.FC = () => {
  return (
    <VisitorLayout>
      <Box sx={styles.pageContainer}>
        {/* Header */}
        <Box sx={styles.header}>
          <Typography sx={styles.headerTitle}>Affiliate Marketing Program</Typography>
          <Typography sx={styles.headerSubtitle}>
            Partner with us and earn commissions
          </Typography>
        </Box>

        {/* Main Content Card */}
        <Paper elevation={0} sx={styles.card}>
          {/* Card Header */}
          <Box sx={styles.cardHeader}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <LocationOn sx={{ fontSize: 32 }} />
              <Typography sx={{ fontSize: '1.5rem', fontWeight: 700 }}>
                Coming Soon to Your Area
              </Typography>
            </Box>
            <Typography sx={{ opacity: 0.9, fontSize: '0.95rem' }}>
              We're expanding our affiliate program to more locations
            </Typography>
          </Box>

          {/* Card Content */}
          <Box sx={styles.cardContent}>
            <Typography
              sx={{
                fontSize: '1.1rem',
                color: '#374151',
                lineHeight: 1.7,
                textAlign: 'center',
                fontFamily: '"Inter", sans-serif',
                mb: 3,
              }}
            >
              Our affiliate marketing program is only available in some specific
              locations. To learn more or join, please contact{' '}
              <Link
                href="mailto:support@myvipass.com"
                sx={{
                  color: '#10b981',
                  fontWeight: 600,
                  textDecoration: 'none',
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                }}
              >
                support@myvipass.com
              </Link>
            </Typography>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
                padding: '16px 24px',
                backgroundColor: '#f0fdf4',
                borderRadius: '12px',
                border: '1px solid #bbf7d0',
              }}
            >
              <Email sx={{ color: '#10b981', fontSize: 20 }} />
              <Link
                href="mailto:support@myvipass.com"
                sx={{
                  color: '#059669',
                  fontWeight: 600,
                  fontSize: '1rem',
                  textDecoration: 'none',
                  fontFamily: '"Inter", sans-serif',
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                }}
              >
                support@myvipass.com
              </Link>
            </Box>
          </Box>
        </Paper>
      </Box>
    </VisitorLayout>
  )
}

export default UpcomingAffiliatePage
