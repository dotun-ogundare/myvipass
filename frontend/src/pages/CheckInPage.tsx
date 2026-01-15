import { useState, useEffect } from 'react'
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
} from '@mui/icons-material'
import { format, parseISO } from 'date-fns'
import { Layout } from '../components/Layout'
import {
  checkInService,
  type CheckInRequest,
  type CheckInResponse,
} from '../services/checkInService'

export default function CheckInPage() {
  const navigate = useNavigate()
  const [scanning, setScanning] = useState(false)
  const [manualCode, setManualCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checkInResult, setCheckInResult] = useState<CheckInResponse | null>(
    null
  )
  const [showResultDialog, setShowResultDialog] = useState(false)
  const [securityNote, setSecurityNote] = useState('')
  const [actualCompanions, setActualCompanions] = useState<number | undefined>()
  const [actualVehicles, setActualVehicles] = useState<number | undefined>()

  let html5QrCode: Html5Qrcode | null = null

  const startScanning = async () => {
    setError(null)
    setScanning(true)

    try {
      html5QrCode = new Html5Qrcode('qr-reader')

      const config = { fps: 10, qrbox: { width: 250, height: 250 } }

      await html5QrCode.start(
        { facingMode: 'environment' },
        config,
        async (decodedText) => {
          // QR code successfully scanned
          console.log('QR Code scanned:', decodedText)
          await handleQrScan(decodedText)
        },
        () => {
          // Scanning error - ignore, camera is just processing
        }
      )
    } catch (err: any) {
      console.error('Error starting scanner:', err)

      // Provide detailed error message based on error type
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

      setError(errorMessage)
      setScanning(false)
    }
  }

  const stopScanning = async () => {
    if (html5QrCode) {
      try {
        await html5QrCode.stop()
        html5QrCode.clear()
      } catch (err) {
        console.error('Error stopping scanner:', err)
      }
    }
    setScanning(false)
  }

  const handleQrScan = async (qrPayload: string) => {
    await stopScanning()
    await processCheckIn({ qrPayload })
  }

  const handleManualCheckIn = async () => {
    if (!manualCode.trim()) {
      setError('Please enter a code')
      return
    }
    await processCheckIn({ smsCode: manualCode.trim() })
  }

  const processCheckIn = async (codeData: {
    qrPayload?: string
    smsCode?: string
  }) => {
    setLoading(true)
    setError(null)

    try {
      const request: CheckInRequest = {
        ...codeData,
        securityNote: securityNote.trim() || undefined,
        actualCompanions: actualCompanions,
        actualVehicles: actualVehicles,
      }

      const result = await checkInService.checkIn(request)
      setCheckInResult(result)
      setShowResultDialog(true)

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
      setLoading(false)
    }
  }

  const handleCloseResult = () => {
    setShowResultDialog(false)
    setCheckInResult(null)
  }

  // Cleanup scanner on unmount
  useEffect(() => {
    return () => {
      if (html5QrCode) {
        html5QrCode.stop().catch(console.error)
      }
    }
  }, [])

  return (
    <Layout>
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
              {checkInResult?.isValid ? (
                <CheckCircle color="success" sx={{ fontSize: 32 }} />
              ) : (
                <Error color="error" sx={{ fontSize: 32 }} />
              )}
              <Typography variant="h6">
                {checkInResult?.isValid
                  ? 'Check-In Successful'
                  : 'Check-In Failed'}
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent dividers>
            {checkInResult && (
              <Box>
                <Alert
                  severity={checkInResult.isValid ? 'success' : 'error'}
                  sx={{ mb: 3 }}
                >
                  {checkInResult.validationMessage}
                </Alert>

                {checkInResult.isValid && (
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
                              {checkInResult.visitorName}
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
                              {checkInResult.visitorPhone}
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
                              {checkInResult.identityVerificationType ||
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
                              {checkInResult.hostName}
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
                              {checkInResult.hostPosition || 'N/A'}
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
                              {checkInResult.hostDepartment || 'N/A'}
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
                              {checkInResult.hostPhone}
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
                                parseISO(checkInResult.appointmentStart),
                                'MMM dd, yyyy'
                              )}
                            </Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {format(
                                parseISO(checkInResult.appointmentStart),
                                'h:mm a'
                              )}{' '}
                              -{' '}
                              {format(
                                parseISO(checkInResult.appointmentEnd),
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
                                label={checkInResult.status}
                                color="success"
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
                              {checkInResult.purpose}
                            </Typography>
                          </Grid>
                          {(checkInResult.permittedCompanions > 0 ||
                            checkInResult.permittedVehicles > 0) && (
                            <Grid size={{ xs: 12 }}>
                              <Divider sx={{ my: 1 }} />
                              <Box sx={{ display: 'flex', gap: 2 }}>
                                {checkInResult.permittedCompanions > 0 && (
                                  <Chip
                                    icon={<GroupOutlined />}
                                    label={`${checkInResult.permittedCompanions} Companions`}
                                    size="small"
                                    variant="outlined"
                                  />
                                )}
                                {checkInResult.permittedVehicles > 0 && (
                                  <Chip
                                    icon={<DirectionsCarOutlined />}
                                    label={`${checkInResult.permittedVehicles} Vehicles`}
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

                    {checkInResult.securityNote && (
                      <Alert severity="warning" icon={false} sx={{ mt: 2 }}>
                        <Typography variant="caption" fontWeight="bold">
                          Security Notes:
                        </Typography>
                        <Typography variant="body2">
                          {checkInResult.securityNote}
                        </Typography>
                      </Alert>
                    )}
                  </Box>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseResult} variant="contained">
              Close
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Layout>
  )
}
