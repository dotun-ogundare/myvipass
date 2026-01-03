import { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
  Box,
  IconButton,
  Typography,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material'
import {
  CloudUploadOutlined,
  CloseOutlined,
  BusinessOutlined,
  EmailOutlined,
  PhoneOutlined,
  LocationOnOutlined,
  InfoOutlined,
  CategoryOutlined,
} from '@mui/icons-material'
import domainService, {
  DomainOnboardingRequest,
} from '@/services/organizationService'

interface OnboardOrgDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function OnboardOrgDialog({
  open,
  onClose,
  onSuccess,
}: OnboardOrgDialogProps) {
  const [formData, setFormData] = useState<DomainOnboardingRequest>({
    domainName: '',
    domainAddress: '',
    domainInfo: '',
    type: '',
    subType: '',
    contactPhone: '',
    adminEmail: '',
    logoUrl: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [logoFile, setLogoFile] = useState<File | null>(null)

  const handleChange =
    (field: keyof DomainOnboardingRequest) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData({ ...formData, [field]: e.target.value })
      setError('')
    }

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file')
        return
      }
      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        setError('Logo file size must be less than 2MB')
        return
      }
      setLogoFile(file)
      setError('')

      // For now, we'll just store the filename
      // In production, this would be uploaded to cloud storage
      setFormData({ ...formData, logoUrl: file.name })
    }
  }

  const handleSubmit = async () => {
    // Validation
    if (!formData.domainName.trim()) {
      setError('Client name is required')
      return
    }
    if (!formData.adminEmail.trim()) {
      setError('Client admin email is required')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.adminEmail)) {
      setError('Please enter a valid email address')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await domainService.onboardDomain(formData, logoFile)
      setSuccess(
        `Client "${response.domainName}" onboarded successfully! ` +
          `${response.message}`
      )

      // Reset form after 2 seconds and close
      setTimeout(() => {
        setFormData({
          domainName: '',
          domainAddress: '',
          domainInfo: '',
          type: '',
          subType: '',
          contactPhone: '',
          adminEmail: '',
          logoUrl: '',
        })
        setLogoFile(null)
        setSuccess('')
        onSuccess()
        onClose()
      }, 3000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to onboard client')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      setFormData({
        domainName: '',
        domainAddress: '',
        domainInfo: '',
        type: '',
        subType: '',
        contactPhone: '',
        adminEmail: '',
        logoUrl: '',
      })
      setLogoFile(null)
      setError('')
      setSuccess('')
      onClose()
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
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 1,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <BusinessOutlined color="primary" />
          <Typography variant="h6">Onboard New Client</Typography>
        </Box>
        <IconButton onClick={handleClose} disabled={loading} size="small">
          <CloseOutlined />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <TextField
              required
              fullWidth
              label="Client Name"
              value={formData.domainName}
              onChange={handleChange('domainName')}
              disabled={loading}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <BusinessOutlined color="action" />
                  </InputAdornment>
                ),
              }}
              helperText="Enter the full legal name of the client"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              required
              fullWidth
              label="Admin Email"
              type="email"
              value={formData.adminEmail}
              onChange={handleChange('adminEmail')}
              disabled={loading}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlined color="action" />
                  </InputAdornment>
                ),
              }}
              helperText="Admin will receive login credentials"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Contact Phone"
              value={formData.contactPhone}
              onChange={handleChange('contactPhone')}
              disabled={loading}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneOutlined color="action" />
                  </InputAdornment>
                ),
              }}
              helperText="Primary contact number"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Client Address"
              value={formData.domainAddress}
              onChange={handleChange('domainAddress')}
              disabled={loading}
              multiline
              rows={2}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LocationOnOutlined color="action" />
                  </InputAdornment>
                ),
              }}
              helperText="Physical location of the client"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <FormControl fullWidth disabled={loading}>
              <InputLabel>Type *</InputLabel>
              <Select
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
                label="Type *"
                startAdornment={
                  <InputAdornment position="start">
                    <CategoryOutlined color="action" />
                  </InputAdornment>
                }
              >
                <MenuItem value="Residential Estate">
                  Residential Estate
                </MenuItem>
                <MenuItem value="Enterprise">Enterprise</MenuItem>
                <MenuItem value="Public Institution">
                  Public Institution
                </MenuItem>
                <MenuItem value="Event">Event</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Button
              fullWidth
              variant="outlined"
              component="label"
              startIcon={<CloudUploadOutlined />}
              disabled={loading}
              sx={{
                height: '56px',
                textTransform: 'none',
                borderStyle: 'dashed',
              }}
            >
              {logoFile ? logoFile.name : 'Upload Logo'}
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={handleLogoChange}
              />
            </Button>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mt: 0.5, display: 'block' }}
            >
              Max 2MB, PNG/JPG preferred
            </Typography>
            {logoFile && (
              <Box
                component="img"
                src={URL.createObjectURL(logoFile)}
                alt="Logo Preview"
                sx={{
                  mt: 2,
                  width: 100,
                  height: 100,
                  objectFit: 'contain',
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: 'divider',
                  p: 1,
                }}
              />
            )}
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Client Info"
              value={formData.domainInfo}
              onChange={handleChange('domainInfo')}
              disabled={loading}
              multiline
              rows={3}
              InputProps={{
                startAdornment: (
                  <InputAdornment
                    position="start"
                    sx={{ alignSelf: 'flex-start', mt: 1.5 }}
                  >
                    <InfoOutlined color="action" />
                  </InputAdornment>
                ),
              }}
              placeholder="Brief description, mission statement, or any other relevant information"
              helperText="Additional details about the client"
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button
          onClick={handleClose}
          disabled={loading}
          sx={{ textTransform: 'none' }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={loading}
          startIcon={
            loading ? <CircularProgress size={16} /> : <BusinessOutlined />
          }
          sx={{ textTransform: 'none', minWidth: 140 }}
        >
          {loading ? 'Onboarding...' : 'Onboard Client'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
