import { useState, useEffect, useCallback } from 'react'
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
  FormHelperText,
  Collapse,
  InputAdornment,
  Paper,
  Chip,
  alpha,
  useTheme,
  Switch,
  Card,
  CardContent,
  Autocomplete,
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
  BadgeOutlined,
  BusinessOutlined,
  DescriptionOutlined,
  ScheduleOutlined,
  SmsOutlined,
  BookmarkOutlined,
  CheckCircleOutlined,
  ArrowForwardOutlined,
} from '@mui/icons-material'
import { appointmentService } from '../services/appointmentService'
import { contactService } from '../services/contactService'
import type {
  CreateAppointmentRequest,
  UpdateAppointmentRequest,
  Gender,
  Appointment,
  ContactSearchResult,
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
  const theme = useTheme()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // Form state
  const [visitorName, setVisitorName] = useState(
    editingAppointment?.visitorName || '',
  )
  const [visitorEmail, setVisitorEmail] = useState(
    editingAppointment?.visitorEmail || '',
  )
  const [visitorPhone, setVisitorPhone] = useState(
    editingAppointment?.visitorPhone || '',
  )
  const [visitorGender, setVisitorGender] = useState<Gender | ''>(
    editingAppointment?.visitorGender || '',
  )

  const [appointmentStart, setAppointmentStart] = useState(
    editingAppointment?.appointmentStart
      ? editingAppointment.appointmentStart.slice(0, 16)
      : '',
  )
  const [appointmentEnd, setAppointmentEnd] = useState(
    editingAppointment?.appointmentEnd
      ? editingAppointment.appointmentEnd.slice(0, 16)
      : '',
  )
  const [purposeType, setPurposeType] = useState('')
  const [purposeCustom, setPurposeCustom] = useState('')
  const [visitorNote, setVisitorNote] = useState(
    editingAppointment?.visitorNote || '',
  )
  const [securityNote, setSecurityNote] = useState(
    editingAppointment?.securityNote || '',
  )
  const [identityMeansType, setIdentityMeansType] = useState('')
  const [identityMeansCustom, setIdentityMeansCustom] = useState('')

  const [permittedCompanionCount, setPermittedCompanionCount] = useState(
    editingAppointment?.permittedCompanionCount || 0,
  )
  const [permitVehicle, setPermitVehicle] = useState(
    editingAppointment?.permitVehicle ?? true,
  )
  const [expectedVehicleCount, setExpectedVehicleCount] = useState(
    editingAppointment?.expectedVehicleCount || 0,
  )
  const [vehicleDescription, setVehicleDescription] = useState(
    editingAppointment?.vehicleDescription || '',
  )

  const [useSmsCode, setUseSmsCode] = useState(!!editingAppointment?.smsCode)
  const [saveVisitor, setSaveVisitor] = useState(false)
  const [visitorNickname, setVisitorNickname] = useState('')

  // Contact autocomplete state
  const [contactOptions, setContactOptions] = useState<ContactSearchResult[]>(
    [],
  )
  const [contactsLoading, setContactsLoading] = useState(false)
  const [selectedContact, setSelectedContact] =
    useState<ContactSearchResult | null>(null)

  // Fetch fresh appointment data when editing
  const [fetchingAppointment, setFetchingAppointment] = useState(false)

  // Helper function to populate form from appointment data
  const populateFormFromAppointment = useCallback(
    (appointment: Appointment | null) => {
      if (!appointment) {
        // Reset to empty form for new appointment
        setVisitorName('')
        setVisitorEmail('')
        setVisitorPhone('')
        setVisitorGender('')
        setSelectedContact(null)
        setContactOptions([])
        setAppointmentStart('')
        setAppointmentEnd('')
        setPurposeType('')
        setPurposeCustom('')
        setVisitorNote('')
        setSecurityNote('')
        setIdentityMeansType('')
        setIdentityMeansCustom('')
        setPermittedCompanionCount(0)
        setPermitVehicle(true)
        setExpectedVehicleCount(0)
        setVehicleDescription('')
        setUseSmsCode(false)
        setSaveVisitor(false)
        setVisitorNickname('')
        setError(null)
        setSuccess(false)
        return
      }

      // Populate from appointment data
      setVisitorName(appointment.visitorName || '')
      setVisitorEmail(appointment.visitorEmail || '')
      setVisitorPhone(appointment.visitorPhone || '')
      setVisitorGender(appointment.visitorGender || '')
      setSelectedContact(null)
      setContactOptions([])
      setAppointmentStart(
        appointment.appointmentStart
          ? appointment.appointmentStart.slice(0, 16)
          : '',
      )
      setAppointmentEnd(
        appointment.appointmentEnd
          ? appointment.appointmentEnd.slice(0, 16)
          : '',
      )
      // Parse existing purpose to type and custom text
      const existingPurpose = appointment.purpose || ''
      if (existingPurpose.startsWith('Other: ')) {
        setPurposeType('OTHER')
        setPurposeCustom(existingPurpose.replace('Other: ', ''))
      } else if (existingPurpose === 'Service delivery') {
        setPurposeType('SERVICE_DELIVERY')
        setPurposeCustom('')
      } else if (existingPurpose === 'Official/Business meeting') {
        setPurposeType('BUSINESS_MEETING')
        setPurposeCustom('')
      } else if (existingPurpose === 'Personal visit') {
        setPurposeType('PERSONAL_VISIT')
        setPurposeCustom('')
      } else {
        setPurposeType('')
        setPurposeCustom('')
      }
      setVisitorNote(appointment.visitorNote || '')
      setSecurityNote(appointment.securityNote || '')
      // Parse existing identityMeans to type and custom text
      const existingIdentityMeans = appointment.identityMeans || ''
      if (existingIdentityMeans.startsWith('ID from other Organization: ')) {
        setIdentityMeansType('OTHER_ORG')
        setIdentityMeansCustom(
          existingIdentityMeans.replace('ID from other Organization: ', ''),
        )
      } else if (existingIdentityMeans.startsWith('Other: ')) {
        setIdentityMeansType('OTHER')
        setIdentityMeansCustom(existingIdentityMeans.replace('Other: ', ''))
      } else if (existingIdentityMeans === 'National Identity Card') {
        setIdentityMeansType('NID')
        setIdentityMeansCustom('')
      } else if (existingIdentityMeans === 'International Passport') {
        setIdentityMeansType('PASSPORT')
        setIdentityMeansCustom('')
      } else {
        setIdentityMeansType('')
        setIdentityMeansCustom('')
      }
      setPermittedCompanionCount(appointment.permittedCompanionCount || 0)
      setPermitVehicle(appointment.permitVehicle ?? true)
      setExpectedVehicleCount(appointment.expectedVehicleCount || 0)
      setVehicleDescription(appointment.vehicleDescription || '')
      setUseSmsCode(!!appointment.smsCode)
      setSaveVisitor(false)
      setVisitorNickname('')
      setError(null)
      setSuccess(false)
    },
    [],
  )

  // Effect to fetch fresh appointment data when dialog opens in edit mode
  useEffect(() => {
    if (open && editingAppointment?.id) {
      // Fetch fresh data from database
      setFetchingAppointment(true)
      setError(null)
      appointmentService
        .getAppointment(editingAppointment.id)
        .then((freshAppointment) => {
          populateFormFromAppointment(freshAppointment)
        })
        .catch((err) => {
          console.error('Failed to fetch appointment:', err)
          setError('Failed to load appointment data. Please try again.')
          // Fall back to the passed-in data if API fails
          populateFormFromAppointment(editingAppointment)
        })
        .finally(() => {
          setFetchingAppointment(false)
        })
    } else if (open && !editingAppointment) {
      // New appointment - reset form
      populateFormFromAppointment(null)
    }
  }, [open, editingAppointment?.id, populateFormFromAppointment])

  // Debounced contact search function
  const searchContacts = useCallback(async (searchTerm: string) => {
    if (!searchTerm || searchTerm.length < 2) {
      setContactOptions([])
      return
    }

    setContactsLoading(true)
    try {
      const results = await contactService.searchContacts(searchTerm)
      setContactOptions(results)
    } catch (err) {
      console.error('Failed to search contacts:', err)
      setContactOptions([])
    } finally {
      setContactsLoading(false)
    }
  }, [])

  // Handle contact selection - autofill visitor fields
  const handleContactSelect = (contact: ContactSearchResult | null) => {
    setSelectedContact(contact)
    if (contact) {
      setVisitorName(contact.contactName)
      if (contact.email) setVisitorEmail(contact.email)
      if (contact.phone) setVisitorPhone(contact.phone)
      if (contact.gender) setVisitorGender(contact.gender as Gender)
      if (contact.nickname) setVisitorNickname(contact.nickname)
    }
  }

  const handleClose = () => {
    if (!loading && !fetchingAppointment) {
      resetForm()
      onClose()
    }
  }

  const resetForm = () => {
    // Simply reset to empty form state
    populateFormFromAppointment(null)
  }

  const getIdentityMeansValue = (): string => {
    switch (identityMeansType) {
      case 'NID':
        return 'National Identity Card'
      case 'PASSPORT':
        return 'International Passport'
      case 'OTHER_ORG':
        return identityMeansCustom.trim()
          ? `ID from other Organization: ${identityMeansCustom.trim()}`
          : ''
      case 'OTHER':
        return identityMeansCustom.trim()
          ? `Other: ${identityMeansCustom.trim()}`
          : ''
      default:
        return ''
    }
  }

  const getPurposeValue = (): string => {
    switch (purposeType) {
      case 'SERVICE_DELIVERY':
        return 'Service delivery'
      case 'BUSINESS_MEETING':
        return 'Official/Business meeting'
      case 'PERSONAL_VISIT':
        return 'Personal visit'
      case 'OTHER':
        return purposeCustom.trim() ? `Other: ${purposeCustom.trim()}` : ''
      default:
        return ''
    }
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
        purpose: getPurposeValue() || undefined,
        visitorNote: visitorNote.trim() || undefined,
        securityNote: securityNote.trim() || undefined,
        identityMeans: getIdentityMeansValue() || undefined,
        permittedCompanionCount,
        permitVehicle,
        expectedVehicleCount: permitVehicle ? expectedVehicleCount : 0,
        vehicleDescription: vehicleDescription.trim() || undefined,
        useSmsCode,
        saveVisitor,
        visitorNickname: visitorNickname.trim() || undefined,
      }

      if (editingAppointment) {
        // Update existing appointment
        const updateRequest: UpdateAppointmentRequest = {
          appointmentStart,
          appointmentEnd,
          purpose: getPurposeValue(),
          visitorNote: visitorNote.trim() || undefined,
          securityNote: securityNote.trim() || undefined,
          identityMeans: getIdentityMeansValue() || undefined,
          permittedCompanionCount,
          permitVehicle,
          expectedVehicleCount: permitVehicle ? expectedVehicleCount : 0,
          vehicleDescription: vehicleDescription.trim() || undefined,
        }
        await appointmentService.updateAppointment(
          editingAppointment.id,
          updateRequest,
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
          `Failed to ${editingAppointment ? 'update' : 'create'} appointment`,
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

  // Section Header Component for consistent styling
  const SectionHeader = ({
    icon,
    title,
    subtitle,
    color = 'primary',
  }: {
    icon: React.ReactNode
    title: string
    subtitle?: string
    color?: 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success'
  }) => (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        mb: 2.5,
        pb: 1.5,
        borderBottom: `2px solid ${alpha(theme.palette[color].main, 0.15)}`,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 36,
          height: 36,
          borderRadius: '10px',
          background: `linear-gradient(135deg, ${alpha(theme.palette[color].main, 0.15)} 0%, ${alpha(theme.palette[color].main, 0.08)} 100%)`,
          color: `${color}.main`,
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography variant="subtitle1" fontWeight={600} color="text.primary">
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="caption" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
  )

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          maxHeight: '90vh',
          background: `linear-gradient(180deg, ${alpha(theme.palette.background.paper, 1)} 0%, ${alpha(theme.palette.background.default, 0.95)} 100%)`,
          boxShadow: '0 24px 48px rgba(0, 0, 0, 0.12)',
        },
      }}
    >
      {/* Modern Header */}
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pb: 2,
          pt: 2.5,
          px: 3,
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 48,
              height: 48,
              borderRadius: '14px',
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
              boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.4)}`,
            }}
          >
            <EventOutlined sx={{ color: 'white', fontSize: 26 }} />
          </Box>
          <Box>
            <Typography variant="h5" fontWeight={700} color="text.primary">
              {editingAppointment ? 'Edit Appointment' : 'New Appointment'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {editingAppointment
                ? 'Update appointment details'
                : 'Schedule a visitor appointment'}
            </Typography>
          </Box>
        </Box>
        <IconButton
          onClick={handleClose}
          disabled={loading}
          size="small"
          sx={{
            bgcolor: alpha(theme.palette.action.active, 0.08),
            '&:hover': {
              bgcolor: alpha(theme.palette.error.main, 0.1),
              color: 'error.main',
            },
          }}
        >
          <CloseOutlined />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent
          sx={{
            px: 3,
            py: 3,
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
            bgcolor: 'transparent',
          }}
        >
          {error && (
            <Alert
              severity="error"
              variant="filled"
              sx={{ borderRadius: 2 }}
              onClose={() => setError(null)}
            >
              {error}
            </Alert>
          )}

          {fetchingAppointment && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                py: 4,
              }}
            >
              <CircularProgress size={40} />
              <Typography sx={{ ml: 2, color: 'text.secondary' }}>
                Loading appointment data...
              </Typography>
            </Box>
          )}

          {!fetchingAppointment && success && (
            <Alert
              severity="success"
              variant="filled"
              sx={{ borderRadius: 2 }}
              icon={<CheckCircleOutlined />}
            >
              Appointment created successfully! Visitor will receive an email
              with QR code.
            </Alert>
          )}

          {/* Visitor Information Card */}
          {!fetchingAppointment && (
            <>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                  bgcolor: alpha(theme.palette.background.paper, 0.8),
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.08)}`,
                    borderColor: alpha(theme.palette.primary.main, 0.2),
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <SectionHeader
                    icon={<PersonOutlined />}
                    title="Visitor Information"
                    subtitle="Enter the visitor's personal details"
                  />

                  <Grid container spacing={2.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Autocomplete
                        freeSolo
                        options={contactOptions}
                        getOptionLabel={(option) =>
                          typeof option === 'string'
                            ? option
                            : option.displayLabel
                        }
                        loading={contactsLoading}
                        value={selectedContact}
                        inputValue={visitorName}
                        onInputChange={(_event, newInputValue, reason) => {
                          if (reason === 'input') {
                            setVisitorName(newInputValue)
                            searchContacts(newInputValue)
                          } else if (reason === 'clear') {
                            setVisitorName('')
                            setSelectedContact(null)
                            setContactOptions([])
                          }
                        }}
                        onChange={(_event, newValue) => {
                          if (typeof newValue === 'string') {
                            setVisitorName(newValue)
                            setSelectedContact(null)
                          } else {
                            handleContactSelect(newValue)
                          }
                        }}
                        disabled={loading || !!editingAppointment}
                        isOptionEqualToValue={(option, value) =>
                          option.id === value.id
                        }
                        filterOptions={(x) => x} // Disable client-side filtering, we use server search
                        slotProps={{
                          paper: {
                            sx: {
                              background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
                              border: 'none',
                              boxShadow: `0 8px 32px ${alpha(theme.palette.primary.main, 0.35)}`,
                              borderRadius: 3,
                              mt: 1,
                              overflow: 'hidden',
                              '& .MuiAutocomplete-listbox': {
                                py: 1,
                              },
                              '& .MuiAutocomplete-option': {
                                py: 1.5,
                                px: 2,
                                mx: 1,
                                my: 0.5,
                                borderRadius: 2,
                                color: 'white',
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                  bgcolor: alpha(
                                    theme.palette.common.white,
                                    0.15,
                                  ),
                                  transform: 'translateX(4px)',
                                },
                                '&[aria-selected="true"]': {
                                  bgcolor: alpha(
                                    theme.palette.common.white,
                                    0.25,
                                  ),
                                },
                              },
                              '& .MuiAutocomplete-noOptions': {
                                color: alpha(theme.palette.common.white, 0.7),
                              },
                            },
                          },
                        }}
                        renderOption={(props, option) => (
                          <Box component="li" {...props} key={option.id}>
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1.5,
                              }}
                            >
                              <Box
                                sx={{
                                  width: 40,
                                  height: 40,
                                  borderRadius: '50%',
                                  bgcolor: alpha(
                                    theme.palette.common.white,
                                    0.2,
                                  ),
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                <PersonOutlined
                                  sx={{ color: 'white', fontSize: 20 }}
                                />
                              </Box>
                              <Box
                                sx={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  minWidth: 0,
                                }}
                              >
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontWeight: 600,
                                    color: 'white',
                                    lineHeight: 1.3,
                                  }}
                                >
                                  {option.contactName}
                                  {option.nickname && (
                                    <Typography
                                      component="span"
                                      variant="body2"
                                      sx={{
                                        color: alpha(
                                          theme.palette.common.white,
                                          0.7,
                                        ),
                                        ml: 1,
                                        fontWeight: 400,
                                      }}
                                    >
                                      ({option.nickname})
                                    </Typography>
                                  )}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  sx={{
                                    color: alpha(
                                      theme.palette.common.white,
                                      0.7,
                                    ),
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {[option.email, option.phone]
                                    .filter(Boolean)
                                    .join(' • ')}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        )}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            fullWidth
                            required
                            label="Visitor Name"
                            placeholder="First Name, Middle Name, Last Name"
                            helperText="Legal name for identification"
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: 2,
                                bgcolor: alpha(
                                  theme.palette.background.default,
                                  0.5,
                                ),
                              },
                            }}
                            InputProps={{
                              ...params.InputProps,
                              startAdornment: (
                                <>
                                  <InputAdornment position="start">
                                    <PersonOutlined
                                      fontSize="small"
                                      sx={{ color: 'primary.main' }}
                                    />
                                  </InputAdornment>
                                  {params.InputProps.startAdornment}
                                </>
                              ),
                              endAdornment: (
                                <>
                                  {contactsLoading ? (
                                    <CircularProgress
                                      color="inherit"
                                      size={20}
                                    />
                                  ) : null}
                                  {params.InputProps.endAdornment}
                                </>
                              ),
                            }}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormControl fullWidth>
                        <InputLabel>Gender</InputLabel>
                        <Select
                          value={visitorGender}
                          onChange={(e) =>
                            setVisitorGender(e.target.value as Gender)
                          }
                          label="Gender"
                          disabled={loading || !!editingAppointment}
                          sx={{
                            borderRadius: 2,
                            bgcolor: alpha(
                              theme.palette.background.default,
                              0.5,
                            ),
                          }}
                        >
                          <MenuItem value="">Not specified</MenuItem>
                          <MenuItem value="MALE">Male</MenuItem>
                          <MenuItem value="FEMALE">Female</MenuItem>
                        </Select>
                        <FormHelperText>
                          Specifying gender helps identity verification at
                          access point
                        </FormHelperText>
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
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: alpha(
                              theme.palette.background.default,
                              0.5,
                            ),
                          },
                        }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <EmailOutlined
                                fontSize="small"
                                sx={{ color: 'primary.main' }}
                              />
                            </InputAdornment>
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
                        helperText="Enter with country code (e.g., +1 for US, +234 for Nigeria)"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: alpha(
                              theme.palette.background.default,
                              0.5,
                            ),
                          },
                        }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <PhoneOutlined
                                fontSize="small"
                                sx={{ color: 'primary.main' }}
                              />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              {/* Appointment Schedule Card */}
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                  bgcolor: alpha(theme.palette.background.paper, 0.8),
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    boxShadow: `0 4px 20px ${alpha(theme.palette.info.main, 0.08)}`,
                    borderColor: alpha(theme.palette.info.main, 0.2),
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <SectionHeader
                    icon={<ScheduleOutlined />}
                    title="Appointment Schedule"
                    subtitle="Set the date, time, and purpose of visit"
                    color="info"
                  />

                  <Grid container spacing={2.5}>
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
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: alpha(
                              theme.palette.background.default,
                              0.5,
                            ),
                          },
                        }}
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
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: alpha(
                              theme.palette.background.default,
                              0.5,
                            ),
                          },
                        }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormControl fullWidth>
                        <InputLabel>Purpose of Visit</InputLabel>
                        <Select
                          value={purposeType}
                          onChange={(e) => {
                            setPurposeType(e.target.value)
                            if (e.target.value !== 'OTHER') {
                              setPurposeCustom('')
                            }
                          }}
                          label="Purpose of Visit"
                          disabled={loading}
                          sx={{
                            borderRadius: 2,
                            bgcolor: alpha(
                              theme.palette.background.default,
                              0.5,
                            ),
                          }}
                        >
                          <MenuItem value="">Not specified</MenuItem>
                          <MenuItem value="SERVICE_DELIVERY">
                            Service delivery
                          </MenuItem>
                          <MenuItem value="BUSINESS_MEETING">
                            Official/Business meeting
                          </MenuItem>
                          <MenuItem value="PERSONAL_VISIT">
                            Personal visit
                          </MenuItem>
                          <MenuItem value="OTHER">Other</MenuItem>
                        </Select>
                        <FormHelperText sx={{ mx: 0.5 }}>
                          {purposeType === '' &&
                            'Select the reason for the visit'}
                          {purposeType === 'SERVICE_DELIVERY' &&
                            'Visitor is coming to deliver goods or services'}
                          {purposeType === 'BUSINESS_MEETING' &&
                            'Official or business-related appointment'}
                          {purposeType === 'PERSONAL_VISIT' &&
                            'Personal or social visit'}
                          {purposeType === 'OTHER' &&
                            'Please specify the purpose of visit below'}
                        </FormHelperText>
                      </FormControl>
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
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: alpha(
                              theme.palette.background.default,
                              0.5,
                            ),
                          },
                        }}
                      />
                    </Grid>
                    <Collapse
                      in={purposeType === 'OTHER'}
                      timeout="auto"
                      unmountOnExit
                      sx={{ width: '100%' }}
                    >
                      <Grid container spacing={2.5} sx={{ mt: 0, px: 1 }}>
                        <Grid size={{ xs: 12 }}>
                          <TextField
                            fullWidth
                            label="Specify Purpose"
                            value={purposeCustom}
                            onChange={(e) => setPurposeCustom(e.target.value)}
                            disabled={loading}
                            placeholder="Enter the purpose of this visit..."
                            helperText="Please describe why the visitor is coming"
                            required
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: 2,
                                bgcolor: alpha(
                                  theme.palette.background.default,
                                  0.5,
                                ),
                              },
                            }}
                            InputProps={{
                              startAdornment: (
                                <InputAdornment position="start">
                                  <DescriptionOutlined
                                    fontSize="small"
                                    sx={{ color: 'info.main' }}
                                  />
                                </InputAdornment>
                              ),
                            }}
                          />
                        </Grid>
                      </Grid>
                    </Collapse>
                  </Grid>
                </CardContent>
              </Card>

              {/* Additional Details Card */}
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                  bgcolor: alpha(theme.palette.background.paper, 0.8),
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    boxShadow: `0 4px 20px ${alpha(theme.palette.secondary.main, 0.08)}`,
                    borderColor: alpha(theme.palette.secondary.main, 0.2),
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <SectionHeader
                    icon={<BadgeOutlined />}
                    title="Verification & Security"
                    subtitle="Identity verification and security instructions"
                    color="secondary"
                  />

                  <Grid container spacing={2.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormControl fullWidth>
                        <InputLabel>Identity Means</InputLabel>
                        <Select
                          value={identityMeansType}
                          onChange={(e) => {
                            setIdentityMeansType(e.target.value)
                            if (
                              e.target.value !== 'OTHER_ORG' &&
                              e.target.value !== 'OTHER'
                            ) {
                              setIdentityMeansCustom('')
                            }
                          }}
                          label="Identity Means"
                          disabled={loading}
                          sx={{
                            borderRadius: 2,
                            bgcolor: alpha(
                              theme.palette.background.default,
                              0.5,
                            ),
                          }}
                          startAdornment={
                            <InputAdornment position="start">
                              <BadgeOutlined
                                fontSize="small"
                                sx={{ color: 'secondary.main' }}
                              />
                            </InputAdornment>
                          }
                        >
                          <MenuItem value="">Not specified</MenuItem>
                          <MenuItem value="NID">
                            National Identity Card
                          </MenuItem>
                          <MenuItem value="PASSPORT">
                            International Passport
                          </MenuItem>
                          <MenuItem value="OTHER_ORG">
                            ID from other Organization
                          </MenuItem>
                          <MenuItem value="OTHER">
                            Other means of identity
                          </MenuItem>
                        </Select>
                        <FormHelperText sx={{ mx: 0.5 }}>
                          {identityMeansType === '' &&
                            'Leaves verification to the discretion of access control personnel'}
                          {identityMeansType === 'NID' &&
                            'Visitor will present their National Identity Card at access point'}
                          {identityMeansType === 'PASSPORT' &&
                            'Visitor will present their International Passport at access point'}
                          {identityMeansType === 'OTHER_ORG' &&
                            'Specify the organization/institution that issued the ID'}
                          {identityMeansType === 'OTHER' &&
                            'Describe the identity document the visitor will present'}
                        </FormHelperText>
                      </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Permitted Companions"
                        value={permittedCompanionCount}
                        onChange={(e) =>
                          setPermittedCompanionCount(
                            Math.max(0, parseInt(e.target.value) || 0),
                          )
                        }
                        disabled={loading}
                        helperText="Number of additional guests allowed"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: alpha(
                              theme.palette.background.default,
                              0.5,
                            ),
                          },
                        }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <GroupOutlined
                                fontSize="small"
                                sx={{ color: 'secondary.main' }}
                              />
                            </InputAdornment>
                          ),
                          inputProps: { min: 0, max: 20 },
                        }}
                      />
                    </Grid>
                    <Collapse
                      in={identityMeansType === 'OTHER_ORG'}
                      timeout="auto"
                      unmountOnExit
                      sx={{ width: '100%' }}
                    >
                      <Grid container spacing={2.5} sx={{ mt: 0, px: 1 }}>
                        <Grid size={{ xs: 12 }}>
                          <TextField
                            fullWidth
                            label="Organization/Institution Name"
                            value={identityMeansCustom}
                            onChange={(e) =>
                              setIdentityMeansCustom(e.target.value)
                            }
                            disabled={loading}
                            placeholder="e.g., ABC University, XYZ Corporation"
                            helperText="Enter the name of the organization that issued the ID card"
                            required
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: 2,
                                bgcolor: alpha(
                                  theme.palette.background.default,
                                  0.5,
                                ),
                              },
                            }}
                            InputProps={{
                              startAdornment: (
                                <InputAdornment position="start">
                                  <BusinessOutlined
                                    fontSize="small"
                                    sx={{ color: 'secondary.main' }}
                                  />
                                </InputAdornment>
                              ),
                            }}
                          />
                        </Grid>
                      </Grid>
                    </Collapse>
                    <Collapse
                      in={identityMeansType === 'OTHER'}
                      timeout="auto"
                      unmountOnExit
                      sx={{ width: '100%' }}
                    >
                      <Grid container spacing={2.5} sx={{ mt: 0, px: 1 }}>
                        <Grid size={{ xs: 12 }}>
                          <TextField
                            fullWidth
                            label="Specify Identity Means"
                            value={identityMeansCustom}
                            onChange={(e) =>
                              setIdentityMeansCustom(e.target.value)
                            }
                            disabled={loading}
                            placeholder="e.g., Driver's License, Work Permit"
                            helperText="Describe what identity document the visitor will present"
                            required
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: 2,
                                bgcolor: alpha(
                                  theme.palette.background.default,
                                  0.5,
                                ),
                              },
                            }}
                            InputProps={{
                              startAdornment: (
                                <InputAdornment position="start">
                                  <DescriptionOutlined
                                    fontSize="small"
                                    sx={{ color: 'secondary.main' }}
                                  />
                                </InputAdornment>
                              ),
                            }}
                          />
                        </Grid>
                      </Grid>
                    </Collapse>
                    <Grid size={12}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          border: `1px solid ${alpha(theme.palette.error.main, 0.3)}`,
                          bgcolor: alpha(theme.palette.error.main, 0.04),
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 1.5,
                            mb: 1.5,
                          }}
                        >
                          <SecurityOutlined
                            sx={{ color: 'error.main', fontSize: 20 }}
                          />
                          <Typography
                            variant="subtitle2"
                            color="error.main"
                            fontWeight={600}
                          >
                            Security Note - special note for security personnel
                          </Typography>
                        </Box>
                        <TextField
                          fullWidth
                          multiline
                          rows={4}
                          value={securityNote}
                          onChange={(e) => setSecurityNote(e.target.value)}
                          disabled={loading}
                          placeholder={`Few examples from other Vipass users:\n1. The guest has been informed not to arrive with a bag; please enforce compliance.\n2. During checkout, pay special attention to...\n3. Record items brought in and cross-check them during checkout.`}
                          variant="outlined"
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              bgcolor: 'background.paper',
                              borderRadius: 2,
                              '& fieldset': {
                                borderColor: alpha(
                                  theme.palette.error.main,
                                  0.2,
                                ),
                              },
                              '&:hover fieldset': {
                                borderColor: 'error.main',
                              },
                              '&.Mui-focused fieldset': {
                                borderColor: 'error.main',
                              },
                            },
                          }}
                        />
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            mt: 1.5,
                            display: 'block',
                            fontStyle: 'italic',
                          }}
                        >
                          Note: Acceptable requests depend on the
                          security/access policy of your organization or use
                          case
                        </Typography>
                      </Paper>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              {/* Vehicle Information Card */}
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                  bgcolor: alpha(theme.palette.background.paper, 0.8),
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    boxShadow: `0 4px 20px ${alpha(theme.palette.warning.main, 0.08)}`,
                    borderColor: alpha(theme.palette.warning.main, 0.2),
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <SectionHeader
                    icon={<DirectionsCarOutlined />}
                    title="Vehicle Information"
                    subtitle="Optional vehicle access permissions"
                    color="warning"
                  />

                  <Grid container spacing={2.5}>
                    <Grid size={12}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          bgcolor: permitVehicle
                            ? alpha(theme.palette.success.main, 0.06)
                            : alpha(theme.palette.action.active, 0.04),
                          border: `1px solid ${permitVehicle ? alpha(theme.palette.success.main, 0.2) : alpha(theme.palette.divider, 0.1)}`,
                          transition: 'all 0.2s ease-in-out',
                        }}
                      >
                        <FormControlLabel
                          control={
                            <Switch
                              checked={permitVehicle}
                              onChange={(e) =>
                                setPermitVehicle(e.target.checked)
                              }
                              disabled={loading}
                              color="success"
                            />
                          }
                          label={
                            <Box sx={{ ml: 0.5 }}>
                              <Typography variant="body2" fontWeight={600}>
                                Permit vehicle entry
                              </Typography>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                Allow visitor to drive into the premises
                              </Typography>
                            </Box>
                          }
                          sx={{ m: 0 }}
                        />
                      </Paper>
                    </Grid>
                    <Collapse
                      in={permitVehicle}
                      timeout="auto"
                      unmountOnExit
                      sx={{ width: '100%' }}
                    >
                      <Grid container spacing={2.5} sx={{ mt: 0, px: 1 }}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <TextField
                            fullWidth
                            type="number"
                            label="Expected Vehicle Count"
                            value={expectedVehicleCount}
                            onChange={(e) =>
                              setExpectedVehicleCount(
                                Math.max(0, parseInt(e.target.value) || 0),
                              )
                            }
                            disabled={loading}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: 2,
                                bgcolor: alpha(
                                  theme.palette.background.default,
                                  0.5,
                                ),
                              },
                            }}
                            InputProps={{
                              inputProps: { min: 0, max: 10 },
                              startAdornment: (
                                <InputAdornment position="start">
                                  <DirectionsCarOutlined
                                    fontSize="small"
                                    sx={{ color: 'warning.main' }}
                                  />
                                </InputAdornment>
                              ),
                            }}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <TextField
                            fullWidth
                            label="Vehicle Description"
                            value={vehicleDescription}
                            onChange={(e) =>
                              setVehicleDescription(e.target.value)
                            }
                            disabled={loading}
                            placeholder="e.g., Black Toyota Camry, ABC-123"
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: 2,
                                bgcolor: alpha(
                                  theme.palette.background.default,
                                  0.5,
                                ),
                              },
                            }}
                          />
                        </Grid>
                      </Grid>
                    </Collapse>
                  </Grid>
                </CardContent>
              </Card>

              {/* Quick Options Card */}
              <Card
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                  bgcolor: alpha(theme.palette.background.paper, 0.8),
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    boxShadow: `0 4px 20px ${alpha(theme.palette.success.main, 0.08)}`,
                    borderColor: alpha(theme.palette.success.main, 0.2),
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <SectionHeader
                    icon={<InfoOutlined />}
                    title="Additional Options"
                    subtitle="Extra settings for this appointment"
                    color="success"
                  />

                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          bgcolor: useSmsCode
                            ? alpha(theme.palette.info.main, 0.06)
                            : alpha(theme.palette.action.active, 0.04),
                          border: `1px solid ${useSmsCode ? alpha(theme.palette.info.main, 0.2) : alpha(theme.palette.divider, 0.1)}`,
                          transition: 'all 0.2s ease-in-out',
                        }}
                      >
                        <FormControlLabel
                          control={
                            <Switch
                              checked={useSmsCode}
                              onChange={(e) => setUseSmsCode(e.target.checked)}
                              disabled={loading || !!editingAppointment}
                              color="info"
                            />
                          }
                          label={
                            <Box sx={{ ml: 0.5 }}>
                              <Box
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 1,
                                }}
                              >
                                <SmsOutlined
                                  sx={{ fontSize: 18, color: 'info.main' }}
                                />
                                <Typography variant="body2" fontWeight={600}>
                                  SMS Code
                                </Typography>
                              </Box>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                For visitors without smartphones
                              </Typography>
                            </Box>
                          }
                          sx={{ m: 0, alignItems: 'flex-start' }}
                        />
                        <Collapse in={useSmsCode} timeout="auto" unmountOnExit>
                          <Box
                            sx={{
                              mt: 1.5,
                              p: 1.5,
                              borderRadius: 1.5,
                              bgcolor: alpha(theme.palette.info.main, 0.08),
                              border: `1px dashed ${alpha(theme.palette.info.main, 0.3)}`,
                            }}
                          >
                            <Typography
                              variant="caption"
                              color="info.main"
                              fontWeight={500}
                            >
                              Please ensure the phone number entered in the
                              Visitor Information section is correct and in the
                              correct format
                            </Typography>
                          </Box>
                        </Collapse>
                      </Paper>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          bgcolor: saveVisitor
                            ? alpha(theme.palette.success.main, 0.06)
                            : alpha(theme.palette.action.active, 0.04),
                          border: `1px solid ${saveVisitor ? alpha(theme.palette.success.main, 0.2) : alpha(theme.palette.divider, 0.1)}`,
                          transition: 'all 0.2s ease-in-out',
                        }}
                      >
                        <FormControlLabel
                          control={
                            <Switch
                              checked={saveVisitor}
                              onChange={(e) => setSaveVisitor(e.target.checked)}
                              disabled={loading || !!editingAppointment}
                              color="success"
                            />
                          }
                          label={
                            <Box sx={{ ml: 0.5 }}>
                              <Box
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 1,
                                }}
                              >
                                <BookmarkOutlined
                                  sx={{ fontSize: 18, color: 'success.main' }}
                                />
                                <Typography variant="body2" fontWeight={600}>
                                  Save Visitor Information
                                </Typography>
                              </Box>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                Ideal for frequent visitors
                              </Typography>
                            </Box>
                          }
                          sx={{ m: 0, alignItems: 'flex-start' }}
                        />
                        <Collapse in={saveVisitor} timeout="auto" unmountOnExit>
                          <Box
                            sx={{
                              mt: 1.5,
                              p: 1.5,
                              borderRadius: 1.5,
                              bgcolor: alpha(theme.palette.success.main, 0.08),
                              border: `1px dashed ${alpha(theme.palette.success.main, 0.3)}`,
                            }}
                          >
                            <Typography
                              variant="caption"
                              color="success.main"
                              fontWeight={500}
                              sx={{ display: 'block', mb: 1.5 }}
                            >
                              Visitor information will be saved in your contacts
                            </Typography>
                            <TextField
                              fullWidth
                              size="small"
                              label="Nickname / Casual Name"
                              placeholder="e.g., Johnny, Dr. Smith, Aunt Mary"
                              value={visitorNickname}
                              onChange={(e) =>
                                setVisitorNickname(e.target.value)
                              }
                              disabled={loading}
                              helperText="Optional - a friendly name to identify this contact"
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: 1.5,
                                  bgcolor: alpha(
                                    theme.palette.background.paper,
                                    0.8,
                                  ),
                                },
                                '& .MuiFormHelperText-root': {
                                  color: 'text.secondary',
                                  fontSize: '0.7rem',
                                },
                              }}
                            />
                          </Box>
                        </Collapse>
                      </Paper>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </>
          )}
        </DialogContent>

        <DialogActions
          sx={{
            px: 3,
            py: 2.5,
            bgcolor: alpha(theme.palette.background.default, 0.5),
            borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            gap: 1.5,
          }}
        >
          <Button
            onClick={handleClose}
            disabled={loading || fetchingAppointment}
            variant="outlined"
            sx={{
              borderRadius: 2,
              px: 3,
              borderColor: alpha(theme.palette.divider, 0.3),
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: alpha(theme.palette.primary.main, 0.04),
              },
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading || success || fetchingAppointment}
            sx={{
              borderRadius: 2,
              px: 4,
              py: 1.2,
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
              boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.4)}`,
              '&:hover': {
                background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
                boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.5)}`,
              },
              '&:disabled': {
                background: theme.palette.action.disabledBackground,
                boxShadow: 'none',
              },
            }}
            endIcon={
              loading ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <ArrowForwardOutlined />
              )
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
