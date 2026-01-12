import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Typography,
  Box,
  Chip,
  Divider,
  Alert,
  CircularProgress,
  IconButton,
  Card,
  CardContent,
} from '@mui/material'
import {
  CloseOutlined,
  EditOutlined,
  CancelOutlined,
  PersonOutline,
  EventOutlined,
  PhoneOutlined,
  EmailOutlined,
  DirectionsCarOutlined,
  InfoOutlined,
  HistoryOutlined,
} from '@mui/icons-material'
import { format } from 'date-fns'
import QRCodeDisplay from './QRCodeDisplay'
import type { Appointment, AppointmentEvent } from '../types'
import { AppointmentStatus } from '../types'
import { appointmentService } from '../services/appointmentService'

interface AppointmentDetailDialogProps {
  open: boolean
  onClose: () => void
  appointmentId: string | null
  onEdit?: (appointment: Appointment) => void
  onCancel?: (appointmentId: string) => void
}

export default function AppointmentDetailDialog({
  open,
  onClose,
  appointmentId,
  onEdit,
  onCancel,
}: AppointmentDetailDialogProps) {
  const [appointment, setAppointment] = useState<Appointment | null>(null)
  const [history, setHistory] = useState<AppointmentEvent[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    if (open && appointmentId) {
      loadAppointment()
      loadHistory()
    }
  }, [open, appointmentId])

  const loadAppointment = async () => {
    if (!appointmentId) return

    setLoading(true)
    setError(null)

    try {
      const data = await appointmentService.getAppointment(appointmentId)
      setAppointment(data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load appointment')
    } finally {
      setLoading(false)
    }
  }

  const loadHistory = async () => {
    if (!appointmentId) return

    try {
      const data = await appointmentService.getAppointmentHistory(appointmentId)
      setHistory(data)
    } catch (err) {
      console.error('Failed to load appointment history:', err)
    }
  }

  const handleCancelAppointment = async () => {
    if (!appointmentId || !appointment) return

    if (!confirm('Are you sure you want to cancel this appointment?')) return

    setCancelling(true)
    try {
      await appointmentService.cancelAppointment(appointmentId)

      if (onCancel) {
        onCancel(appointmentId)
      }

      // Reload to show updated status
      await loadAppointment()
      await loadHistory()
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to cancel appointment')
    } finally {
      setCancelling(false)
    }
  }

  const handleEdit = () => {
    if (appointment && onEdit) {
      onEdit(appointment)
    }
  }

  const getStatusColor = (
    status: AppointmentStatus
  ): 'default' | 'primary' | 'success' | 'warning' | 'error' => {
    switch (status) {
      case AppointmentStatus.ACTIVE:
        return 'primary'
      case AppointmentStatus.CURRENT:
        return 'success'
      case AppointmentStatus.USED:
        return 'default'
      case AppointmentStatus.EXPIRED:
        return 'warning'
      case AppointmentStatus.CANCELED:
        return 'error'
      default:
        return 'default'
    }
  }

  const formatDateTime = (dateString: string) => {
    return format(new Date(dateString), 'PPpp')
  }

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'PPP')
  }

  const formatTime = (dateString: string) => {
    return format(new Date(dateString), 'p')
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Appointment Details</Typography>
          <IconButton onClick={onClose} size="small">
            <CloseOutlined />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        {loading && (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {appointment && (
          <Grid container spacing={3}>
            {/* Status */}
            <Grid size={12}>
              <Box display="flex" alignItems="center" gap={2}>
                <Chip
                  label={appointment.status}
                  color={getStatusColor(appointment.status)}
                  size="small"
                />
                <Typography variant="caption" color="text.secondary">
                  Created {formatDateTime(appointment.createdAt)}
                </Typography>
              </Box>
            </Grid>

            {/* QR Code */}
            <Grid size={{ xs: 12, md: 6 }}>
              <QRCodeDisplay
                data={appointment.qrUuidEncrypted || ''}
                size={250}
                title="Access QR Code"
                subtitle="Show this code at the entrance"
              />

              {appointment.smsCode && (
                <Card sx={{ mt: 2 }}>
                  <CardContent>
                    <Typography
                      variant="subtitle2"
                      color="text.secondary"
                      gutterBottom
                    >
                      SMS Access Code
                    </Typography>
                    <Typography
                      variant="h4"
                      align="center"
                      fontWeight="bold"
                      color="primary"
                    >
                      {appointment.smsCode}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      align="center"
                      display="block"
                    >
                      Alternative access method
                    </Typography>
                  </CardContent>
                </Card>
              )}
            </Grid>

            {/* Appointment Details */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Box>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  gutterBottom
                  sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                >
                  <EventOutlined fontSize="small" />
                  Schedule
                </Typography>
                <Typography variant="body1" gutterBottom>
                  <strong>Date:</strong>{' '}
                  {formatDate(appointment.appointmentStart)}
                </Typography>
                <Typography variant="body1" gutterBottom>
                  <strong>Time:</strong>{' '}
                  {formatTime(appointment.appointmentStart)} -{' '}
                  {formatTime(appointment.appointmentEnd)}
                </Typography>

                <Divider sx={{ my: 2 }} />

                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  gutterBottom
                  sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                >
                  <PersonOutline fontSize="small" />
                  Host
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {appointment.hostName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {appointment.hostEmail}
                </Typography>

                <Divider sx={{ my: 2 }} />

                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  gutterBottom
                  sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                >
                  <InfoOutlined fontSize="small" />
                  Purpose
                </Typography>
                <Typography variant="body1">{appointment.purpose}</Typography>
              </Box>
            </Grid>

            {/* Visitor Information */}
            <Grid size={12}>
              <Divider />
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Visitor Information
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography
                variant="subtitle2"
                color="text.secondary"
                gutterBottom
                sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
              >
                <PersonOutline fontSize="small" />
                Name
              </Typography>
              <Typography variant="body1">{appointment.visitorName}</Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography
                variant="subtitle2"
                color="text.secondary"
                gutterBottom
                sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
              >
                <EmailOutlined fontSize="small" />
                Email
              </Typography>
              <Typography variant="body1">
                {appointment.visitorEmail}
              </Typography>
            </Grid>

            {appointment.visitorPhone && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  gutterBottom
                  sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                >
                  <PhoneOutlined fontSize="small" />
                  Phone
                </Typography>
                <Typography variant="body1">
                  {appointment.visitorPhone}
                </Typography>
              </Grid>
            )}

            {appointment.visitorGender && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  gutterBottom
                >
                  Gender
                </Typography>
                <Typography variant="body1">
                  {appointment.visitorGender}
                </Typography>
              </Grid>
            )}

            {appointment.identityMeans && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  gutterBottom
                >
                  ID Type
                </Typography>
                <Typography variant="body1">
                  {appointment.identityMeans}
                </Typography>
              </Grid>
            )}

            {appointment.permittedCompanionCount &&
              appointment.permittedCompanionCount > 0 && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Companions
                  </Typography>
                  <Typography variant="body1">
                    {appointment.permittedCompanionCount}
                  </Typography>
                </Grid>
              )}

            {/* Vehicle Information */}
            {appointment.permitVehicle && (
              <>
                <Grid size={12}>
                  <Divider />
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{
                      mt: 2,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                    }}
                  >
                    <DirectionsCarOutlined />
                    Vehicle Information
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Number of Vehicles
                  </Typography>
                  <Typography variant="body1">
                    {appointment.expectedVehicleCount || 0}
                  </Typography>
                </Grid>

                {appointment.vehicleDescription && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography
                      variant="subtitle2"
                      color="text.secondary"
                      gutterBottom
                    >
                      Description
                    </Typography>
                    <Typography variant="body1">
                      {appointment.vehicleDescription}
                    </Typography>
                  </Grid>
                )}
              </>
            )}

            {/* Additional Notes */}
            {appointment.visitorNote && (
              <>
                <Grid size={12}>
                  <Divider />
                </Grid>
                <Grid size={12}>
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Additional Notes
                  </Typography>
                  <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                    {appointment.visitorNote}
                  </Typography>
                </Grid>
              </>
            )}

            {/* History */}
            {history.length > 0 && (
              <>
                <Grid size={12}>
                  <Divider />
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{
                      mt: 2,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                    }}
                  >
                    <HistoryOutlined />
                    History
                  </Typography>
                </Grid>
                <Grid size={12}>
                  <Box
                    sx={{
                      pl: 2,
                      borderLeft: '2px solid',
                      borderColor: 'divider',
                    }}
                  >
                    {history.map((event, index) => (
                      <Box
                        key={event.id}
                        sx={{ mb: index < history.length - 1 ? 2 : 0 }}
                      >
                        <Typography variant="body2" fontWeight="medium">
                          {event.eventType.replace('_', ' ')}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatDateTime(event.createdAt)}
                          {event.performedBy && ` by ${event.performedBy.name}`}
                        </Typography>
                        {event.eventNote && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 0.5 }}
                          >
                            {event.eventNote}
                          </Typography>
                        )}
                      </Box>
                    ))}
                  </Box>
                </Grid>
              </>
            )}
          </Grid>
        )}
      </DialogContent>

      <DialogActions>
        {appointment && appointment.status === AppointmentStatus.ACTIVE && (
          <>
            {onEdit && (
              <Button startIcon={<EditOutlined />} onClick={handleEdit}>
                Edit
              </Button>
            )}
            <Button
              startIcon={<CancelOutlined />}
              onClick={handleCancelAppointment}
              disabled={cancelling}
              color="error"
            >
              {cancelling ? 'Cancelling...' : 'Cancel Appointment'}
            </Button>
          </>
        )}
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  )
}
