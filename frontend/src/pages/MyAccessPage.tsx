import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Typography,
  Chip,
  Alert,
  Pagination,
  Skeleton,
  IconButton,
  Tooltip,
} from '@mui/material'
import { ModernLayout } from '../components/ModernLayout'
import { VisitorLayout } from '../components/VisitorLayout'
import {
  CalendarMonth,
  AccessTime,
  CheckCircle,
  Cancel,
  Schedule,
  HourglassEmpty,
  Logout,
  QrCode2,
  Replay,
  Business,
} from '@mui/icons-material'
import { appointmentService } from '../services/appointmentService'
import { useAuth } from '../contexts/AuthContext'
import type { Appointment, AppointmentStatus } from '../types'
import { format } from 'date-fns'
import QRCodeDisplay from '../components/QRCodeDisplay'

// ============================================================================
// CONSTANTS
// ============================================================================

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'

const getFullLogoUrl = (logoUrl: string | undefined | null): string | null => {
  if (!logoUrl) return null
  if (logoUrl.startsWith('http')) return logoUrl
  return `${API_BASE_URL}/uploads${logoUrl}`
}

// ============================================================================
// STYLES
// ============================================================================

const styles = {
  pageContainer: {
    minHeight: '100vh',
    backgroundColor: '#f8f9fa',
    padding: { xs: '16px', sm: '24px', md: '32px' },
  },
  pageContainerWithNav: {
    backgroundColor: '#f8f9fa',
    padding: { xs: '16px', sm: '24px', md: '32px' },
    minHeight: 'calc(100vh - 64px)',
  },
  header: {
    maxWidth: '1400px',
    margin: '0 auto 32px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: { xs: 'flex-start', sm: 'center' },
    flexDirection: { xs: 'column', sm: 'row' },
    gap: 2,
  },
  headerTitle: {
    fontWeight: 600,
    fontSize: { xs: '1.75rem', md: '2rem' },
    color: '#1a1a2e',
    letterSpacing: '-0.02em',
    fontFamily:
      '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  headerSubtitle: {
    fontSize: '0.95rem',
    color: '#6b7280',
    marginTop: '4px',
    fontFamily:
      '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  logoutButton: {
    color: '#6b7280',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '8px 16px',
    fontSize: '0.875rem',
    fontWeight: 500,
    textTransform: 'none' as const,
    backgroundColor: '#fff',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    cursor: 'pointer',
    '&:hover': {
      backgroundColor: '#fef2f2',
      borderColor: '#fecaca',
      color: '#dc2626',
    },
  },
  grid: {
    maxWidth: '1400px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      sm: 'repeat(2, 1fr)',
      lg: 'repeat(3, 1fr)',
    },
    gap: { xs: '16px', sm: '20px', md: '24px' },
  },
  emptyState: {
    maxWidth: '1400px',
    margin: '0 auto',
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: { xs: '48px 24px', md: '64px 48px' },
    textAlign: 'center' as const,
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
  },
  pagination: {
    maxWidth: '1400px',
    margin: '32px auto 0',
    display: 'flex',
    justifyContent: 'center',
  },
}

// ============================================================================
// CARD STYLES
// ============================================================================

const cardStyles = {
  container: {
    perspective: '1000px',
    height: '380px',
  },
  inner: (isFlipped: boolean) => ({
    position: 'relative' as const,
    width: '100%',
    height: '100%',
    transformStyle: 'preserve-3d' as const,
    transition: 'transform 0.4s ease-in-out',
    transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
  }),
  face: {
    position: 'absolute' as const,
    width: '100%',
    height: '100%',
    backfaceVisibility: 'hidden' as const,
    borderRadius: '14px',
    backgroundColor: '#fff',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
    overflow: 'hidden',
    transition: 'box-shadow 0.25s ease, transform 0.25s ease',
    cursor: 'pointer',
  },
  front: {
    display: 'flex',
    flexDirection: 'column' as const,
  },
  back: {
    transform: 'rotateY(180deg)',
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
  },
  hoverLift: {
    '&:hover': {
      boxShadow: '0 8px 25px rgba(0,0,0,0.08), 0 4px 10px rgba(0,0,0,0.04)',
      transform: 'translateY(-2px)',
    },
  },
}

// ============================================================================
// ACCESS PASS CARD COMPONENT
// ============================================================================

interface AccessPassCardProps {
  appointment: Appointment
  onFlip?: () => void
}

const AccessPassCard: React.FC<AccessPassCardProps> = ({ appointment }) => {
  const [isFlipped, setIsFlipped] = useState(false)

  const getStatusConfig = (status: AppointmentStatus) => {
    const configs: Record<
      AppointmentStatus,
      { color: string; bg: string; icon: React.ReactElement; label: string }
    > = {
      ACTIVE: {
        color: '#059669',
        bg: '#ecfdf5',
        icon: <CheckCircle sx={{ fontSize: 14 }} />,
        label: 'Active',
      },
      CURRENT: {
        color: '#2563eb',
        bg: '#eff6ff',
        icon: <AccessTime sx={{ fontSize: 14 }} />,
        label: 'In Progress',
      },
      USED: {
        color: '#6b7280',
        bg: '#f3f4f6',
        icon: <Schedule sx={{ fontSize: 14 }} />,
        label: 'Used',
      },
      CANCELED: {
        color: '#dc2626',
        bg: '#fef2f2',
        icon: <Cancel sx={{ fontSize: 14 }} />,
        label: 'Canceled',
      },
      EXPIRED: {
        color: '#d97706',
        bg: '#fffbeb',
        icon: <HourglassEmpty sx={{ fontSize: 14 }} />,
        label: 'Expired',
      },
    }
    return configs[status] || configs.EXPIRED
  }

  const formatDateTime = (dateTime: string) => {
    try {
      return format(new Date(dateTime), 'EEE, MMM d · h:mm a')
    } catch {
      return dateTime
    }
  }

  const getAccessMethod = () => {
    if (appointment.qrUuidEncrypted) return 'QR Code'
    if (appointment.useSmsCode) return 'SMS Code'
    return 'Manual'
  }

  const statusConfig = getStatusConfig(appointment.status)
  const isDisabled = ['USED', 'CANCELED', 'EXPIRED'].includes(
    appointment.status,
  )

  const handleClick = () => {
    if (!isDisabled && appointment.qrUuidEncrypted) {
      setIsFlipped(!isFlipped)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleClick()
    }
  }

  return (
    <Box sx={cardStyles.container}>
      <Box sx={cardStyles.inner(isFlipped)}>
        {/* FRONT FACE */}
        <Box
          sx={{
            ...cardStyles.face,
            ...cardStyles.front,
            ...(isDisabled ? { opacity: 0.7 } : cardStyles.hoverLift),
          }}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          role="button"
          aria-label={`Access pass for ${appointment.domainName || 'Unknown'}. ${isFlipped ? 'Press to hide QR code' : 'Press to show QR code'}`}
        >
          {/* Header with Domain Info */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              padding: '16px 16px 12px',
              borderBottom: '1px solid #f3f4f6',
            }}
          >
            {/* Domain Logo */}
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '10px',
                backgroundColor: '#f3f4f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                overflow: 'hidden',
              }}
            >
              {appointment.domainLogoUrl ? (
                <Box
                  component="img"
                  src={getFullLogoUrl(appointment.domainLogoUrl) || ''}
                  alt={appointment.domainName || 'Domain'}
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              ) : (
                <Business sx={{ color: '#9ca3af', fontSize: 22 }} />
              )}
            </Box>
            {/* Domain Name & Status */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                sx={{
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  color: '#1f2937',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  fontFamily: '"Inter", sans-serif',
                }}
              >
                {appointment.domainName || 'Unknown Domain'}
              </Typography>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  backgroundColor: statusConfig.bg,
                  color: statusConfig.color,
                  fontSize: '0.7rem',
                  fontWeight: 500,
                  padding: '2px 8px',
                  borderRadius: '4px',
                  marginTop: '4px',
                }}
              >
                {statusConfig.icon}
                {statusConfig.label}
              </Box>
            </Box>
          </Box>

          {/* Main Content */}
          <Box
            sx={{
              padding: '16px',
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Host Name */}
            <Box sx={{ marginBottom: '8px' }}>
              <Typography
                component="span"
                sx={{
                  fontSize: '0.75rem',
                  color: '#9ca3af',
                  fontWeight: 500,
                  fontFamily: '"Inter", sans-serif',
                }}
              >
                Host:{' '}
              </Typography>
              <Typography
                component="span"
                sx={{
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  color: '#111827',
                  fontFamily: '"Inter", sans-serif',
                }}
              >
                {appointment.hostName}
              </Typography>
            </Box>

            {/* Purpose */}
            {appointment.purpose && (
              <Box sx={{ marginBottom: '8px' }}>
                <Typography
                  component="span"
                  sx={{
                    fontSize: '0.75rem',
                    color: '#9ca3af',
                    fontWeight: 500,
                    fontFamily: '"Inter", sans-serif',
                  }}
                >
                  Purpose:{' '}
                </Typography>
                <Typography
                  component="span"
                  sx={{
                    fontSize: '0.85rem',
                    color: '#4b5563',
                    fontFamily: '"Inter", sans-serif',
                  }}
                >
                  {appointment.purpose}
                </Typography>
              </Box>
            )}

            {/* Note from Host */}
            {appointment.visitorNote && (
              <Box sx={{ marginBottom: '12px' }}>
                <Typography
                  sx={{
                    fontSize: '0.75rem',
                    color: '#9ca3af',
                    fontWeight: 500,
                    fontFamily: '"Inter", sans-serif',
                    marginBottom: '2px',
                  }}
                >
                  Note from your Host:
                </Typography>
                <Typography
                  sx={{
                    fontSize: '0.8rem',
                    color: '#6b7280',
                    fontStyle: 'italic',
                    fontFamily: '"Inter", sans-serif',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {appointment.visitorNote}
                </Typography>
              </Box>
            )}

            <Box sx={{ marginTop: 'auto' }}>
              {/* Date & Time */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  marginBottom: '12px',
                }}
              >
                <CalendarMonth sx={{ fontSize: 18, color: '#9ca3af' }} />
                <Typography
                  sx={{
                    fontSize: '0.85rem',
                    color: '#4b5563',
                    fontFamily: '"Inter", sans-serif',
                  }}
                >
                  {formatDateTime(appointment.appointmentStart)}
                </Typography>
              </Box>

              {/* Access Method Badge */}
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  backgroundColor: '#f3f4f6',
                  color: '#4b5563',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  padding: '4px 10px',
                  borderRadius: '6px',
                }}
              >
                <QrCode2 sx={{ fontSize: 14 }} />
                {getAccessMethod()}
              </Box>
            </Box>
          </Box>

          {/* Tap Hint */}
          {!isDisabled && appointment.qrUuidEncrypted && (
            <Box
              sx={{
                backgroundColor: '#f9fafb',
                padding: '10px 16px',
                textAlign: 'center',
                borderTop: '1px solid #f3f4f6',
              }}
            >
              <Typography
                sx={{
                  fontSize: '0.75rem',
                  color: '#9ca3af',
                  fontFamily: '"Inter", sans-serif',
                }}
              >
                Tap to view QR code
              </Typography>
            </Box>
          )}
        </Box>

        {/* BACK FACE - QR Code */}
        <Box
          sx={{
            ...cardStyles.face,
            ...cardStyles.back,
          }}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          tabIndex={isFlipped ? 0 : -1}
          role="button"
          aria-label="QR code. Press to view appointment details"
        >
          {appointment.qrUuidEncrypted ? (
            <>
              <Box sx={{ marginBottom: 1.5 }}>
                <QRCodeDisplay
                  data={appointment.qrUuidEncrypted}
                  size={160}
                  showDownload={false}
                  showPrint={false}
                />
              </Box>
              <Typography
                sx={{
                  fontSize: '0.8rem',
                  color: '#6b7280',
                  textAlign: 'center',
                  fontFamily: '"Inter", sans-serif',
                  marginBottom: 1,
                }}
              >
                Present this code at the gate
              </Typography>
              {appointment.identityMeans && (
                <Typography
                  sx={{
                    fontSize: '0.75rem',
                    color: '#9ca3af',
                    textAlign: 'center',
                    fontFamily: '"Inter", sans-serif',
                    marginBottom: 2,
                  }}
                >
                  Your identity will be verified with{' '}
                  <Box
                    component="span"
                    sx={{ fontWeight: 600, color: '#6b7280' }}
                  >
                    {appointment.identityMeans}
                  </Box>
                </Typography>
              )}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  color: '#9ca3af',
                  fontSize: '0.75rem',
                  marginTop: 1,
                }}
              >
                <Replay sx={{ fontSize: 14 }} />
                <span>Tap to view appointment details</span>
              </Box>
            </>
          ) : (
            <Typography sx={{ color: '#6b7280' }}>
              No QR code available
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  )
}

// ============================================================================
// SKELETON CARD COMPONENT
// ============================================================================

const SkeletonCard: React.FC = () => (
  <Box
    sx={{
      height: '380px',
      borderRadius: '14px',
      backgroundColor: '#fff',
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      overflow: 'hidden',
      position: 'relative',
    }}
  >
    {/* Header Skeleton */}
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        padding: '16px 16px 12px',
        borderBottom: '1px solid #f3f4f6',
      }}
    >
      <Skeleton
        variant="rounded"
        width={40}
        height={40}
        sx={{ borderRadius: '10px' }}
      />
      <Box sx={{ flex: 1 }}>
        <Skeleton variant="text" width="60%" height={20} />
        <Skeleton variant="rounded" width={60} height={18} sx={{ mt: 0.5 }} />
      </Box>
    </Box>

    {/* Content Skeleton */}
    <Box sx={{ padding: '16px' }}>
      <Skeleton variant="text" width="80%" height={28} sx={{ mb: 1 }} />
      <Skeleton variant="text" width="100%" height={16} />
      <Skeleton variant="text" width="70%" height={16} sx={{ mb: 3 }} />
      <Skeleton variant="text" width="50%" height={20} sx={{ mb: 1.5 }} />
      <Skeleton variant="rounded" width={80} height={24} />
    </Box>

    {/* Footer Skeleton */}
    <Box
      sx={{
        backgroundColor: '#f9fafb',
        padding: '10px 16px',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
      }}
    >
      <Skeleton
        variant="text"
        width="40%"
        height={16}
        sx={{ margin: '0 auto' }}
      />
    </Box>
  </Box>
)

// ============================================================================
// MAIN PAGE COMPONENT
// ============================================================================

const MyAccessPage: React.FC = () => {
  const [page, setPage] = useState(0)
  const pageSize = 12
  const navigate = useNavigate()
  const { logout, noDomainAccess } = useAuth()

  const {
    data: appointmentsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['my-invitations', page],
    queryFn: () =>
      appointmentService.getMyInvitations({
        page,
        size: pageSize,
        sort: 'appointmentStart,desc',
      }),
  })

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    value: number,
  ) => {
    setPage(value - 1)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const appointments = appointmentsData?.content || []
  const totalPages = appointmentsData?.totalPages || 0

  // Common page content
  const pageContent = (
    <Box
      sx={noDomainAccess ? styles.pageContainer : styles.pageContainerWithNav}
    >
      {/* Header */}
      <Box sx={styles.header}>
        <Box>
          <Typography sx={styles.headerTitle}>My Access Passes</Typography>
          <Typography sx={styles.headerSubtitle}>
            All invitations and appointments sent to your email
          </Typography>
        </Box>
      </Box>

      {/* Error State */}
      {error && (
        <Box sx={{ maxWidth: '1400px', margin: '0 auto 24px' }}>
          <Alert severity="error" sx={{ borderRadius: '12px' }}>
            Failed to load your access passes. Please try again later.
          </Alert>
        </Box>
      )}

      {/* Loading State */}
      {isLoading && (
        <Box sx={styles.grid}>
          {[...Array(6)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </Box>
      )}

      {/* Empty State */}
      {!isLoading && !error && appointments.length === 0 && (
        <Box sx={styles.emptyState}>
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '20px',
              backgroundColor: '#f3f4f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
            }}
          >
            <CalendarMonth sx={{ fontSize: 40, color: '#9ca3af' }} />
          </Box>
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: '1.25rem',
              color: '#1f2937',
              marginBottom: '8px',
              fontFamily: '"Inter", sans-serif',
            }}
          >
            No Access Passes Yet
          </Typography>
          <Typography
            sx={{
              fontSize: '0.95rem',
              color: '#6b7280',
              maxWidth: '400px',
              margin: '0 auto',
              fontFamily: '"Inter", sans-serif',
            }}
          >
            When someone invites you to visit a location, your access passes
            will appear here.
          </Typography>
        </Box>
      )}

      {/* Access Pass Cards Grid */}
      {!isLoading && !error && appointments.length > 0 && (
        <>
          <Box sx={styles.grid}>
            {appointments.map((appointment: Appointment) => (
              <AccessPassCard key={appointment.id} appointment={appointment} />
            ))}
          </Box>

          {/* Pagination */}
          {totalPages > 1 && (
            <Box sx={styles.pagination}>
              <Pagination
                count={totalPages}
                page={page + 1}
                onChange={handlePageChange}
                sx={{
                  '& .MuiPaginationItem-root': {
                    fontFamily: '"Inter", sans-serif',
                    fontWeight: 500,
                    borderRadius: '8px',
                  },
                  '& .Mui-selected': {
                    backgroundColor: '#1f2937 !important',
                    color: '#fff',
                  },
                }}
              />
            </Box>
          )}
        </>
      )}
    </Box>
  )

  // Wrap with ModernLayout for domain users, VisitorLayout for non-domain users
  if (noDomainAccess) {
    return <VisitorLayout>{pageContent}</VisitorLayout>
  }

  return <ModernLayout>{pageContent}</ModernLayout>
}

export default MyAccessPage
