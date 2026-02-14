import React, { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Box, CircularProgress, Typography } from '@mui/material'
import { VisitorLayout } from '../components/VisitorLayout'
import { accountService } from '../services/accountService'

// ============================================================================
// COMPONENT - Router that checks referral status and redirects
// ============================================================================

const ReferralProgramRouter: React.FC = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // Invalidate any cached referral status when component mounts
  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ['referralStatus'] })
  }, [queryClient])

  const {
    data: referralResponse,
    isError,
    isSuccess,
    isFetching,
  } = useQuery({
    queryKey: ['referralStatus'],
    queryFn: () => accountService.getReferralStatus(),
    staleTime: 0,
    gcTime: 0, // Don't cache at all
    refetchOnMount: 'always',
  })

  useEffect(() => {
    // Don't redirect while still fetching fresh data
    if (isFetching) {
      console.log('[ReferralProgramRouter] Still fetching, waiting...')
      return
    }

    if (isSuccess && referralResponse) {
      // Log the full response to debug
      console.log(
        '[ReferralProgramRouter] Full response:',
        JSON.stringify(referralResponse, null, 2),
      )

      const referralCode = referralResponse.data

      console.log('[ReferralProgramRouter] Referral status:', {
        referralCode,
        typeOfCode: typeof referralCode,
        hasCode: referralCode != null && String(referralCode).trim() !== '',
      })

      // Check if user has a referral code (non-null and non-empty string)
      if (referralCode != null && String(referralCode).trim() !== '') {
        // User is subscribed - redirect to existing page
        console.log('[ReferralProgramRouter] Redirecting to existing page')
        navigate('/referral-program-existing', { replace: true })
      } else {
        // User is not subscribed - redirect to new page
        console.log('[ReferralProgramRouter] Redirecting to new page')
        navigate('/referral-program-new', { replace: true })
      }
    }
  }, [isSuccess, referralResponse, navigate, isFetching])

  useEffect(() => {
    if (isError) {
      // On error, default to new page
      console.error('[ReferralProgramRouter] Error fetching referral status')
      navigate('/referral-program-new', { replace: true })
    }
  }, [isError, navigate])

  // Show loading while checking
  return (
    <VisitorLayout>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 'calc(100vh - 64px)',
          backgroundColor: '#f8f9fa',
          gap: 2,
        }}
      >
        <CircularProgress sx={{ color: '#667eea' }} />
        <Typography
          sx={{
            color: '#6b7280',
            fontSize: '0.95rem',
            fontFamily: '"Inter", sans-serif',
          }}
        >
          Loading referral program...
        </Typography>
      </Box>
    </VisitorLayout>
  )
}

export default ReferralProgramRouter
