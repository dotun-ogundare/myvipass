import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Alert,
  Pagination,
  Stack,
  Divider,
  Button,
} from '@mui/material'
import {
  CalendarMonth,
  Person,
  Business,
  AccessTime,
  CheckCircle,
  Cancel,
  Schedule,
  HourglassEmpty,
  Logout,
} from '@mui/icons-material'
import { appointmentService } from '../services/appointmentService'
import { useAuth } from '../contexts/AuthContext'
import type { Appointment, AppointmentStatus } from '../types'
import { format } from 'date-fns'

const MyAccessPage: React.FC = () => {
  const [page, setPage] = useState(0)
  const pageSize = 10
  const navigate = useNavigate()
  const { logout } = useAuth()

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

  const getStatusColor = (status: AppointmentStatus) => {
    const statusColors: Record<
      AppointmentStatus,
      'success' | 'error' | 'warning' | 'info' | 'default'
    > = {
      ACTIVE: 'success',
      CURRENT: 'info',
      USED: 'default',
      CANCELED: 'error',
      EXPIRED: 'warning',
    }
    return statusColors[status] || 'default'
  }

  const getStatusIcon = (status: AppointmentStatus) => {
    const icons: Record<AppointmentStatus, React.ReactElement> = {
      ACTIVE: <CheckCircle fontSize="small" />,
      CURRENT: <AccessTime fontSize="small" />,
      USED: <Schedule fontSize="small" />,
      CANCELED: <Cancel fontSize="small" />,
      EXPIRED: <HourglassEmpty fontSize="small" />,
    }
    return icons[status] || null
  }

  const formatDateTime = (dateTime: string) => {
    try {
      return format(new Date(dateTime), 'MMM dd, yyyy hh:mm a')
    } catch (e) {
      return dateTime
    }
  }

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    value: number
  ) => {
    setPage(value - 1)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        <CircularProgress />
      </Box>
    )
  }

  if (error) {
    return (
      <Box p={3}>
        <Alert severity="error">
          Failed to load your invitations. Please try again later.
        </Alert>
      </Box>
    )
  }

  const appointments = appointmentsData?.content || []
  const totalPages = appointmentsData?.totalPages || 0

  return (
    <Box p={3}>
      <Box
        mb={4}
        display="flex"
        justifyContent="space-between"
        alignItems="flex-start"
      >
        <Box>
          <Typography
            variant="h4"
            gutterBottom
            sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
          >
            <CalendarMonth fontSize="large" />
            View My Access
          </Typography>
          <Typography variant="body1" color="text.secondary">
            All invitations and appointments that have been sent to your email
            address
          </Typography>
        </Box>
        <Button
          variant="outlined"
          color="error"
          startIcon={<Logout />}
          onClick={handleLogout}
        >
          Logout
        </Button>
      </Box>

      {appointments.length === 0 ? (
        <Card>
          <CardContent>
            <Box textAlign="center" py={4}>
              <CalendarMonth
                sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }}
              />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No Invitations Yet
              </Typography>
              <Typography variant="body2" color="text.secondary">
                When someone invites you to visit a location, their invitations
                will appear here.
              </Typography>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={2}>
          {appointments.map((appointment: Appointment) => (
            <Card key={appointment.id} elevation={2}>
              <CardContent>
                <Box>
                  {/* Status and Domain */}
                  <Box mb={2}>
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Chip
                        icon={getStatusIcon(appointment.status)}
                        label={appointment.status}
                        color={getStatusColor(appointment.status)}
                        size="small"
                      />
                      <Chip
                        icon={<Business fontSize="small" />}
                        label={appointment.domainName || 'Unknown Domain'}
                        variant="outlined"
                        size="small"
                      />
                    </Box>
                  </Box>

                  <Box mb={2}>
                    <Divider />
                  </Box>

                  {/* Host and Time Information */}
                  <Box display="flex" flexWrap="wrap" gap={3} mb={2}>
                    {/* Host Information */}
                    <Box flex="1" minWidth="250px">
                      <Typography
                        variant="subtitle2"
                        color="text.secondary"
                        gutterBottom
                      >
                        <Person
                          fontSize="small"
                          sx={{ verticalAlign: 'middle', mr: 0.5 }}
                        />
                        Invited By
                      </Typography>
                      <Typography variant="body1" fontWeight="medium">
                        {appointment.hostName}
                      </Typography>
                      {appointment.hostEmail && (
                        <Typography variant="body2" color="text.secondary">
                          {appointment.hostEmail}
                        </Typography>
                      )}
                    </Box>

                    {/* Appointment Time */}
                    <Box flex="1" minWidth="250px">
                      <Typography
                        variant="subtitle2"
                        color="text.secondary"
                        gutterBottom
                      >
                        <AccessTime
                          fontSize="small"
                          sx={{ verticalAlign: 'middle', mr: 0.5 }}
                        />
                        Appointment Time
                      </Typography>
                      <Typography variant="body1" fontWeight="medium">
                        {formatDateTime(appointment.appointmentStart)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        to {formatDateTime(appointment.appointmentEnd)}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Purpose */}
                  {appointment.purpose && (
                    <Box mb={2}>
                      <Typography
                        variant="subtitle2"
                        color="text.secondary"
                        gutterBottom
                      >
                        Purpose
                      </Typography>
                      <Typography variant="body2">
                        {appointment.purpose}
                      </Typography>
                    </Box>
                  )}

                  {/* Visitor Note */}
                  {appointment.visitorNote && (
                    <Box mb={2}>
                      <Alert severity="info" icon={false}>
                        <Typography variant="subtitle2" gutterBottom>
                          Note from Host
                        </Typography>
                        <Typography variant="body2">
                          {appointment.visitorNote}
                        </Typography>
                      </Alert>
                    </Box>
                  )}

                  {/* Access Information */}
                  {appointment.status === 'ACTIVE' && (
                    <Box>
                      <Alert severity="success">
                        <Typography variant="body2">
                          <strong>Access Method:</strong> You will receive a QR
                          code via email
                          {appointment.useSmsCode &&
                            ' and an SMS code for alternative access'}
                        </Typography>
                      </Alert>
                    </Box>
                  )}
                </Box>
              </CardContent>
            </Card>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <Box display="flex" justifyContent="center" mt={3}>
              <Pagination
                count={totalPages}
                page={page + 1}
                onChange={handlePageChange}
                color="primary"
                size="large"
              />
            </Box>
          )}
        </Stack>
      )}
    </Box>
  )
}

export default MyAccessPage
