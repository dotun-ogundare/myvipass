import { useState, useEffect } from 'react'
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
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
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
import { domainService } from '../services/domainService'
import type { DomainOnboardingRequest } from '../types'

const COUNTRIES = [
  'Afghanistan',
  'Albania',
  'Algeria',
  'Andorra',
  'Angola',
  'Antigua and Barbuda',
  'Argentina',
  'Armenia',
  'Australia',
  'Austria',
  'Azerbaijan',
  'Bahamas',
  'Bahrain',
  'Bangladesh',
  'Barbados',
  'Belarus',
  'Belgium',
  'Belize',
  'Benin',
  'Bhutan',
  'Bolivia',
  'Bosnia and Herzegovina',
  'Botswana',
  'Brazil',
  'Brunei',
  'Bulgaria',
  'Burkina Faso',
  'Burundi',
  'Cabo Verde',
  'Cambodia',
  'Cameroon',
  'Canada',
  'Central African Republic',
  'Chad',
  'Chile',
  'China',
  'Colombia',
  'Comoros',
  'Congo',
  'Costa Rica',
  'Croatia',
  'Cuba',
  'Cyprus',
  'Czech Republic',
  'Denmark',
  'Djibouti',
  'Dominica',
  'Dominican Republic',
  'Ecuador',
  'Egypt',
  'El Salvador',
  'Equatorial Guinea',
  'Eritrea',
  'Estonia',
  'Eswatini',
  'Ethiopia',
  'Fiji',
  'Finland',
  'France',
  'Gabon',
  'Gambia',
  'Georgia',
  'Germany',
  'Ghana',
  'Greece',
  'Grenada',
  'Guatemala',
  'Guinea',
  'Guinea-Bissau',
  'Guyana',
  'Haiti',
  'Honduras',
  'Hungary',
  'Iceland',
  'India',
  'Indonesia',
  'Iran',
  'Iraq',
  'Ireland',
  'Israel',
  'Italy',
  'Jamaica',
  'Japan',
  'Jordan',
  'Kazakhstan',
  'Kenya',
  'Kiribati',
  'Kosovo',
  'Kuwait',
  'Kyrgyzstan',
  'Laos',
  'Latvia',
  'Lebanon',
  'Lesotho',
  'Liberia',
  'Libya',
  'Liechtenstein',
  'Lithuania',
  'Luxembourg',
  'Madagascar',
  'Malawi',
  'Malaysia',
  'Maldives',
  'Mali',
  'Malta',
  'Marshall Islands',
  'Mauritania',
  'Mauritius',
  'Mexico',
  'Micronesia',
  'Moldova',
  'Monaco',
  'Mongolia',
  'Montenegro',
  'Morocco',
  'Mozambique',
  'Myanmar',
  'Namibia',
  'Nauru',
  'Nepal',
  'Netherlands',
  'New Zealand',
  'Nicaragua',
  'Niger',
  'Nigeria',
  'North Korea',
  'North Macedonia',
  'Norway',
  'Oman',
  'Pakistan',
  'Palau',
  'Palestine',
  'Panama',
  'Papua New Guinea',
  'Paraguay',
  'Peru',
  'Philippines',
  'Poland',
  'Portugal',
  'Qatar',
  'Romania',
  'Russia',
  'Rwanda',
  'Saint Kitts and Nevis',
  'Saint Lucia',
  'Saint Vincent and the Grenadines',
  'Samoa',
  'San Marino',
  'Sao Tome and Principe',
  'Saudi Arabia',
  'Senegal',
  'Serbia',
  'Seychelles',
  'Sierra Leone',
  'Singapore',
  'Slovakia',
  'Slovenia',
  'Solomon Islands',
  'Somalia',
  'South Africa',
  'South Korea',
  'South Sudan',
  'Spain',
  'Sri Lanka',
  'Sudan',
  'Suriname',
  'Sweden',
  'Switzerland',
  'Syria',
  'Taiwan',
  'Tajikistan',
  'Tanzania',
  'Thailand',
  'Timor-Leste',
  'Togo',
  'Tonga',
  'Trinidad and Tobago',
  'Tunisia',
  'Turkey',
  'Turkmenistan',
  'Tuvalu',
  'Uganda',
  'Ukraine',
  'United Arab Emirates',
  'United Kingdom',
  'United States',
  'Uruguay',
  'Uzbekistan',
  'Vanuatu',
  'Vatican City',
  'Venezuela',
  'Vietnam',
  'Yemen',
  'Zambia',
  'Zimbabwe',
]

interface OnboardDomainDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  initialType?: string
}

export default function OnboardDomainDialog({
  open,
  onClose,
  onSuccess,
  initialType = '',
}: OnboardDomainDialogProps) {
  const [formData, setFormData] = useState<DomainOnboardingRequest>({
    domainName: '',
    adminEmail: '',
    address: '',
    city: '',
    state: '',
    country: 'Nigeria',
    info: '',
    type: initialType,
    contactPhone: '',
    sector: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [logoFile, setLogoFile] = useState<File | null>(null)

  // Get dynamic labels based on domain type
  const getDomainTypeLabel = () => {
    switch (formData.type) {
      case 'ESTATE':
        return 'Estate'
      case 'ORGANIZATION':
        return 'Organization'
      case 'EVENT':
        return 'Event'
      default:
        return 'Domain'
    }
  }

  const typeLabel = getDomainTypeLabel()

  // Update formData when initialType changes (when dialog opens with a pre-selected type)
  useEffect(() => {
    if (open && initialType) {
      setFormData((prev) => ({ ...prev, type: initialType }))
    }
  }, [open, initialType])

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
    }
  }

  const handleSubmit = async () => {
    // Validation
    if (!formData.type) {
      setError('Please select a domain type')
      return
    }
    if (!formData.domainName.trim()) {
      setError(`${getDomainTypeLabel()} name is required`)
      return
    }
    if (!formData.adminEmail.trim()) {
      setError('Chief Admin email is required')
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
      const label =
        formData.type === 'ESTATE'
          ? 'Estate'
          : formData.type === 'ORGANIZATION'
            ? 'Organization'
            : 'Event'
      setSuccess(
        `${label} "${response.data.domainName}" onboarded successfully!`,
      )

      // Reset form after 2 seconds and close
      setTimeout(() => {
        setFormData({
          domainName: '',
          adminEmail: '',
          address: '',
          city: '',
          state: '',
          country: 'Nigeria',
          info: '',
          type: '',
          contactPhone: '',
          sector: '',
        })
        setLogoFile(null)
        setSuccess('')
        onSuccess()
        onClose()
      }, 2000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to onboard domain')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      setFormData({
        domainName: '',
        adminEmail: '',
        address: '',
        city: '',
        state: '',
        country: 'Nigeria',
        info: '',
        type: '',
        contactPhone: '',
        sector: '',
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
          <Typography variant="h6">
            {formData.type
              ? `Onboard New ${getDomainTypeLabel()}`
              : 'Onboard New Client'}
          </Typography>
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

        <Stack spacing={2.5}>
          {/* Domain Type Selection - Only show if no initialType provided */}
          {!initialType && (
            <FormControl fullWidth required disabled={loading}>
              <InputLabel>Domain Type</InputLabel>
              <Select
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
                label="Domain Type"
                startAdornment={
                  <InputAdornment position="start">
                    <CategoryOutlined color="action" />
                  </InputAdornment>
                }
              >
                <MenuItem value="">
                  <em>Select domain type</em>
                </MenuItem>
                <MenuItem value="ESTATE">Estate</MenuItem>
                <MenuItem value="ORGANIZATION">Organization</MenuItem>
                <MenuItem value="EVENT">Event</MenuItem>
              </Select>
            </FormControl>
          )}

          {/* Only show remaining fields after domain type is selected */}
          {formData.type && (
            <>
              <TextField
                required
                fullWidth
                label={`${typeLabel} Name`}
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
                helperText={`Enter the full name of the ${typeLabel.toLowerCase()}`}
              />

              <Stack direction="row" spacing={2}>
                <TextField
                  required
                  fullWidth
                  label="Chief Admin Email"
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
                  helperText="Chief Admin will receive login credentials"
                />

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
              </Stack>

              <TextField
                fullWidth
                label={`${typeLabel} Address`}
                value={formData.address}
                onChange={handleChange('address')}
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
                helperText={`Physical location of the ${typeLabel.toLowerCase()}`}
              />

              <Stack direction="row" spacing={2}>
                <TextField
                  fullWidth
                  label="City"
                  value={formData.city}
                  onChange={handleChange('city')}
                  disabled={loading}
                  helperText="City or town"
                />

                <TextField
                  fullWidth
                  label="State/Province"
                  value={formData.state}
                  onChange={handleChange('state')}
                  disabled={loading}
                  helperText="State, province, or region"
                />

                <FormControl fullWidth disabled={loading}>
                  <InputLabel>Country</InputLabel>
                  <Select
                    value={formData.country}
                    onChange={(e) =>
                      setFormData({ ...formData, country: e.target.value })
                    }
                    label="Country"
                  >
                    <MenuItem value="">
                      <em>Select a country</em>
                    </MenuItem>
                    {COUNTRIES.map((country) => (
                      <MenuItem key={country} value={country}>
                        {country}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>

              <Box sx={{ width: '100%' }}>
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
                  Logo or brand identity of the {typeLabel.toLowerCase()}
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
              </Box>

              <TextField
                fullWidth
                label={`${typeLabel} Info`}
                value={formData.info}
                onChange={handleChange('info')}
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
                helperText={`Additional details about the ${typeLabel.toLowerCase()}`}
              />
            </>
          )}
        </Stack>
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
          {loading ? 'Onboarding...' : 'Onboard Domain'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
