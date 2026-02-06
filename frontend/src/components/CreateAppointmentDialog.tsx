import { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Box,
  IconButton,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Grid,
  Divider,
} from '@mui/material'
import {
  CloseOutlined,
  PersonOutlined,
  EmailOutlined,
  PhoneOutlined,
  EventOutlined,
  DirectionsCarOutlined,
  GroupOutlined,
  SecurityOutlined,
  InfoOutlined,
} from '@mui/icons-material'
import { appointmentService } from '../services/appointmentService'
import type {
  CreateAppointmentRequest,
  UpdateAppointmentRequest,
  Gender,
  Appointment,
} from '../types'

interface CreateAppointmentDialogProps {
  open: boolean
  onClose: () => void
  onSubmit: (request: CreateAppointmentRequest) => Promise<void>
  editingAppointment?: Appointment | null
}

export default function CreateAppointmentDialog({
  open,
  onClose,
  onSubmit,
  editingAppointment = null,
}: CreateAppointmentDialogProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // Form state
  const [visitorName, setVisitorName] = useState(
    editingAppointment?.visitorName || ''
  )
  const [visitorEmail, setVisitorEmail] = useState(
    editingAppointment?.visitorEmail || ''
  )
  const [visitorPhone, setVisitorPhone] = useState(
    editingAppointment?.visitorPhone || ''
  )
  const [visitorGender, setVisitorGender] = useState<Gender | ''>(
    editingAppointment?.visitorGender || ''
  )

  const [appointmentStart, setAppointmentStart] = useState(
    editingAppointment?.appointmentStart
      ? editingAppointment.appointmentStart.slice(0, 16)
      : ''
  )
  const [appointmentEnd, setAppointmentEnd] = useState(
    editingAppointment?.appointmentEnd
      ? editingAppointment.appointmentEnd.slice(0, 16)
      : ''
  )
  const [purpose, setPurpose] = useState(editingAppointment?.purpose || '')
  const [visitorNote, setVisitorNote] = useState(
    editingAppointment?.visitorNote || ''
  )
  const [securityNote, setSecurityNote] = useState(
    editingAppointment?.securityNote || ''
  )
  const [identityMeans, setIdentityMeans] = useState(
    editingAppointment?.identityMeans || ''
  )

  const [permittedCompanionCount, setPermittedCompanionCount] = useState(
    editingAppointment?.permittedCompanionCount || 0
  )
  const [permitVehicle, setPermitVehicle] = useState(
    editingAppointment?.permitVehicle ?? true
  )
  const [expectedVehicleCount, setExpectedVehicleCount] = useState(
    editingAppointment?.expectedVehicleCount || 0
  )
  const [vehicleDescription, setVehicleDescription] = useState(
    editingAppointment?.vehicleDescription || ''
  )

  const [useSmsCode, setUseSmsCode] = useState(!!editingAppointment?.smsCode)
  const [saveVisitor, setSaveVisitor] = useState(true)

  const handleClose = () => {
    if (!loading) {
      resetForm()
      onClose()
    }
  }

  const resetForm = () => {
    setVisitorName(editingAppointment?.visitorName || '')
    setVisitorEmail(editingAppointment?.visitorEmail || '')
    setVisitorPhone(editingAppointment?.visitorPhone || '')
    setVisitorGender(editingAppointment?.visitorGender || '')
    setAppointmentStart(
      editingAppointment?.appointmentStart
        ? editingAppointment.appointmentStart.slice(0, 16)
        : ''
    )
    setAppointmentEnd(
      editingAppointment?.appointmentEnd
        ? editingAppointment.appointmentEnd.slice(0, 16)
        : ''
    )
    setPurpose(editingAppointment?.purpose || '')
    setVisitorNote(editingAppointment?.visitorNote || '')
    setSecurityNote(editingAppointment?.securityNote || '')
    setIdentityMeans(editingAppointment?.identityMeans || '')
    setPermittedCompanionCount(editingAppointment?.permittedCompanionCount || 0)
    setPermitVehicle(editingAppointment?.permitVehicle ?? true)
    setExpectedVehicleCount(editingAppointment?.expectedVehicleCount || 0)
    setVehicleDescription(editingAppointment?.vehicleDescription || '')
    setUseSmsCode(!!editingAppointment?.smsCode)
    setSaveVisitor(true)
    setError(null)
    setSuccess(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    // Validation
    if (!visitorName.trim()) {
      setError('Visitor name is required')
      return
    }

    if (!appointmentStart) {
      setError('Appointment start time is required')
      return
    }

    if (!appointmentEnd) {
      setError('Appointment end time is required')
      return
    }

    // Validate times
    const start = new Date(appointmentStart)
    const end = new Date(appointmentEnd)
    const now = new Date()

    if (start < now) {
      setError('Appointment start time must be in the future')
      return
    }

    if (end <= start) {
      setError('Appointment end time must be after start time')
      return
    }

    setLoading(true)

    try {
      const request: CreateAppointmentRequest = {
        visitorName: visitorName.trim(),
        visitorEmail: visitorEmail.trim() || undefined,
        visitorPhone: visitorPhone.trim() || undefined,
        visitorGender: visitorGender || undefined,
        appointmentStart,
        appointmentEnd,
        purpose: purpose.trim() || undefined,
        visitorNote: visitorNote.trim() || undefined,
        securityNote: securityNote.trim() || undefined,
        identityMeans: identityMeans.trim() || undefined,
        permittedCompanionCount,
        permitVehicle,
        expectedVehicleCount: permitVehicle ? expectedVehicleCount : 0,
        vehicleDescription: vehicleDescription.trim() || undefined,
        useSmsCode,
        saveVisitor,
      }

      if (editingAppointment) {
        // Update existing appointment
        const updateRequest: UpdateAppointmentRequest = {
          appointmentStart,
          appointmentEnd,
          purpose: purpose.trim(),
          visitorNote: visitorNote.trim() || undefined,
          securityNote: securityNote.trim() || undefined,
          identityMeans: identityMeans.trim() || undefined,
          permittedCompanionCount,
          permitVehicle,
          expectedVehicleCount: permitVehicle ? expectedVehicleCount : 0,
          vehicleDescription: vehicleDescription.trim() || undefined,
        }
        await appointmentService.updateAppointment(
          editingAppointment.id,
          updateRequest
        )
      } else {
        // Create new appointment
        await onSubmit(request)
      }

      setSuccess(true)
      setTimeout(() => {
        handleClose()
      }, 1500)
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          `Failed to ${editingAppointment ? 'update' : 'create'} appointment`
      )
    } finally {
      setLoading(false)
    }
  }

  // Auto-set end time to 2 hours after start
  const handleStartTimeChange = (value: string) => {
    setAppointmentStart(value)
    if (value && !appointmentEnd) {
      const start = new Date(value)
      const end = new Date(start.getTime() + 2 * 60 * 60 * 1000) // +2 hours
      setAppointmentEnd(end.toISOString().slice(0, 16))
    }
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          maxHeight: '90vh',
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pb: 1,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <EventOutlined color="primary" />
          <Typography variant="h6" component="span">
            {editingAppointment ? 'Edit Appointment' : 'Create New Appointment'}
          </Typography>
        </Box>
        <IconButton onClick={handleClose} disabled={loading} size="small">
          <CloseOutlined />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          {error && (
            <Alert
              severity="error"
              sx={{ mb: 2 }}
              onClose={() => setError(null)}
            >
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              Appointment created successfully! Visitor will receive an email
              with QR code.
            </Alert>
          )}

          {/* Visitor Information */}
          <Typography
            variant="subtitle2"
            gutterBottom
            sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}
          >
            <PersonOutlined fontSize="small" />
            Visitor Information
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                required
                label="Visitor Name"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                disabled={loading || !!editingAppointment}
                InputProps={{
                  startAdornment: (
                    <PersonOutlined
                      fontSize="small"
                      sx={{ mr: 1, color: 'action.active' }}
                    />
                  ),
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Gender</InputLabel>
                <Select
                  value={visitorGender}
                  onChange={(e) => setVisitorGender(e.target.value as Gender)}
                  label="Gender"
                  disabled={loading || !!editingAppointment}
                >
                  <MenuItem value="">Not specified</MenuItem>
                  <MenuItem value="MALE">Male</MenuItem>
                  <MenuItem value="FEMALE">Female</MenuItem>
                  <MenuItem value="OTHER">Other</MenuItem>
                  <MenuItem value="PREFER_NOT_TO_SAY">
                    Prefer not to say
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="email"
                label="Email"
                value={visitorEmail}
                onChange={(e) => setVisitorEmail(e.target.value)}
                disabled={loading || !!editingAppointment}
                helperText="Required for sending QR code"
                InputProps={{
                  startAdornment: (
                    <EmailOutlined
                      fontSize="small"
                      sx={{ mr: 1, color: 'action.active' }}
                    />
                  ),
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Phone Number"
                value={visitorPhone}
                onChange={(e) => setVisitorPhone(e.target.value)}
                disabled={loading || !!editingAppointment}
                InputProps={{
                  startAdornment: (
                    <PhoneOutlined
                      fontSize="small"
                      sx={{ mr: 1, color: 'action.active' }}
                    />
                  ),
                }}
              />
            </Grid>
          </Grid>

          {/* Appointment Timing */}
          <Typography
            variant="subtitle2"
            gutterBottom
            sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 3 }}
          >
            <EventOutlined fontSize="small" />
            Appointment Schedule
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                required
                type="datetime-local"
                label="Start Time"
                value={appointmentStart}
                onChange={(e) => handleStartTimeChange(e.target.value)}
                disabled={loading}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                required
                type="datetime-local"
                label="End Time"
                value={appointmentEnd}
                onChange={(e) => setAppointmentEnd(e.target.value)}
                disabled={loading}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Purpose of Visit"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                disabled={loading}
                placeholder="e.g., Business meeting, Personal visit, Delivery..."
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Note for Visitor"
                value={visitorNote}
                onChange={(e) => setVisitorNote(e.target.value)}
                disabled={loading}
                placeholder="Instructions or information for the visitor..."
              />
            </Grid>
          </Grid>

          {/* Additional Details */}
          <Typography
            variant="subtitle2"
            gutterBottom
            sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 3 }}
          >
            <InfoOutlined fontSize="small" />
            Additional Details
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Identity Means"
                value={identityMeans}
                onChange={(e) => setIdentityMeans(e.target.value)}
                disabled={loading}
                placeholder="e.g., National ID, Passport, Driver's License"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Permitted Companions"
                value={permittedCompanionCount}
                onChange={(e) =>
                  setPermittedCompanionCount(
                    Math.max(0, parseInt(e.target.value) || 0)
                  )
                }
                disabled={loading}
                InputProps={{
                  startAdornment: (
                    <GroupOutlined
                      fontSize="small"
                      sx={{ mr: 1, color: 'action.active' }}
                    />
                  ),
                  inputProps: { min: 0, max: 20 },
                }}
              />
            </Grid>
            <Grid size={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="⚠️ Note to Security"
                value={securityNote}
                onChange={(e) => setSecurityNote(e.target.value)}
                disabled={loading}
                placeholder="Special instructions for security personnel..."
                InputProps={{
                  startAdornment: (
                    <SecurityOutlined
                      fontSize="small"
                      sx={{
                        mr: 1,
                        color: 'error.main',
                        alignSelf: 'flex-start',
                        mt: 1,
                      }}
                    />
                  ),
                }}
                InputLabelProps={{
                  sx: {
                    color: 'error.main',
                    fontWeight: 600,
                    '&.Mui-focused': {
                      color: 'error.main',
                    },
                  },
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: 'rgba(220, 38, 38, 0.3)',
                    },
                    '&:hover fieldset': {
                      borderColor: 'error.main',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: 'error.main',
                    },
                  },
                  bgcolor: 'rgba(220, 38, 38, 0.03)',
                  borderRadius: 1,
                }}
              />
            </Grid>
          </Grid>

          {/* Vehicle Information */}
          <Typography
            variant="subtitle2"
            gutterBottom
            sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 3 }}
          >
            <DirectionsCarOutlined fontSize="small" />
            Vehicle Information
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Grid container spacing={2}>
            <Grid size={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={permitVehicle}
                    onChange={(e) => setPermitVehicle(e.target.checked)}
                    disabled={loading}
                  />
                }
                label="Permit vehicle entry"
              />
            </Grid>
            {permitVehicle && (
              <>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Expected Vehicle Count"
                    value={expectedVehicleCount}
                    onChange={(e) =>
                      setExpectedVehicleCount(
                        Math.max(0, parseInt(e.target.value) || 0)
                      )
                    }
                    disabled={loading}
                    InputProps={{
                      inputProps: { min: 0, max: 10 },
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Vehicle Description"
                    value={vehicleDescription}
                    onChange={(e) => setVehicleDescription(e.target.value)}
                    disabled={loading}
                    placeholder="e.g., Black Toyota Camry, ABC-123"
                  />
                </Grid>
              </>
            )}
          </Grid>

          {/* Options */}
          <Box sx={{ mt: 3 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={useSmsCode}
                  onChange={(e) => setUseSmsCode(e.target.checked)}
                  disabled={loading || !!editingAppointment}
                />
              }
              label="Generate SMS code (for visitors without smartphones)"
            />
          </Box>
          <Box>
            <FormControlLabel
              control={
                <Checkbox
                  checked={saveVisitor}
                  onChange={(e) => setSaveVisitor(e.target.checked)}
                  disabled={loading || !!editingAppointment}
                />
              }
              label="Save visitor for future appointments"
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading || success}
            startIcon={
              loading ? <CircularProgress size={20} /> : <EventOutlined />
            }
          >
            {loading
              ? editingAppointment
                ? 'Updating...'
                : 'Creating...'
              : editingAppointment
                ? 'Update Appointment'
                : 'Create Appointment'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
