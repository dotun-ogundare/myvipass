import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  TextField,
  Alert,
  Divider,
  Grid,
  Chip,
  CircularProgress,
  IconButton,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material'
import {
  ArrowBack,
  QrCodeScanner,
  CheckCircle,
  Error,
  Person,
  Business,
  CalendarToday,
  DirectionsCarOutlined,
  GroupOutlined,
  Close,
  Login,
  Logout,
} from '@mui/icons-material'
import { format, parseISO } from 'date-fns'
import { useAuth } from '../contexts/AuthContext'
import {
  checkInService,
  type CheckInRequest,
  type CheckInResponse,
} from '../services/checkInService'

export default function CheckInPage() {
  const navigate = useNavigate()
  const [scanning, setScanning] = useState(false)
  const [shouldStartScanner, setShouldStartScanner] = useState(false)
  const [manualCode, setManualCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [validationResult, setValidationResult] =
    useState<CheckInResponse | null>(null)
  const [showResultDialog, setShowResultDialog] = useState(false)
  const [securityNote, setSecurityNote] = useState('')
  const [actualCompanions, setActualCompanions] = useState<number | undefined>()
  const [actualVehicles, setActualVehicles] = useState<number | undefined>()
  const [lastScannedCode, setLastScannedCode] = useState<{
    qrPayload?: string
    smsCode?: string
  } | null>(null)

  const html5QrCodeRef = useRef<Html5Qrcode | null>(null)

  // Start scanner after the qr-reader element is rendered
  useEffect(() => {
    if (shouldStartScanner && scanning) {
      const initScanner = async () => {
        try {
          // Small delay to ensure DOM is ready
          await new Promise((resolve) => setTimeout(resolve, 100))

          const qrReaderElement = document.getElementById('qr-reader')
          if (!qrReaderElement) {
            throw new Error('QR reader element not found in DOM')
          }

          html5QrCodeRef.current = new Html5Qrcode('qr-reader')

          const config = { fps: 10, qrbox: { width: 250, height: 250 } }

          await html5QrCodeRef.current.start(
            { facingMode: 'environment' },
            config,
            async (decodedText) => {
              console.log('QR Code scanned:', decodedText)
              await handleQrScan(decodedText)
            },
            () => {
              // Scanning error - ignore, camera is just processing
            }
          )
          setShouldStartScanner(false)
        } catch (err: any) {
          console.error('Error starting scanner:', err)
          console.error('Error name:', err?.name)
          console.error('Error message:', err?.message)

          let errorMessage = 'Failed to start camera. '

          if (
            err.name === 'NotAllowedError' ||
            err.message?.includes('Permission')
          ) {
            errorMessage +=
              'Camera permission denied. Please allow camera access in your browser settings and try again.'
          } else if (err.name === 'NotFoundError') {
            errorMessage += 'No camera found on this device.'
          } else if (err.name === 'NotReadableError') {
            errorMessage +=
              'Camera is already in use by another application. Please close other apps using the camera and try again.'
          } else if (
            err.name === 'NotSupportedError' ||
            err.message?.includes('HTTPS')
          ) {
            errorMessage +=
              'Camera access requires HTTPS connection. Please access this page via HTTPS or use manual code entry below.'
          } else {
            errorMessage +=
              'Please check camera permissions in your browser and Windows settings, or use manual code entry below.'
          }

          errorMessage += ` [Debug: ${err?.name || 'Unknown'}: ${err?.message || String(err)}]`

          setError(errorMessage)
          setScanning(false)
          setShouldStartScanner(false)
        }
      }

      initScanner()
    }
  }, [shouldStartScanner, scanning])

  const startScanning = () => {
    setError(null)
    setScanning(true)
    setShouldStartScanner(true)
  }

  const stopScanning = async () => {
    if (html5QrCodeRef.current) {
      try {
        await html5QrCodeRef.current.stop()
        html5QrCodeRef.current.clear()
        html5QrCodeRef.current = null
      } catch (err) {
        console.error('Error stopping scanner:', err)
      }
    }
    setScanning(false)
    setShouldStartScanner(false)
  }

  const handleQrScan = async (qrPayload: string) => {
    await stopScanning()
    await validateCode({ qrPayload })
  }

  const handleManualCheckIn = async () => {
    if (!manualCode.trim()) {
      setError('Please enter a code')
      return
    }
    await validateCode({ smsCode: manualCode.trim() })
  }

  // Step 1: Validate the code and show appointment details
  const validateCode = async (codeData: {
    qrPayload?: string
    smsCode?: string
  }) => {
    setLoading(true)
    setError(null)

    try {
      const result = await checkInService.validate(codeData)
      setValidationResult(result)
      setLastScannedCode(codeData)
      setShowResultDialog(true)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to validate code')
    } finally {
      setLoading(false)
    }
  }

  // Step 2: Actually check in the visitor (after security reviews details)
  const handleCheckIn = async () => {
    if (!lastScannedCode) return

    setActionLoading(true)
    setError(null)

    try {
      const request: CheckInRequest = {
        ...lastScannedCode,
        securityNote: securityNote.trim() || undefined,
        actualCompanions: actualCompanions,
        actualVehicles: actualVehicles,
      }

      const result = await checkInService.checkIn(request)
      setValidationResult(result)

      // Clear form on success
      if (result.isValid) {
        setManualCode('')
        setSecurityNote('')
        setActualCompanions(undefined)
        setActualVehicles(undefined)
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to check in visitor')
    } finally {
      setActionLoading(false)
    }
  }

  // Step 2 (alternative): Check out the visitor
  const handleCheckOut = async () => {
    if (!lastScannedCode) return

    setActionLoading(true)
    setError(null)

    try {
      const request: CheckInRequest = {
        ...lastScannedCode,
        securityNote: securityNote.trim() || undefined,
      }

      const result = await checkInService.checkOut(request)
      setValidationResult(result)

      // Clear form on success
      if (result.isValid) {
        setManualCode('')
        setSecurityNote('')
        setActualCompanions(undefined)
        setActualVehicles(undefined)
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to check out visitor')
    } finally {
      setActionLoading(false)
    }
  }

  const handleCloseResult = () => {
    setShowResultDialog(false)
    setValidationResult(null)
    setLastScannedCode(null)
    setSecurityNote('')
  }

  // Cleanup scanner on unmount
  useEffect(() => {
    return () => {
      if (html5QrCodeRef.current) {
        html5QrCodeRef.current.stop().catch(console.error)
      }
    }
  }, [])

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f7fa' }}>
      {/* Minimal Header - No navigation menus */}
      <Box
        sx={{
          bgcolor: '#667eea',
          color: 'white',
          py: 1.5,
          px: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Business sx={{ fontSize: 28 }} />
          <Typography variant="h6" fontWeight="bold">
            ViPass
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          startIcon={<ArrowBack />}
          onClick={() => navigate('/')}
          sx={{
            color: 'white',
            borderColor: 'rgba(255,255,255,0.5)',
            '&:hover': {
              borderColor: 'white',
              bgcolor: 'rgba(255,255,255,0.1)',
            },
          }}
        >
          Back to Dashboard
        </Button>
      </Box>

      <Container maxWidth="md" sx={{ py: 4 }}>
        {/* Header */}
        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 3,
            background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
            color: 'white',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <IconButton
              onClick={() => navigate('/security')}
              sx={{ color: 'white' }}
            >
              <ArrowBack />
            </IconButton>
            <QrCodeScanner sx={{ fontSize: 40 }} />
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h4" fontWeight="bold">
                Visitor Check-In
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Scan QR code or enter SMS code to check in visitors
              </Typography>
            </Box>
          </Box>
        </Paper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            <Typography variant="body2" fontWeight="bold" gutterBottom>
              {error}
            </Typography>
            {error.includes('permission') && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="caption" display="block" gutterBottom>
                  <strong>Troubleshooting Steps:</strong>
                </Typography>
                <Typography variant="caption" component="div">
                  1. <strong>Chrome:</strong> Click the lock/info icon in the
                  address bar → Site settings → Camera → Allow
                  <br />
                  2. <strong>Windows 11:</strong> Settings → Privacy & Security
                  → Camera → Let apps access your camera (On)
                  <br />
                  3. Make sure you're accessing via HTTPS (https://...) or
                  localhost
                  <br />
                  4. Try refreshing the page after granting permissions
                  <br />
                  5. Or use the <strong>Manual Code Entry</strong> section below
                </Typography>
              </Box>
            )}
          </Alert>
        )}

        {/* QR Scanner Section */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography
            variant="h6"
            gutterBottom
            sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
          >
            <QrCodeScanner /> QR Code Scanner
          </Typography>
          <Divider sx={{ my: 2 }} />

          {!scanning ? (
            <Box sx={{ textAlign: 'center', py: 3 }}>
              <Alert severity="info" sx={{ mb: 3, textAlign: 'left' }}>
                <Typography variant="body2" gutterBottom>
                  <strong>Camera Requirements:</strong>
                </Typography>
                <Typography variant="caption" component="div">
                  • Camera permissions must be granted in your browser
                  <br />
                  • HTTPS connection is required (or use localhost for testing)
                  <br />
                  • Make sure no other app is using the camera
                  <br />• If camera fails, use the{' '}
                  <strong>Manual Code Entry</strong> below
                </Typography>
              </Alert>
              <Button
                variant="contained"
                size="large"
                startIcon={<QrCodeScanner />}
                onClick={startScanning}
                disabled={loading}
                sx={{
                  py: 2,
                  px: 4,
                  fontSize: '1.1rem',
                  background:
                    'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                }}
              >
                Start Camera Scanner
              </Button>
              <Typography
                variant="caption"
                display="block"
                sx={{ mt: 2, color: 'text.secondary' }}
              >
                Position the QR code within the camera view
              </Typography>
            </Box>
          ) : (
            <Box>
              <Box
                id="qr-reader"
                sx={{
                  width: '100%',
                  maxWidth: 500,
                  mx: 'auto',
                  borderRadius: 2,
                  overflow: 'hidden',
                  '& video': {
                    borderRadius: 2,
                  },
                }}
              />
              <Box sx={{ textAlign: 'center', mt: 2 }}>
                <Button
                  variant="outlined"
                  color="error"
                  onClick={stopScanning}
                  startIcon={<Close />}
                >
                  Stop Scanner
                </Button>
              </Box>
            </Box>
          )}
        </Paper>

        {/* Manual Code Entry */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Manual Code Entry
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Enter the 6-digit SMS code if visitor doesn't have a smartphone
          </Typography>
          <Divider sx={{ my: 2 }} />

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 8 }}>
              <TextField
                fullWidth
                label="SMS Code"
                placeholder="Enter 6-digit code"
                value={manualCode}
                onChange={(e) =>
                  setManualCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                disabled={loading || scanning}
                inputProps={{
                  maxLength: 6,
                  style: {
                    fontSize: '1.5rem',
                    letterSpacing: '0.5rem',
                    textAlign: 'center',
                  },
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleManualCheckIn}
                disabled={loading || scanning || manualCode.length !== 6}
                sx={{ height: '56px' }}
              >
                Check In
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Optional Details */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Additional Details (Optional)
          </Typography>
          <Divider sx={{ my: 2 }} />

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Actual Companions"
                placeholder="Number of companions"
                value={actualCompanions ?? ''}
                onChange={(e) =>
                  setActualCompanions(
                    e.target.value ? parseInt(e.target.value) : undefined
                  )
                }
                disabled={loading || scanning}
                InputProps={{
                  startAdornment: (
                    <GroupOutlined sx={{ mr: 1, color: 'action.active' }} />
                  ),
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Actual Vehicles"
                placeholder="Number of vehicles"
                value={actualVehicles ?? ''}
                onChange={(e) =>
                  setActualVehicles(
                    e.target.value ? parseInt(e.target.value) : undefined
                  )
                }
                disabled={loading || scanning}
                InputProps={{
                  startAdornment: (
                    <DirectionsCarOutlined
                      sx={{ mr: 1, color: 'action.active' }}
                    />
                  ),
                }}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Security Notes"
                placeholder="Enter any observations or notes..."
                value={securityNote}
                onChange={(e) => setSecurityNote(e.target.value)}
                disabled={loading || scanning}
              />
            </Grid>
          </Grid>
        </Paper>

        {/* Loading Indicator */}
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
            <CircularProgress />
          </Box>
        )}

        {/* Result Dialog */}
        <Dialog
          open={showResultDialog}
          onClose={handleCloseResult}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ pb: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {validationResult?.isValid ? (
                <CheckCircle color="success" sx={{ fontSize: 32 }} />
              ) : (
                <Error color="error" sx={{ fontSize: 32 }} />
              )}
              <Typography variant="h6">
                {!validationResult?.isValid
                  ? 'Invalid Code'
                  : validationResult?.status === 'ACTIVE'
                    ? 'Ready for Check-In'
                    : validationResult?.status === 'CURRENT'
                      ? 'Visitor On Premises'
                      : validationResult?.status === 'USED'
                        ? 'Check-Out Complete'
                        : 'Appointment Details'}
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent dividers>
            {validationResult && (
              <Box>
                <Alert
                  severity={
                    !validationResult.isValid
                      ? 'error'
                      : validationResult.status === 'USED'
                        ? 'info'
                        : validationResult.status === 'CURRENT'
                          ? 'warning'
                          : 'success'
                  }
                  sx={{ mb: 3 }}
                >
                  {validationResult.validationMessage}
                </Alert>

                {/* Always show visitor info if we have a valid result (even if not valid for check-in) */}
                {validationResult.visitorName && (
                  <Box>
                    {/* Visitor Info */}
                    <Card variant="outlined" sx={{ mb: 2 }}>
                      <CardContent>
                        <Typography
                          variant="subtitle2"
                          color="primary"
                          gutterBottom
                          sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                        >
                          <Person fontSize="small" /> Visitor Information
                        </Typography>
                        <Divider sx={{ my: 1 }} />
                        <Grid container spacing={1}>
                          <Grid size={{ xs: 6 }}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Name
                            </Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {validationResult.visitorName}
                            </Typography>
                          </Grid>
                          <Grid size={{ xs: 6 }}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Phone
                            </Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {validationResult.visitorPhone}
                            </Typography>
                          </Grid>
                          <Grid size={{ xs: 12 }}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              ID Verification
                            </Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {validationResult.identityVerificationType ||
                                'Not specified'}
                            </Typography>
                          </Grid>
                        </Grid>
                      </CardContent>
                    </Card>

                    {/* Host Info */}
                    <Card variant="outlined" sx={{ mb: 2 }}>
                      <CardContent>
                        <Typography
                          variant="subtitle2"
                          color="primary"
                          gutterBottom
                          sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                        >
                          <Business fontSize="small" /> Invited By
                        </Typography>
                        <Divider sx={{ my: 1 }} />
                        <Grid container spacing={1}>
                          <Grid size={{ xs: 6 }}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Name
                            </Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {validationResult.hostName}
                            </Typography>
                          </Grid>
                          <Grid size={{ xs: 6 }}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Position
                            </Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {validationResult.hostPosition || 'N/A'}
                            </Typography>
                          </Grid>
                          <Grid size={{ xs: 6 }}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Department
                            </Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {validationResult.hostDepartment || 'N/A'}
                            </Typography>
                          </Grid>
                          <Grid size={{ xs: 6 }}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Phone
                            </Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {validationResult.hostPhone}
                            </Typography>
                          </Grid>
                        </Grid>
                      </CardContent>
                    </Card>

                    {/* Appointment Details */}
                    <Card variant="outlined">
                      <CardContent>
                        <Typography
                          variant="subtitle2"
                          color="primary"
                          gutterBottom
                          sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                        >
                          <CalendarToday fontSize="small" /> Appointment Details
                        </Typography>
                        <Divider sx={{ my: 1 }} />
                        <Grid container spacing={1}>
                          <Grid size={{ xs: 6 }}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Date & Time
                            </Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {format(
                                parseISO(validationResult.appointmentStart),
                                'MMM dd, yyyy'
                              )}
                            </Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {format(
                                parseISO(validationResult.appointmentStart),
                                'h:mm a'
                              )}{' '}
                              -{' '}
                              {format(
                                parseISO(validationResult.appointmentEnd),
                                'h:mm a'
                              )}
                            </Typography>
                          </Grid>
                          <Grid size={{ xs: 6 }}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Status
                            </Typography>
                            <Box>
                              <Chip
                                label={
                                  validationResult.status === 'ACTIVE'
                                    ? 'Ready for Check-In'
                                    : validationResult.status === 'CURRENT'
                                      ? 'Checked In'
                                      : validationResult.status === 'USED'
                                        ? 'Checked Out'
                                        : validationResult.status === 'CANCELED'
                                          ? 'Canceled'
                                          : validationResult.status ===
                                              'EXPIRED'
                                            ? 'Expired'
                                            : validationResult.status
                                }
                                color={
                                  validationResult.status === 'ACTIVE'
                                    ? 'success'
                                    : validationResult.status === 'CURRENT'
                                      ? 'warning'
                                      : validationResult.status === 'USED'
                                        ? 'info'
                                        : validationResult.status === 'CANCELED'
                                          ? 'error'
                                          : validationResult.status ===
                                              'EXPIRED'
                                            ? 'error'
                                            : 'default'
                                }
                                size="small"
                                sx={{ mt: 0.5 }}
                              />
                            </Box>
                          </Grid>
                          <Grid size={{ xs: 12 }}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Purpose
                            </Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {validationResult.purpose}
                            </Typography>
                          </Grid>
                          {(validationResult.permittedCompanions > 0 ||
                            validationResult.permittedVehicles > 0) && (
                            <Grid size={{ xs: 12 }}>
                              <Divider sx={{ my: 1 }} />
                              <Box sx={{ display: 'flex', gap: 2 }}>
                                {validationResult.permittedCompanions > 0 && (
                                  <Chip
                                    icon={<GroupOutlined />}
                                    label={`${validationResult.permittedCompanions} Companions`}
                                    size="small"
                                    variant="outlined"
                                  />
                                )}
                                {validationResult.permittedVehicles > 0 && (
                                  <Chip
                                    icon={<DirectionsCarOutlined />}
                                    label={`${validationResult.permittedVehicles} Vehicles`}
                                    size="small"
                                    variant="outlined"
                                  />
                                )}
                              </Box>
                            </Grid>
                          )}
                        </Grid>
                      </CardContent>
                    </Card>

                    {validationResult.securityNote && (
                      <Alert severity="warning" icon={false} sx={{ mt: 2 }}>
                        <Typography variant="caption" fontWeight="bold">
                          Security Notes:
                        </Typography>
                        <Typography variant="body2">
                          {validationResult.securityNote}
                        </Typography>
                      </Alert>
                    )}

                    {/* Security Note Input for Check-In/Check-Out */}
                    {validationResult.isValid &&
                      (validationResult.status === 'ACTIVE' ||
                        validationResult.status === 'CURRENT') && (
                        <TextField
                          fullWidth
                          label="Security Note (Optional)"
                          placeholder="Add any observations or notes..."
                          value={securityNote}
                          onChange={(e) => setSecurityNote(e.target.value)}
                          multiline
                          rows={2}
                          sx={{ mt: 2 }}
                        />
                      )}
                  </Box>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
            <Button
              onClick={handleCloseResult}
              variant="outlined"
              color="inherit"
            >
              Cancel
            </Button>

            {/* Show Check-In button for ACTIVE appointments */}
            {validationResult?.isValid &&
              validationResult?.status === 'ACTIVE' && (
                <Button
                  onClick={handleCheckIn}
                  variant="contained"
                  color="success"
                  startIcon={
                    actionLoading ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      <Login />
                    )
                  }
                  disabled={actionLoading}
                  size="large"
                >
                  {actionLoading ? 'Checking In...' : 'Check In Visitor'}
                </Button>
              )}

            {/* Show Check-Out button for CURRENT appointments (visitor on premises) */}
            {validationResult?.isValid &&
              validationResult?.status === 'CURRENT' && (
                <Button
                  onClick={handleCheckOut}
                  variant="contained"
                  color="warning"
                  startIcon={
                    actionLoading ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      <Logout />
                    )
                  }
                  disabled={actionLoading}
                  size="large"
                >
                  {actionLoading ? 'Checking Out...' : 'Check Out Visitor'}
                </Button>
              )}

            {/* Show Done button after successful check-out */}
            {validationResult?.status === 'USED' && (
              <Button
                onClick={handleCloseResult}
                variant="contained"
                color="primary"
              >
                Done
              </Button>
            )}
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  )
}
