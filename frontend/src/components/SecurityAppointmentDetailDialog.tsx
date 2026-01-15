import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Chip,
  Divider,
  Grid,
  CircularProgress,
  Alert,
} from '@mui/material'
import {
  CloseOutlined,
  PersonOutline,
  BusinessOutlined,
  CalendarToday,
  AccessTime,
  SecurityOutlined,
  DirectionsCarOutlined,
  GroupOutlined,
  CreditCardOutlined,
  BadgeOutlined,
  PhoneOutlined,
  EmailOutlined,
  LocationOnOutlined,
} from '@mui/icons-material'
import { format, parseISO } from 'date-fns'
import type { Appointment } from '../types'
import { AppointmentStatus } from '../types'
import { appointmentService } from '../services/appointmentService'

interface SecurityAppointmentDetailDialogProps {
  open: boolean
  onClose: () => void
  appointmentId: string | null
}

export default function SecurityAppointmentDetailDialog({
  open,
  onClose,
  appointmentId,
}: SecurityAppointmentDetailDialogProps) {
  const [appointment, setAppointment] = useState<Appointment | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open && appointmentId) {
      loadAppointment()
    } else {
      setAppointment(null)
      setError(null)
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
      setError(
        err.response?.data?.message || 'Failed to load appointment details'
      )
    } finally {
      setLoading(false)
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

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Typography variant="h6">Appointment Details</Typography>
          <Button onClick={onClose} startIcon={<CloseOutlined />} size="small">
            Close
          </Button>
        </Box>
      </DialogTitle>

      <DialogContent>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : appointment ? (
          <Box>
            {/* Status */}
            <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">
                Status:
              </Typography>
              <Chip
                label={appointment.status}
                color={getStatusColor(appointment.status)}
                size="medium"
              />
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Visitor Information */}
            <Typography
              variant="h6"
              sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}
            >
              <PersonOutline color="primary" />
              Visitor Information
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Full Name
                </Typography>
                <Typography variant="body1" fontWeight="medium">
                  {appointment.visitorName}
                </Typography>
              </Grid>
              {appointment.visitorEmail && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    <EmailOutlined
                      fontSize="small"
                      sx={{ mr: 0.5, verticalAlign: 'middle' }}
                    />
                    Email
                  </Typography>
                  <Typography variant="body1">
                    {appointment.visitorEmail}
                  </Typography>
                </Grid>
              )}
              {appointment.visitorPhone && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    <PhoneOutlined
                      fontSize="small"
                      sx={{ mr: 0.5, verticalAlign: 'middle' }}
                    />
                    Phone
                  </Typography>
                  <Typography variant="body1">
                    {appointment.visitorPhone}
                  </Typography>
                </Grid>
              )}
              {appointment.visitorGender && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    Gender
                  </Typography>
                  <Typography variant="body1">
                    {appointment.visitorGender}
                  </Typography>
                </Grid>
              )}
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* Host Information */}
            <Typography
              variant="h6"
              sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}
            >
              <BusinessOutlined color="primary" />
              Invited By (Host)
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  Name
                </Typography>
                <Typography variant="body1" fontWeight="medium">
                  {appointment.hostName}
                </Typography>
              </Grid>
              {appointment.hostPosition && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    <BadgeOutlined
                      fontSize="small"
                      sx={{ mr: 0.5, verticalAlign: 'middle' }}
                    />
                    Position
                  </Typography>
                  <Typography variant="body1">
                    {appointment.hostPosition}
                  </Typography>
                </Grid>
              )}
              {appointment.hostLocation && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    <LocationOnOutlined
                      fontSize="small"
                      sx={{ mr: 0.5, verticalAlign: 'middle' }}
                    />
                    Unit/Department
                  </Typography>
                  <Typography variant="body1">
                    {appointment.hostLocation}
                  </Typography>
                </Grid>
              )}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  <EmailOutlined
                    fontSize="small"
                    sx={{ mr: 0.5, verticalAlign: 'middle' }}
                  />
                  Email
                </Typography>
                <Typography variant="body1">{appointment.hostEmail}</Typography>
              </Grid>
              {appointment.hostPhone && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    <PhoneOutlined
                      fontSize="small"
                      sx={{ mr: 0.5, verticalAlign: 'middle' }}
                    />
                    Phone
                  </Typography>
                  <Typography variant="body1">
                    {appointment.hostPhone}
                  </Typography>
                </Grid>
              )}
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* Appointment Details */}
            <Typography
              variant="h6"
              sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}
            >
              <CalendarToday color="primary" />
              Appointment Details
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  <CalendarToday
                    fontSize="small"
                    sx={{ mr: 0.5, verticalAlign: 'middle' }}
                  />
                  Date
                </Typography>
                <Typography variant="body1">
                  {format(
                    parseISO(appointment.appointmentStart),
                    'MMMM dd, yyyy'
                  )}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  <AccessTime
                    fontSize="small"
                    sx={{ mr: 0.5, verticalAlign: 'middle' }}
                  />
                  Time
                </Typography>
                <Typography variant="body1">
                  {format(parseISO(appointment.appointmentStart), 'HH:mm')} -{' '}
                  {format(parseISO(appointment.appointmentEnd), 'HH:mm')}
                </Typography>
              </Grid>
              {appointment.purpose && (
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" color="text.secondary">
                    Purpose of Visit
                  </Typography>
                  <Typography variant="body1">{appointment.purpose}</Typography>
                </Grid>
              )}
              {appointment.identityMeans && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    <BadgeOutlined
                      fontSize="small"
                      sx={{ mr: 0.5, verticalAlign: 'middle' }}
                    />
                    Identity Verification
                  </Typography>
                  <Typography variant="body1">
                    {appointment.identityMeans}
                  </Typography>
                </Grid>
              )}
            </Grid>

            {/* Security Note - Highlighted */}
            {appointment.securityNote && (
              <>
                <Divider sx={{ my: 2 }} />
                <Box
                  sx={{
                    p: 2,
                    bgcolor: 'warning.lighter',
                    borderLeft: 4,
                    borderColor: 'warning.main',
                    borderRadius: 1,
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      mb: 1,
                    }}
                    color="warning.dark"
                  >
                    <SecurityOutlined />
                    Security Note
                  </Typography>
                  <Typography variant="body2" color="text.primary">
                    {appointment.securityNote}
                  </Typography>
                </Box>
              </>
            )}

            {/* Companion and Vehicle Information */}
            {(appointment.permittedCompanionCount > 0 ||
              appointment.permitVehicle) && (
              <>
                <Divider sx={{ my: 2 }} />
                <Typography
                  variant="h6"
                  sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}
                >
                  Additional Information
                </Typography>
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  {appointment.permittedCompanionCount > 0 && (
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" color="text.secondary">
                        <GroupOutlined
                          fontSize="small"
                          sx={{ mr: 0.5, verticalAlign: 'middle' }}
                        />
                        Permitted Companions
                      </Typography>
                      <Typography variant="body1">
                        {appointment.permittedCompanionCount}
                      </Typography>
                    </Grid>
                  )}
                  {appointment.permitVehicle && (
                    <>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="caption" color="text.secondary">
                          <DirectionsCarOutlined
                            fontSize="small"
                            sx={{ mr: 0.5, verticalAlign: 'middle' }}
                          />
                          Vehicle Permitted
                        </Typography>
                        <Typography variant="body1">
                          Yes ({appointment.expectedVehicleCount} vehicle
                          {appointment.expectedVehicleCount !== 1 ? 's' : ''})
                        </Typography>
                      </Grid>
                      {appointment.vehicleDescription && (
                        <Grid size={{ xs: 12 }}>
                          <Typography variant="caption" color="text.secondary">
                            Vehicle Description
                          </Typography>
                          <Typography variant="body1">
                            {appointment.vehicleDescription}
                          </Typography>
                        </Grid>
                      )}
                    </>
                  )}
                </Grid>
              </>
            )}

            {/* Payment Information (for events) */}
            {appointment.isPaidEvent && (
              <>
                <Divider sx={{ my: 2 }} />
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      <CreditCardOutlined
                        fontSize="small"
                        sx={{ mr: 0.5, verticalAlign: 'middle' }}
                      />
                      Payment Status
                    </Typography>
                    <Typography variant="body1">Paid Event</Typography>
                  </Grid>
                  {appointment.paymentReference && (
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" color="text.secondary">
                        Payment Reference
                      </Typography>
                      <Typography variant="body1">
                        {appointment.paymentReference}
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </>
            )}

            {/* Access Codes */}
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6" sx={{ mb: 2 }}>
              Access Information
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption" color="text.secondary">
                  QR Code
                </Typography>
                <Typography variant="body1">
                  {appointment.qrUuidEncrypted ? 'Available' : 'Not Available'}
                </Typography>
              </Grid>
              {appointment.useSmsCode && appointment.smsCode && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    SMS Access Code
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: 'monospace',
                      letterSpacing: 4,
                      color: 'primary.main',
                    }}
                  >
                    {appointment.smsCode}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </Box>
        ) : null}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant="outlined">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  )
}
