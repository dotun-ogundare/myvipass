import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box,
  Typography,
  Button,
  Paper,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Pagination,
} from '@mui/material'
import {
  Share,
  ContentCopy,
  CheckCircle,
  People,
  CardGiftcard,
  TrendingUp,
  Celebration,
  PersonAdd,
} from '@mui/icons-material'
import { VisitorLayout } from '../components/VisitorLayout'
import { accountService } from '../services/accountService'
import { referralService } from '../services/referralService'
import { format } from 'date-fns'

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
  featureItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 2,
    marginBottom: 2,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  referralCodeBox: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    padding: '20px 24px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderRadius: '12px',
    marginTop: 3,
  },
  referralCode: {
    fontSize: '1.75rem',
    fontWeight: 700,
    color: '#fff',
    letterSpacing: '0.1em',
    fontFamily: '"JetBrains Mono", monospace',
  },
}

// ============================================================================
// COMPONENT
// ============================================================================

const ReferralProgramPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [copySuccess, setCopySuccess] = useState(false)
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [page, setPage] = useState(1)
  const pageSize = 10

  // Fetch referral status
  const {
    data: referralResponse,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['referralStatus'],
    queryFn: () => accountService.getReferralStatus(),
    staleTime: 0, // Always fetch fresh data
    refetchOnMount: 'always', // Refetch when component mounts
  })

  // Debug logging
  console.log('Referral API Response:', referralResponse)
  console.log('Referral Code:', referralResponse?.data)

  // Check for valid referral code (not null, undefined, or empty string)
  const referralCode = referralResponse?.data
  const isSubscribed = !!(referralCode && referralCode.trim() !== '')

  // Fetch referrals (only when subscribed)
  const { data: referralsResponse, isLoading: isLoadingReferrals } = useQuery({
    queryKey: ['myReferrals', page],
    queryFn: () => referralService.getMyReferrals(page - 1, pageSize),
    enabled: isSubscribed,
  })

  const referrals = referralsResponse?.data?.content || []
  const totalPages = referralsResponse?.data?.totalPages || 0
  const totalReferrals = referralsResponse?.data?.totalElements || 0

  // Subscribe mutation
  const subscribeMutation = useMutation({
    mutationFn: () => accountService.subscribeToReferralProgram(),
    onSuccess: () => {
      // Invalidate both queries to refresh the page with new referral code
      queryClient.invalidateQueries({ queryKey: ['referralStatus'] })
      queryClient.invalidateQueries({ queryKey: ['myReferrals'] })
      // Reset to first page
      setPage(1)
    },
  })

  const handleCopyCode = async () => {
    if (referralCode) {
      try {
        await navigator.clipboard.writeText(referralCode)
        setCopySuccess(true)
        setSnackbarOpen(true)
        setTimeout(() => setCopySuccess(false), 2000)
      } catch (err) {
        console.error('Failed to copy:', err)
      }
    }
  }

  const handleSubscribe = () => {
    subscribeMutation.mutate()
  }

  if (isLoading) {
    return (
      <VisitorLayout>
        <Box
          sx={{
            ...styles.pageContainer,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <CircularProgress sx={{ color: '#667eea' }} />
        </Box>
      </VisitorLayout>
    )
  }

  if (error) {
    return (
      <VisitorLayout>
        <Box sx={styles.pageContainer}>
          <Alert severity="error" sx={{ maxWidth: 600, margin: '0 auto' }}>
            Failed to load referral program status. Please try again later.
          </Alert>
        </Box>
      </VisitorLayout>
    )
  }

  return (
    <VisitorLayout>
      <Box sx={styles.pageContainer}>
        {/* Header */}
        <Box sx={styles.header}>
          <Typography sx={styles.headerTitle}>Referral Program</Typography>
          <Typography sx={styles.headerSubtitle}>
            {isSubscribed
              ? 'Share your code and earn rewards for every friend who joins!'
              : 'Join our referral program and start earning rewards'}
          </Typography>
        </Box>

        {/* Main Content Card */}
        <Paper elevation={0} sx={styles.card}>
          {/* Card Header */}
          <Box sx={styles.cardHeader}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Share sx={{ fontSize: 32 }} />
              <Typography sx={{ fontSize: '1.5rem', fontWeight: 700 }}>
                {isSubscribed
                  ? 'Your Referral Code'
                  : 'Invite Friends, Earn Rewards'}
              </Typography>
            </Box>
            <Typography sx={{ opacity: 0.9, fontSize: '0.95rem' }}>
              {isSubscribed
                ? 'Share this code with friends and family. When they sign up using your code, you both earn rewards!'
                : 'Join our referral program today and get a unique code to share with others.'}
            </Typography>
          </Box>

          {/* Card Content */}
          <Box sx={styles.cardContent}>
            {isSubscribed ? (
              // Subscribed View - Show Code and Referrals Table
              <>
                {/* Clear Referral Code Heading */}
                <Typography
                  sx={{
                    fontSize: { xs: '1.25rem', md: '1.5rem' },
                    fontWeight: 700,
                    color: '#1a1a2e',
                    textAlign: 'center',
                    mb: 2,
                    fontFamily: '"Inter", sans-serif',
                  }}
                >
                  Your Referral Code is{' '}
                  <Box
                    component="span"
                    sx={{
                      color: '#667eea',
                      fontFamily: '"JetBrains Mono", monospace',
                      letterSpacing: '0.05em',
                    }}
                  >
                    {referralCode}
                  </Box>
                </Typography>

                <Box sx={styles.referralCodeBox}>
                  <Typography sx={styles.referralCode}>
                    {referralCode}
                  </Typography>
                  <Tooltip title={copySuccess ? 'Copied!' : 'Copy code'}>
                    <IconButton
                      onClick={handleCopyCode}
                      sx={{
                        color: '#fff',
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        '&:hover': {
                          backgroundColor: 'rgba(255,255,255,0.3)',
                        },
                      }}
                    >
                      {copySuccess ? <CheckCircle /> : <ContentCopy />}
                    </IconButton>
                  </Tooltip>
                </Box>

                {/* Referrals Table Section */}
                <Box sx={{ mt: 5 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      mb: 3,
                    }}
                  >
                    <People sx={{ color: '#667eea', fontSize: 24 }} />
                    <Typography
                      sx={{
                        fontSize: '1.1rem',
                        fontWeight: 600,
                        color: '#1a1a2e',
                        fontFamily: '"Inter", sans-serif',
                      }}
                    >
                      Your Referrals
                    </Typography>
                    <Chip
                      label={`${totalReferrals} total`}
                      size="small"
                      sx={{
                        backgroundColor: '#eef2ff',
                        color: '#667eea',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                      }}
                    />
                  </Box>

                  {isLoadingReferrals ? (
                    <Box
                      sx={{ display: 'flex', justifyContent: 'center', py: 4 }}
                    >
                      <CircularProgress size={32} sx={{ color: '#667eea' }} />
                    </Box>
                  ) : referrals.length === 0 ? (
                    <Box
                      sx={{
                        textAlign: 'center',
                        py: 6,
                        backgroundColor: '#f9fafb',
                        borderRadius: '12px',
                        border: '1px dashed #e5e7eb',
                      }}
                    >
                      <PersonAdd
                        sx={{ fontSize: 48, color: '#d1d5db', mb: 2 }}
                      />
                      <Typography
                        sx={{
                          color: '#6b7280',
                          fontSize: '0.95rem',
                          fontFamily: '"Inter", sans-serif',
                        }}
                      >
                        No referrals yet. Share your code to get started!
                      </Typography>
                    </Box>
                  ) : (
                    <>
                      <TableContainer
                        sx={{
                          borderRadius: '12px',
                          border: '1px solid #e5e7eb',
                          backgroundColor: '#fff',
                        }}
                      >
                        <Table>
                          <TableHead>
                            <TableRow sx={{ backgroundColor: '#f9fafb' }}>
                              <TableCell
                                sx={{
                                  fontWeight: 600,
                                  color: '#374151',
                                  fontSize: '0.85rem',
                                  fontFamily: '"Inter", sans-serif',
                                }}
                              >
                                Name
                              </TableCell>
                              <TableCell
                                sx={{
                                  fontWeight: 600,
                                  color: '#374151',
                                  fontSize: '0.85rem',
                                  fontFamily: '"Inter", sans-serif',
                                }}
                              >
                                Email
                              </TableCell>
                              <TableCell
                                sx={{
                                  fontWeight: 600,
                                  color: '#374151',
                                  fontSize: '0.85rem',
                                  fontFamily: '"Inter", sans-serif',
                                }}
                              >
                                Joined Date
                              </TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {referrals.map((referral) => (
                              <TableRow
                                key={referral.id}
                                sx={{
                                  '&:hover': { backgroundColor: '#f9fafb' },
                                  '&:last-child td': { borderBottom: 0 },
                                }}
                              >
                                <TableCell
                                  sx={{
                                    fontWeight: 500,
                                    color: '#1a1a2e',
                                    fontSize: '0.9rem',
                                    fontFamily: '"Inter", sans-serif',
                                  }}
                                >
                                  {referral.inviteeName || 'N/A'}
                                </TableCell>
                                <TableCell
                                  sx={{
                                    color: '#6b7280',
                                    fontSize: '0.875rem',
                                    fontFamily: '"Inter", sans-serif',
                                  }}
                                >
                                  {referral.inviteeEmail}
                                </TableCell>
                                <TableCell
                                  sx={{
                                    color: '#6b7280',
                                    fontSize: '0.875rem',
                                    fontFamily: '"Inter", sans-serif',
                                  }}
                                >
                                  {format(
                                    new Date(referral.referredAt),
                                    'MMM dd, yyyy',
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>

                      {totalPages > 1 && (
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            mt: 3,
                          }}
                        >
                          <Pagination
                            count={totalPages}
                            page={page}
                            onChange={(_, value) => setPage(value)}
                            color="primary"
                            sx={{
                              '& .MuiPaginationItem-root': {
                                fontFamily: '"Inter", sans-serif',
                              },
                              '& .Mui-selected': {
                                backgroundColor: '#667eea !important',
                              },
                            }}
                          />
                        </Box>
                      )}
                    </>
                  )}
                </Box>
              </>
            ) : (
              // Not Subscribed View - Show Benefits & Subscribe Button
              <>
                <Typography
                  sx={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    color: '#1a1a2e',
                    mb: 3,
                    fontFamily: '"Inter", sans-serif',
                  }}
                >
                  Why join our referral program?
                </Typography>

                <Box sx={styles.featureItem}>
                  <Box
                    sx={{ ...styles.featureIcon, backgroundColor: '#eef2ff' }}
                  >
                    <CardGiftcard sx={{ color: '#667eea', fontSize: 20 }} />
                  </Box>
                  <Box>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        color: '#1a1a2e',
                        fontSize: '0.95rem',
                      }}
                    >
                      Exclusive Rewards
                    </Typography>
                    <Typography sx={{ color: '#6b7280', fontSize: '0.875rem' }}>
                      Earn special rewards for every friend who joins using your
                      referral code.
                    </Typography>
                  </Box>
                </Box>

                <Box sx={styles.featureItem}>
                  <Box
                    sx={{ ...styles.featureIcon, backgroundColor: '#fef3c7' }}
                  >
                    <TrendingUp sx={{ color: '#d97706', fontSize: 20 }} />
                  </Box>
                  <Box>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        color: '#1a1a2e',
                        fontSize: '0.95rem',
                      }}
                    >
                      Unlimited Referrals
                    </Typography>
                    <Typography sx={{ color: '#6b7280', fontSize: '0.875rem' }}>
                      There's no limit to how many friends you can invite. More
                      referrals means more rewards!
                    </Typography>
                  </Box>
                </Box>

                <Box sx={styles.featureItem}>
                  <Box
                    sx={{ ...styles.featureIcon, backgroundColor: '#d1fae5' }}
                  >
                    <Celebration sx={{ color: '#059669', fontSize: 20 }} />
                  </Box>
                  <Box>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        color: '#1a1a2e',
                        fontSize: '0.95rem',
                      }}
                    >
                      Easy to Share
                    </Typography>
                    <Typography sx={{ color: '#6b7280', fontSize: '0.875rem' }}>
                      Get a simple, memorable code that you can share anywhere,
                      anytime.
                    </Typography>
                  </Box>
                </Box>

                {subscribeMutation.isError && (
                  <Alert severity="error" sx={{ mt: 3, borderRadius: '10px' }}>
                    {(subscribeMutation.error as any)?.response?.data
                      ?.message || 'Failed to subscribe. Please try again.'}
                  </Alert>
                )}

                <Button
                  variant="contained"
                  size="large"
                  onClick={handleSubscribe}
                  disabled={subscribeMutation.isPending}
                  sx={{
                    mt: 4,
                    width: '100%',
                    py: 1.5,
                    borderRadius: '12px',
                    fontSize: '1rem',
                    fontWeight: 600,
                    textTransform: 'none',
                    background:
                      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    boxShadow: '0 4px 14px rgba(102, 126, 234, 0.4)',
                    '&:hover': {
                      background:
                        'linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%)',
                      boxShadow: '0 6px 20px rgba(102, 126, 234, 0.5)',
                    },
                    '&:disabled': {
                      background: '#e5e7eb',
                    },
                  }}
                >
                  {subscribeMutation.isPending ? (
                    <CircularProgress size={24} sx={{ color: '#fff' }} />
                  ) : (
                    'Subscribe to Referral Program'
                  )}
                </Button>
              </>
            )}
          </Box>
        </Paper>

        {/* Snackbar for copy confirmation */}
        <Snackbar
          open={snackbarOpen}
          autoHideDuration={2000}
          onClose={() => setSnackbarOpen(false)}
          message="Referral code copied to clipboard!"
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        />
      </Box>
    </VisitorLayout>
  )
}

export default ReferralProgramPage
