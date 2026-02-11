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
  Snackbar,
  Menu,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import {
  Add,
  AddBusiness,
  Visibility,
  Edit,
  ToggleOn,
  ToggleOff,
  Refresh,
  Event,
  People,
  Business,
  CheckCircle,
  ArrowUpward,
  ArrowDownward,
  PersonOutlined,
  GroupOutlined,
  BadgeOutlined,
  ScheduleOutlined,
  ArrowDropDown,
  HomeWork,
  EventNote,
} from '@mui/icons-material'
import { useDomains } from '../hooks/useDomains'
import { ModernLayout } from '../components/ModernLayout'
import { DomainStatus, type Domain } from '../types'
import { PageLoader } from '../components/Loaders'
import OnboardDomainDialog from '../components/OnboardDomainDialog'
import { domainService } from '../services/domainService'
// import { useAuth } from '../contexts/AuthContext'

export function DomainsPage() {
  // const { activeDomain, isSuperAdmin } = useAuth()
  const [onboardDialogOpen, setOnboardDialogOpen] = useState(false)
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedDomainType, setSelectedDomainType] = useState<string>('')

  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedDomain, setSelectedDomain] = useState<Domain | null>(null)
  const [editFormData, setEditFormData] = useState({
    domainName: '',
    address: '',
    info: '',
    type: '',
    contactPhone: '',
    chiefAdminEmail: '',
  })
  const [logoPreview, setLogoPreview] = useState<string>('')
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [editLoading, setEditLoading] = useState(false)

  // Status toggle dialog state
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)
  const [statusDomain, setStatusDomain] = useState<Domain | null>(null)
  const [statusLoading, setStatusLoading] = useState(false)

  // View details dialog state
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [viewDomain, setViewDomain] = useState<Domain | null>(null)

  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [snackbarOpen, setSnackbarOpen] = useState(false)

  // Sorting state
  const [sortBy, setSortBy] = useState<keyof Domain>('name')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

  // Temporarily use regular domains endpoint to test
  const { data, isLoading, refetch, error: queryError } = useDomains(0, 1000)

  // Filter out Global System Access domain (super admin's own domain)
  const allDomains = data?.data?.content || []
  const filteredDomains = allDomains.filter(
    (domain) => domain.name !== 'Global System Access',
  )

  // Sort domains
  const domains = [...filteredDomains].sort((a, b) => {
    const aValue = a[sortBy]
    const bValue = b[sortBy]

    if (aValue === null || aValue === undefined) return 1
    if (bValue === null || bValue === undefined) return -1

    let comparison = 0
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      comparison = aValue.localeCompare(bValue)
    } else if (aValue < bValue) {
      comparison = -1
    } else if (aValue > bValue) {
      comparison = 1
    }

    return sortOrder === 'asc' ? comparison : -comparison
  })

  const getStatusColor = (
    status: DomainStatus,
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
      contactPhone: domain.phone || '',
      chiefAdminEmail: domain.chiefAdminEmail || '',
    })
    // Set logo preview with full URL if logo exists
    if (domain.logoUrl) {
      const apiBaseUrl =
        import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'
      setLogoPreview(`${apiBaseUrl}/uploads${domain.logoUrl}`)
    } else {
      setLogoPreview('')
    }
    setEditDialogOpen(true)
  }

  const handleEditClose = () => {
    setEditDialogOpen(false)
    setSelectedDomain(null)
    setLogoPreview('')
    setLogoFile(null)
  }

  const handleEditSubmit = async () => {
    if (!selectedDomain) return

    setEditLoading(true)
    setError('')
    try {
      if (logoFile) {
        // Use FormData endpoint if logo is being updated
        const request: any = {
          domainName: editFormData.domainName,
          address: editFormData.address,
          contactPhone: editFormData.contactPhone,
          info: editFormData.info,
          type: editFormData.type,
        }
        await domainService.updateDomainWithFormData(
          selectedDomain.id,
          request,
          logoFile,
        )
      } else {
        // Use regular JSON endpoint if no logo update
        const request: any = {
          name: editFormData.domainName,
          address: editFormData.address,
          phone: editFormData.contactPhone,
          info: editFormData.info,
          chiefAdminEmail: editFormData.chiefAdminEmail,
        }
        await domainService.updateDomain(selectedDomain.id, request)
      }
      await refetch()
      setSuccessMessage('Domain updated successfully!')
      setSnackbarOpen(true)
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
      setLogoFile(file)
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

  const handleSort = (column: keyof Domain) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(column)
      setSortOrder('asc')
    }
  }

  const renderSortIcon = (column: keyof Domain) => {
    if (sortBy !== column) return null
    return sortOrder === 'asc' ? (
      <ArrowUpward fontSize="small" sx={{ ml: 0.5 }} />
    ) : (
      <ArrowDownward fontSize="small" sx={{ ml: 0.5 }} />
    )
  }

  if (isLoading) {
    return (
      <ModernLayout>
        <PageLoader />
      </ModernLayout>
    )
  }

  return (
    <ModernLayout>
      <Box
        sx={{ bgcolor: 'background.default', minHeight: 'calc(100vh - 64px)' }}
      >
        <Container maxWidth="xl" sx={{ py: 4 }}>
          {/* Header Section */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 4,
            }}
          >
            <Box>
              <Typography
                variant="h4"
                sx={{ fontWeight: 700, mb: 0.5, color: 'text.primary' }}
              >
                Dashboard
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Monitor system activity and manage clients
              </Typography>
            </Box>
            <Button
              variant="contained"
              size="large"
              startIcon={<AddBusiness />}
              endIcon={<ArrowDropDown />}
              onMouseEnter={(e) => setMenuAnchorEl(e.currentTarget)}
              sx={{
                textTransform: 'none',
                px: 3,
                py: 1.5,
                borderRadius: 2,
                boxShadow: 2,
                bgcolor: '#1976d2',
                '&:hover': {
                  bgcolor: '#1565c0',
                },
              }}
            >
              Onboard Client
            </Button>
            <Menu
              anchorEl={menuAnchorEl}
              open={Boolean(menuAnchorEl)}
              onClose={() => setMenuAnchorEl(null)}
              MenuListProps={{
                onMouseLeave: () => setMenuAnchorEl(null),
              }}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'left',
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'left',
              }}
            >
              <MenuItem
                onClick={() => {
                  setSelectedDomainType('ESTATE')
                  setOnboardDialogOpen(true)
                  setMenuAnchorEl(null)
                }}
              >
                <ListItemIcon>
                  <HomeWork fontSize="small" />
                </ListItemIcon>
                <ListItemText>Estate</ListItemText>
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setSelectedDomainType('ORGANIZATION')
                  setOnboardDialogOpen(true)
                  setMenuAnchorEl(null)
                }}
              >
                <ListItemIcon>
                  <Business fontSize="small" />
                </ListItemIcon>
                <ListItemText>Organization</ListItemText>
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setSelectedDomainType('EVENT')
                  setOnboardDialogOpen(true)
                  setMenuAnchorEl(null)
                }}
              >
                <ListItemIcon>
                  <EventNote fontSize="small" />
                </ListItemIcon>
                <ListItemText>Event</ListItemText>
              </MenuItem>
            </Menu>
          </Box>

          {/* Stats Cards */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Card
                sx={{
                  borderRadius: 2,
                  boxShadow: 2,
                  background:
                    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', mr: 2 }}>
                      <Business />
                    </Avatar>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Total Clients
                    </Typography>
                  </Box>
                  <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5 }}>
                    {domains.length}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Total registered clients
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Card sx={{ borderRadius: 2, boxShadow: 2 }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'primary.light', mr: 2 }}>
                      <People />
                    </Avatar>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Active Users
                    </Typography>
                  </Box>
                  <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5 }}>
                    {domains.reduce(
                      (sum, d) => sum + (d.activeMemberCount || 0),
                      0,
                    )}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Across all client domains
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Card sx={{ borderRadius: 2, boxShadow: 2 }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'success.light', mr: 2 }}>
                      <Event />
                    </Avatar>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Active Status
                    </Typography>
                  </Box>
                  <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5 }}>
                    {domains.length > 0
                      ? (
                          (domains.filter(
                            (d) => d.status === DomainStatus.ACTIVE,
                          ).length /
                            domains.length) *
                          100
                        ).toFixed(0)
                      : 0}
                    %
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Domains currently active
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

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
                  No Clients Yet
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 3 }}
                >
                  Get started by onboarding your first client
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  endIcon={<ArrowDropDown />}
                  onMouseEnter={(e) => setMenuAnchorEl(e.currentTarget)}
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
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          cursor: 'pointer',
                          userSelect: 'none',
                          '&:hover': { bgcolor: 'action.hover' },
                        }}
                        onClick={() => handleSort('name')}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          Name
                          {renderSortIcon('name')}
                        </Box>
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          cursor: 'pointer',
                          userSelect: 'none',
                          '&:hover': { bgcolor: 'action.hover' },
                        }}
                        onClick={() => handleSort('type')}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          Type
                          {renderSortIcon('type')}
                        </Box>
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          cursor: 'pointer',
                          userSelect: 'none',
                          '&:hover': { bgcolor: 'action.hover' },
                        }}
                        onClick={() => handleSort('status')}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          Status
                          {renderSortIcon('status')}
                        </Box>
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          cursor: 'pointer',
                          userSelect: 'none',
                          '&:hover': { bgcolor: 'action.hover' },
                        }}
                        onClick={() => handleSort('createdAt')}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          Start Date
                          {renderSortIcon('createdAt')}
                        </Box>
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          cursor: 'pointer',
                          userSelect: 'none',
                          '&:hover': { bgcolor: 'action.hover' },
                        }}
                        onClick={() => handleSort('chiefAdminEmail')}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          Chief Admin
                          {renderSortIcon('chiefAdminEmail')}
                        </Box>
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
                                src={`${
                                  import.meta.env.VITE_API_BASE_URL ||
                                  'http://localhost:8080/api/v1'
                                }/uploads${domain.logoUrl}`}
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
                            {domain.chiefAdminEmail || 'Not assigned'}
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
        onClose={() => {
          setOnboardDialogOpen(false)
          setSelectedDomainType('')
        }}
        onSuccess={handleOnboardSuccess}
        initialType={selectedDomainType}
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
            Edit {selectedDomain?.name}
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

            <FormControl fullWidth disabled>
              <InputLabel>Type</InputLabel>
              <Select
                value={editFormData.type}
                label="Type"
                onChange={(e) =>
                  setEditFormData({ ...editFormData, type: e.target.value })
                }
              >
                <MenuItem value="ESTATE">Residential Estate</MenuItem>
                <MenuItem value="ORGANIZATION">Organization</MenuItem>
                <MenuItem value="EVENT">Event</MenuItem>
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
              label="Chief Administrator Email"
              type="email"
              value={editFormData.chiefAdminEmail}
              onChange={(e) =>
                setEditFormData({
                  ...editFormData,
                  chiefAdminEmail: e.target.value,
                })
              }
              fullWidth
              helperText="Email of the domain chief administrator. If changed, the domain will be reassigned."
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

              {/* Current Logo */}
              {selectedDomain?.logoUrl && !logoFile && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    Current Logo:
                  </Typography>
                  <Box
                    sx={{
                      mt: 1,
                      p: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: 'background.paper',
                    }}
                  >
                    <img
                      src={logoPreview}
                      alt="Current domain logo"
                      style={{
                        maxWidth: '200px',
                        maxHeight: '100px',
                        objectFit: 'contain',
                      }}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.style.display = 'none'
                      }}
                    />
                  </Box>
                </Box>
              )}

              {/* New Logo Preview */}
              {logoFile && logoPreview && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" color="primary">
                    New Logo Preview:
                  </Typography>
                  <Box
                    sx={{
                      mt: 1,
                      p: 2,
                      border: '2px solid',
                      borderColor: 'primary.main',
                      borderRadius: 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: 'background.paper',
                    }}
                  >
                    <img
                      src={logoPreview}
                      alt="New logo preview"
                      style={{
                        maxWidth: '200px',
                        maxHeight: '100px',
                        objectFit: 'contain',
                      }}
                    />
                  </Box>
                </Box>
              )}

              <input
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                style={{ marginBottom: '10px' }}
              />
              {logoFile && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  sx={{ mt: 1 }}
                >
                  Selected: {logoFile.name}
                </Typography>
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
              <Avatar
                src={`${
                  import.meta.env.VITE_API_BASE_URL ||
                  'http://localhost:8080/api/v1'
                }/uploads${viewDomain.logoUrl}`}
                sx={{ width: 50, height: 50 }}
              >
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
                      viewDomain?.status || DomainStatus.ACTIVE,
                    ) as any
                  }
                />
              </Box>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {/* Client and Admin Information - Two Columns */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {/* Column 1: Client Information */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper sx={{ p: 2.5, height: '100%', bgcolor: 'grey.50' }}>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                  Client Information
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 0.5 }}
                    >
                      Address
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {viewDomain?.address || 'Not provided'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 0.5 }}
                    >
                      Created Date
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {viewDomain?.createdAt
                        ? formatDate(viewDomain.createdAt)
                        : '-'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 0.5 }}
                    >
                      Contact Phone
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {viewDomain?.phone || 'Not provided'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 0.5 }}
                    >
                      More Info
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {viewDomain?.info || 'Not provided'}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>

            {/* Column 2: Client Admin Information */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper sx={{ p: 2.5, height: '100%', bgcolor: 'grey.50' }}>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                  Client Admin Information
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 0.5 }}
                    >
                      Name
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {viewDomain?.chiefAdminName || 'Not available'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 0.5 }}
                    >
                      Email
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {viewDomain?.chiefAdminEmail ||
                        viewDomain?.contactEmail ||
                        'Not available'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 0.5 }}
                    >
                      Phone
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {viewDomain?.chiefAdminPhone || 'Not available'}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          </Grid>

          {/* Usage Statistics */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Usage Statistics
            </Typography>
            <Grid container spacing={2}>
              {/* Active Accounts */}
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card
                  sx={{
                    background:
                      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <PersonOutlined sx={{ mr: 1 }} />
                      <Typography variant="body2">Active Accounts</Typography>
                    </Box>
                    <Typography variant="h4" fontWeight={700}>
                      {viewDomain?.activeMemberCount || 0}
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.9 }}>
                      total members
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Admin Accounts */}
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card
                  sx={{
                    bgcolor: 'success.light',
                    color: 'success.contrastText',
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <BadgeOutlined sx={{ mr: 1 }} />
                      <Typography variant="body2">Admin Accounts</Typography>
                    </Box>
                    <Typography variant="h4" fontWeight={700}>
                      -
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.9 }}>
                      administrators
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* User Accounts */}
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card
                  sx={{ bgcolor: 'info.light', color: 'info.contrastText' }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <GroupOutlined sx={{ mr: 1 }} />
                      <Typography variant="body2">User Accounts</Typography>
                    </Box>
                    <Typography variant="h4" fontWeight={700}>
                      -
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.9 }}>
                      regular users
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Security Accounts */}
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card
                  sx={{
                    bgcolor: 'warning.light',
                    color: 'warning.contrastText',
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <BadgeOutlined sx={{ mr: 1 }} />
                      <Typography variant="body2">Security Accounts</Typography>
                    </Box>
                    <Typography variant="h4" fontWeight={700}>
                      -
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.9 }}>
                      security staff
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>

          {/* Additional Metrics (Coming Soon) */}
          <Box>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Additional Metrics (Coming Soon)
            </Typography>
            <Grid container spacing={2}>
              {/* Total Invitations */}
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Card sx={{ opacity: 0.6 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <ScheduleOutlined
                        sx={{ mr: 1, color: 'text.secondary' }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        Total Invitations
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
                      Not yet available
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Active Appointments */}
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Card sx={{ opacity: 0.6 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Event sx={{ mr: 1, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        Active Appointments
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
                      Not yet available
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Total Visitors */}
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
                      -
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Not yet available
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

      {/* Success Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity="success"
          variant="filled"
          icon={<CheckCircle />}
          sx={{ width: '100%' }}
        >
          {successMessage}
        </Alert>
      </Snackbar>
    </ModernLayout>
  )
}
