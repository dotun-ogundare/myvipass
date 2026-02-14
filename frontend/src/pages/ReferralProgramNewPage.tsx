import React from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Typography,
  Paper,
  Alert,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  CircularProgress,
} from '@mui/material'
import {
  CardGiftcard,
  CheckCircle,
  EmojiEvents,
  GroupAdd,
  Loyalty,
} from '@mui/icons-material'
import { VisitorLayout } from '../components/VisitorLayout'
import { accountService } from '../services/accountService'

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
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: { xs: '24px', md: '32px' },
    color: '#fff',
  },
  cardContent: {
    padding: { xs: '24px', md: '32px' },
    backgroundColor: '#fff',
  },
  benefitItem: {
    py: 1.5,
    px: 0,
  },
  benefitIcon: {
    minWidth: 48,
    '& .MuiSvgIcon-root': {
      color: '#667eea',
      fontSize: 28,
    },
  },
  benefitTitle: {
    fontWeight: 600,
    color: '#1a1a2e',
    fontSize: '1rem',
    fontFamily: '"Inter", sans-serif',
  },
  benefitDescription: {
    color: '#6b7280',
    fontSize: '0.875rem',
    fontFamily: '"Inter", sans-serif',
  },
  subscribeButton: {
    mt: 4,
    py: 1.5,
    px: 4,
    fontSize: '1rem',
    fontWeight: 600,
    borderRadius: '12px',
    textTransform: 'none',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    boxShadow: '0 4px 14px rgba(102, 126, 234, 0.4)',
    '&:hover': {
      boxShadow: '0 6px 20px rgba(102, 126, 234, 0.5)',
    },
  },
}

// ============================================================================
// BENEFITS DATA
// ============================================================================

const benefits = [
  {
    icon: <CardGiftcard />,
    title: 'Earn Rewards',
    description:
      'Get exclusive rewards for every friend who joins using your referral code.',
  },
  {
    icon: <EmojiEvents />,
    title: 'Unlock Achievements',
    description: 'Reach milestones and unlock special badges and perks.',
  },
  {
    icon: <GroupAdd />,
    title: 'Build Your Network',
    description: 'Grow your Vipass network and track your referral success.',
  },
  {
    icon: <Loyalty />,
    title: 'Exclusive Benefits',
    description:
      'Access special features and priority support as a referral program member.',
  },
]

// ============================================================================
// COMPONENT - For new users who need to subscribe
// ============================================================================

const ReferralProgramNewPage: React.FC = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const subscribeMutation = useMutation({
    mutationFn: () => accountService.subscribeToReferralProgram(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['referralStatus'] })
      // Navigate to existing page after successful subscription
      navigate('/referral-program-existing')
    },
  })

  const handleSubscribe = () => {
    subscribeMutation.mutate()
  }

  return (
    <VisitorLayout>
      <Box sx={styles.pageContainer}>
        {/* Header */}
        <Box sx={styles.header}>
          <Typography sx={styles.headerTitle}>Referral Program</Typography>
          <Typography sx={styles.headerSubtitle}>
            Join our referral program and start earning rewards today!
          </Typography>
        </Box>

        {/* Main Content Card */}
        <Paper elevation={0} sx={styles.card}>
          {/* Card Header */}
          <Box sx={styles.cardHeader}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <CardGiftcard sx={{ fontSize: 32 }} />
              <Typography sx={{ fontSize: '1.5rem', fontWeight: 700 }}>
                Join the Referral Program
              </Typography>
            </Box>
            <Typography sx={{ opacity: 0.9, fontSize: '0.95rem' }}>
              Subscribe to get your unique referral code and start earning
              rewards!
            </Typography>
          </Box>

          {/* Card Content */}
          <Box sx={styles.cardContent}>
            {subscribeMutation.isError && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: '8px' }}>
                Failed to subscribe. Please try again.
              </Alert>
            )}

            <Typography
              sx={{
                fontSize: '1.1rem',
                fontWeight: 600,
                color: '#1a1a2e',
                mb: 2,
                fontFamily: '"Inter", sans-serif',
              }}
            >
              Program Benefits
            </Typography>

            <List disablePadding>
              {benefits.map((benefit, index) => (
                <ListItem key={index} sx={styles.benefitItem} disableGutters>
                  <ListItemIcon sx={styles.benefitIcon}>
                    {benefit.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Typography sx={styles.benefitTitle}>
                        {benefit.title}
                      </Typography>
                    }
                    secondary={
                      <Typography sx={styles.benefitDescription}>
                        {benefit.description}
                      </Typography>
                    }
                  />
                  <CheckCircle sx={{ color: '#22c55e', fontSize: 20, ml: 1 }} />
                </ListItem>
              ))}
            </List>

            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <Button
                variant="contained"
                size="large"
                onClick={handleSubscribe}
                disabled={subscribeMutation.isPending}
                sx={styles.subscribeButton}
              >
                {subscribeMutation.isPending ? (
                  <>
                    <CircularProgress size={20} sx={{ color: '#fff', mr: 1 }} />
                    Subscribing...
                  </>
                ) : (
                  'Subscribe Now'
                )}
              </Button>
            </Box>
          </Box>
        </Paper>
      </Box>
    </VisitorLayout>
  )
}

export default ReferralProgramNewPage
