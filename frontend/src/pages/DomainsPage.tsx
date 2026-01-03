import { useState } from 'react'
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Stack,
  Avatar,
  Tooltip,
  LinearProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  Grid,
} from '@mui/material'
import {
  Add,
  Visibility,
  Edit,
  ToggleOn,
  ToggleOff,
  Refresh,
  Person,
  Event,
  People,
  Business,
} from '@mui/icons-material'
import { useDomains } from '../hooks/useDomains'
import { Layout } from '../components/Layout'
import { DomainStatus, type Domain } from '../types'
import { PageLoader } from '../components/Loaders'
import OnboardDomainDialog from '../components/OnboardDomainDialog'
import { domainService } from '../services/domainService'

export function DomainsPage() {
  const [onboardDialogOpen, setOnboardDialogOpen] = useState(false)

  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedDomain, setSelectedDomain] = useState<Domain | null>(null)
  const [editFormData, setEditFormData] = useState({
    domainName: '',
    address: '',
    info: '',
    type: '',
    contactPhone: '',
  })
  const [logoPreview, setLogoPreview] = useState<string>('')
  const [editLoading, setEditLoading] = useState(false)

  // Status toggle dialog state
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)
  const [statusDomain, setStatusDomain] = useState<Domain | null>(null)
  const [statusLoading, setStatusLoading] = useState(false)

  // View details dialog state
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [viewDomain, setViewDomain] = useState<Domain | null>(null)

  const [error, setError] = useState('')

  // Temporarily use regular domains endpoint to test
  const { data, isLoading, refetch, error: queryError } = useDomains(0, 1000)

  // Filter out Global System Access domain (super admin's own domain)
  const allDomains = data?.data?.content || []
  const domains = allDomains.filter(
    (domain) => domain.name !== 'Global System Access'
  )

  const getStatusColor = (
    status: DomainStatus
  ): 'success' | 'warning' | 'error' | 'default' => {
    switch (status) {
      case DomainStatus.ACTIVE:
        return 'success'
      case DomainStatus.SUSPENDED:
        return 'warning'
      case DomainStatus.ARCHIVED:
        return 'error'
      default:
        return 'default'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const handleEditClick = (domain: Domain) => {
    setSelectedDomain(domain)
    setEditFormData({
      domainName: domain.name,
      address: domain.address || '',
      info: domain.info || '',
      type: domain.type || '',
      contactPhone: domain.contactPhone || '',
    })
    setLogoPreview(domain.logoUrl || '')
    setEditDialogOpen(true)
  }

  const handleEditClose = () => {
    setEditDialogOpen(false)
    setSelectedDomain(null)
    setLogoPreview('')
  }

  const handleEditSubmit = async () => {
    if (!selectedDomain) return

    setEditLoading(true)
    setError('')
    try {
      const request: any = {
        domainName: editFormData.domainName,
        address: editFormData.address,
        contactPhone: editFormData.contactPhone,
      }
      await domainService.updateDomain(selectedDomain.id, request)
      await refetch()
      handleEditClose()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update domain')
    } finally {
      setEditLoading(false)
    }
  }

  const handleStatusToggleClick = (domain: Domain) => {
    // Prevent suspending Global System Access domain
    if (domain.name === 'Global System Access') {
      setError('Cannot suspend the Global System Access domain')
      return
    }
    setStatusDomain(domain)
    setStatusDialogOpen(true)
  }

  const handleStatusToggleConfirm = async () => {
    if (!statusDomain) return

    setStatusLoading(true)
    setError('')
    try {
      if (statusDomain.status === DomainStatus.ACTIVE) {
        await domainService.suspendDomain(statusDomain.id)
      } else {
        await domainService.activateDomain(statusDomain.id)
      }
      await refetch()
      setStatusDialogOpen(false)
      setStatusDomain(null)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update domain status')
    } finally {
      setStatusLoading(false)
    }
  }

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setLogoPreview(URL.createObjectURL(file))
    }
  }

  const handleViewClick = (domain: Domain) => {
    setViewDomain(domain)
    setViewDialogOpen(true)
  }

  const handleOnboardSuccess = () => {
    refetch()
  }

  if (isLoading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    )
  }

  return (
    <Layout>
      <Box
        sx={{ bgcolor: 'background.default', minHeight: 'calc(100vh - 64px)' }}
      >
        <Container maxWidth="xl" sx={{ py: 4 }}>
          {/* Header */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', sm: 'center' }}
            spacing={2}
            sx={{ mb: 4 }}
          >
            <Box>
              <Typography variant="h4" fontWeight={700} gutterBottom>
                Client Domains
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage all your client domains and access control
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setOnboardDialogOpen(true)}
              size="large"
              sx={{
                py: 2,
                px: 4,
                borderRadius: 2,
                textTransform: 'none',
                fontSize: '1.1rem',
                fontWeight: 700,
                boxShadow: 3,
                '&:hover': {
                  boxShadow: 6,
                },
              }}
            >
              + Onboard Client
            </Button>
          </Stack>

          {/* Domains Table */}
          <Paper sx={{ borderRadius: 2, boxShadow: 2, overflow: 'hidden' }}>
            <Box
              sx={{
                p: 2.5,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Client Domains
              </Typography>
              <Tooltip title="Refresh">
                <IconButton onClick={() => refetch()} disabled={isLoading}>
                  <Refresh />
                </IconButton>
              </Tooltip>
            </Box>

            {isLoading && <LinearProgress />}

            {queryError && (
              <Alert severity="error" sx={{ m: 2 }}>
                {queryError instanceof Error
                  ? queryError.message
                  : 'Failed to load domains'}
              </Alert>
            )}

            {error && (
              <Alert severity="error" sx={{ m: 2 }}>
                {error}
              </Alert>
            )}

            {!isLoading && domains.length === 0 && (
              <Box sx={{ p: 6, textAlign: 'center' }}>
                <Business
                  sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }}
                />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No Client Domains Yet
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 3 }}
                >
                  Get started by onboarding your first client domain
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => setOnboardDialogOpen(true)}
                  sx={{
                    textTransform: 'none',
                    py: 1.5,
                    px: 3,
                    fontSize: '1rem',
                    fontWeight: 600,
                  }}
                >
                  + Onboard Client
                </Button>
              </Box>
            )}

            {!isLoading && domains.length > 0 && (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Start Date</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Chief Admin
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {domains.map((domain: Domain) => (
                      <TableRow key={domain.id} hover>
                        <TableCell>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1.5,
                            }}
                          >
                            {domain.logoUrl ? (
                              <Avatar
                                src={domain.logoUrl}
                                sx={{ width: 40, height: 40 }}
                              >
                                {domain.name?.charAt(0) || '?'}
                              </Avatar>
                            ) : (
                              <Avatar
                                sx={{
                                  width: 40,
                                  height: 40,
                                  bgcolor: 'primary.light',
                                }}
                              >
                                {domain.name?.charAt(0) || '?'}
                              </Avatar>
                            )}
                            <Box>
                              <Typography
                                variant="body1"
                                sx={{ fontWeight: 500 }}
                              >
                                {domain.name}
                              </Typography>
                              {domain.address && (
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  {domain.address.substring(0, 50)}
                                  {domain.address.length > 50 ? '...' : ''}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={domain.type}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={domain.status || 'Unknown'}
                            size="small"
                            color={
                              domain.status
                                ? (getStatusColor(domain.status) as any)
                                : 'default'
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {formatDate(domain.createdAt)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {domain.contactEmail || '-'}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          {domain.name !== 'Global System Access' && (
                            <Tooltip
                              title={
                                domain.status === DomainStatus.ACTIVE
                                  ? 'Suspend Domain'
                                  : 'Activate Domain'
                              }
                            >
                              <IconButton
                                size="small"
                                onClick={() => handleStatusToggleClick(domain)}
                                color={
                                  domain.status === DomainStatus.ACTIVE
                                    ? 'success'
                                    : 'warning'
                                }
                              >
                                {domain.status === DomainStatus.ACTIVE ? (
                                  <ToggleOn fontSize="small" />
                                ) : (
                                  <ToggleOff fontSize="small" />
                                )}
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="Edit Domain">
                            <IconButton
                              size="small"
                              onClick={() => handleEditClick(domain)}
                            >
                              <Edit fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="View Details">
                            <IconButton
                              size="small"
                              onClick={() => handleViewClick(domain)}
                            >
                              <Visibility fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Container>
      </Box>

      <OnboardDomainDialog
        open={onboardDialogOpen}
        onClose={() => setOnboardDialogOpen(false)}
        onSuccess={handleOnboardSuccess}
      />

      {/* Edit Domain Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={handleEditClose}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle>
          <Typography variant="h5" fontWeight={600}>
            Edit Domain
          </Typography>
        </DialogTitle>
        <DialogContent dividers>
          <Box
            sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}
          >
            <TextField
              label="Domain Name"
              value={editFormData.domainName}
              onChange={(e) =>
                setEditFormData({ ...editFormData, domainName: e.target.value })
              }
              fullWidth
              required
            />

            <FormControl fullWidth>
              <InputLabel>Type</InputLabel>
              <Select
                value={editFormData.type}
                label="Type"
                onChange={(e) =>
                  setEditFormData({ ...editFormData, type: e.target.value })
                }
              >
                <MenuItem value="ESTATE">Residential Estate</MenuItem>
                <MenuItem value="OFFICE_COMPLEX">Office Complex</MenuItem>
                <MenuItem value="SCHOOL">School</MenuItem>
                <MenuItem value="HOSPITAL">Hospital</MenuItem>
                <MenuItem value="HOTEL">Hotel</MenuItem>
                <MenuItem value="EVENT_CENTER">Event Center</MenuItem>
                <MenuItem value="FACTORY">Factory</MenuItem>
                <MenuItem value="WAREHOUSE">Warehouse</MenuItem>
                <MenuItem value="GOVERNMENT">Government</MenuItem>
                <MenuItem value="OTHER">Other</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label="Address"
              value={editFormData.address}
              onChange={(e) =>
                setEditFormData({ ...editFormData, address: e.target.value })
              }
              fullWidth
              multiline
              rows={2}
            />

            <TextField
              label="Contact Phone"
              value={editFormData.contactPhone}
              onChange={(e) =>
                setEditFormData({
                  ...editFormData,
                  contactPhone: e.target.value,
                })
              }
              fullWidth
            />

            <TextField
              label="Additional Information"
              value={editFormData.info}
              onChange={(e) =>
                setEditFormData({ ...editFormData, info: e.target.value })
              }
              fullWidth
              multiline
              rows={3}
            />

            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Domain Logo
              </Typography>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                style={{ marginBottom: '10px' }}
              />
              {logoPreview && (
                <Box sx={{ mt: 2 }}>
                  <img
                    src={logoPreview}
                    alt="Logo Preview"
                    style={{
                      maxWidth: '200px',
                      maxHeight: '200px',
                      borderRadius: '8px',
                      border: '1px solid #ddd',
                    }}
                  />
                </Box>
              )}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={handleEditClose} disabled={editLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleEditSubmit}
            variant="contained"
            disabled={editLoading || !editFormData.domainName}
          >
            {editLoading ? 'Updating...' : 'Update Domain'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Status Toggle Confirmation Dialog */}
      <Dialog
        open={statusDialogOpen}
        onClose={() => setStatusDialogOpen(false)}
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight={600}>
            {statusDomain?.status === DomainStatus.ACTIVE
              ? 'Suspend Domain'
              : 'Activate Domain'}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to{' '}
            {statusDomain?.status === DomainStatus.ACTIVE
              ? 'suspend'
              : 'activate'}{' '}
            <strong>{statusDomain?.name}</strong>?
          </Typography>
          {statusDomain?.status === DomainStatus.ACTIVE && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Suspending this domain will prevent all users from accessing the
              system.
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button
            onClick={() => setStatusDialogOpen(false)}
            disabled={statusLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleStatusToggleConfirm}
            variant="contained"
            color={
              statusDomain?.status === DomainStatus.ACTIVE ? 'error' : 'success'
            }
            disabled={statusLoading}
          >
            {statusLoading
              ? 'Processing...'
              : statusDomain?.status === DomainStatus.ACTIVE
              ? 'Suspend'
              : 'Activate'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Domain Details Dialog */}
      <Dialog
        open={viewDialogOpen}
        onClose={() => setViewDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {viewDomain?.logoUrl ? (
              <Avatar src={viewDomain.logoUrl} sx={{ width: 50, height: 50 }}>
                {viewDomain?.name?.charAt(0) || '?'}
              </Avatar>
            ) : (
              <Avatar sx={{ width: 50, height: 50, bgcolor: 'primary.light' }}>
                {viewDomain?.name?.charAt(0) || '?'}
              </Avatar>
            )}
            <Box>
              <Typography variant="h5" fontWeight={600}>
                {viewDomain?.name}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                <Chip
                  label={viewDomain?.type}
                  size="small"
                  variant="outlined"
                />
                <Chip
                  label={viewDomain?.status}
                  size="small"
                  color={
                    getStatusColor(
                      viewDomain?.status || DomainStatus.ACTIVE
                    ) as any
                  }
                />
              </Box>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {/* Domain Information */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Domain Information
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  Address
                </Typography>
                <Typography variant="body1">
                  {viewDomain?.address || 'Not provided'}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  Contact Phone
                </Typography>
                <Typography variant="body1">
                  {viewDomain?.contactPhone || 'Not provided'}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  Created Date
                </Typography>
                <Typography variant="body1">
                  {viewDomain?.createdAt
                    ? formatDate(viewDomain.createdAt)
                    : '-'}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  Total Members
                </Typography>
                <Typography variant="body1">
                  {viewDomain?.activeMemberCount || 0}
                </Typography>
              </Grid>
            </Grid>
          </Box>

          {/* Usage Statistics */}
          <Box>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Usage Metrics
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Card sx={{ opacity: 0.6 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Person sx={{ mr: 1, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        Total Members
                      </Typography>
                    </Box>
                    <Typography
                      variant="h4"
                      fontWeight={700}
                      color="text.secondary"
                    >
                      {viewDomain?.activeMemberCount || 0}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Card sx={{ opacity: 0.6 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <People sx={{ mr: 1, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        Total Visitors
                      </Typography>
                    </Box>
                    <Typography
                      variant="h4"
                      fontWeight={700}
                      color="text.secondary"
                    >
                      {viewDomain?.totalVisitors || 0}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Card sx={{ opacity: 0.6 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Event sx={{ mr: 1, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        Active Events
                      </Typography>
                    </Box>
                    <Typography
                      variant="h4"
                      fontWeight={700}
                      color="text.secondary"
                    >
                      -
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Coming soon
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Layout>
  )
}
