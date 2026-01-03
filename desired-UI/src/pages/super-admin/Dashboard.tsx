import { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  Button,
  AppBar,
  Toolbar,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Avatar,
  IconButton,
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
} from '@mui/material'
import {
  LogoutOutlined,
  AddBusinessOutlined,
  BusinessOutlined,
  PeopleOutlined,
  EventOutlined,
  RefreshOutlined,
  VisibilityOutlined,
  EditOutlined,
  ToggleOnOutlined,
  ToggleOffOutlined,
  ArrowUpwardOutlined,
  ArrowDownwardOutlined,
  PersonOutlined,
  GroupOutlined,
  ScheduleOutlined,
  BadgeOutlined,
  TrendingUpOutlined,
} from '@mui/icons-material'
import { useAuthStore } from '@/stores/authStore'
import { useNavigate } from 'react-router-dom'
import OnboardOrgDialog from '@/components/OnboardOrgDialog'
import organizationService, {
  Domain,
} from '@/services/organizationService'
import userService from '@/services/userService'
import { User } from '@/types'

export default function SuperAdminDashboard() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [onboardDialogOpen, setOnboardDialogOpen] = useState(false)
  const [organizations, setOrganizations] = useState<Domain[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [orgCount, setOrgCount] = useState(0)
  const [totalUsers, setTotalUsers] = useState(0)

  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedOrg, setSelectedOrg] = useState<Domain | null>(null)
  const [editFormData, setEditFormData] = useState({
    orgName: '',
    orgAddress: '',
    orgInfo: '',
    sector: '',
    contactPhone: '',
  })
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string>('')
  const [editLoading, setEditLoading] = useState(false)

  // Status toggle dialog state
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)
  const [statusOrg, setStatusOrg] = useState<Domain | null>(null)
  const [statusLoading, setStatusLoading] = useState(false)

  // Sorting state
  type SortField = 'name' | 'sector' | 'status' | 'createdAt'
  const [sortField, setSortField] = useState<SortField>('createdAt')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')

  // View details dialog state
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [viewOrg, setViewOrg] = useState<Domain | null>(null)
  const [orgUsers, setOrgUsers] = useState<User[]>([])
  const [usersLoading, setUsersLoading] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const fetchOrganizations = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await organizationService.getAllOrganizations()
      setOrganizations(data)
      setOrgCount(data.length)

      // Fetch users for all organizations to get accurate count
      let userCount = 0
      for (const org of data) {
        try {
          const users = await userService.getUsersByOrganizationId(org.id)
          userCount += users.filter((u) => u.status === 'ACTIVE').length
        } catch (err) {
          // Skip if can't fetch users for this org
          console.error(`Failed to fetch users for org ${org.id}:`, err)
        }
      }
      setTotalUsers(userCount)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load clients')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrganizations()
  }, [])

  const handleOnboardSuccess = () => {
    fetchOrganizations()
  }

  const handleEditClick = (org: Domain) => {
    setSelectedOrg(org)
    setEditFormData({
      orgName: org.name,
      orgAddress: org.address || '',
      orgInfo: org.info || '',
      sector: org.sector || '',
      contactPhone: org.phone || '',
    })
    setLogoPreview(org.logoUrl || '')
    setEditDialogOpen(true)
  }

  const handleEditClose = () => {
    setEditDialogOpen(false)
    setSelectedOrg(null)
    setLogoFile(null)
    setLogoPreview('')
  }

  const handleEditSubmit = async () => {
    if (!selectedOrg) return

    setEditLoading(true)
    setError('')
    try {
      const request: any = {
        domainName: editFormData.orgName,
        domainAddress: editFormData.orgAddress,
        domainInfo: editFormData.orgInfo,
        type: editFormData.sector,
        contactPhone: editFormData.contactPhone,
        adminEmail: '', // Not needed for updates
      }
      await organizationService.updateOrganization(
        selectedOrg.id,
        request,
        logoFile
      )
      await fetchOrganizations()
      handleEditClose()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update client')
    } finally {
      setEditLoading(false)
    }
  }

  const handleStatusToggleClick = (org: Domain) => {
    setStatusOrg(org)
    setStatusDialogOpen(true)
  }

  const handleStatusToggleConfirm = async () => {
    if (!statusOrg) return

    setStatusLoading(true)
    setError('')
    try {
      const newStatus = statusOrg.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'
      await organizationService.updateOrganizationStatus(
        statusOrg.id,
        newStatus
      )
      await fetchOrganizations()
      setStatusDialogOpen(false)
      setStatusOrg(null)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update client status')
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

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const getSortedOrganizations = () => {
    const sorted = [...organizations].sort((a, b) => {
      let aValue: any
      let bValue: any

      switch (sortField) {
        case 'name':
          aValue = a.name.toLowerCase()
          bValue = b.name.toLowerCase()
          break
        case 'sector':
          aValue = (a.sector || '').toLowerCase()
          bValue = (b.sector || '').toLowerCase()
          break
        case 'status':
          aValue = a.status
          bValue = b.status
          break
        case 'createdAt':
          aValue = new Date(a.createdAt).getTime()
          bValue = new Date(b.createdAt).getTime()
          break
        default:
          return 0
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1
      return 0
    })
    return sorted
  }

  const handleViewClick = async (org: Domain) => {
    setViewOrg(org)
    setViewDialogOpen(true)
    setUsersLoading(true)
    setError('')
    try {
      const users = await userService.getUsersByOrganizationId(org.id)
      setOrgUsers(users)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load client users')
    } finally {
      setUsersLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'success'
      case 'SUSPENDED':
        return 'error'
      case 'INACTIVE':
        return 'warning'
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

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="static" elevation={0}>
        <Toolbar>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <BusinessOutlined />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              ViPass
            </Typography>
            <Chip
              label="Super Admin"
              size="small"
              sx={{
                ml: 1,
                bgcolor: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                fontWeight: 500,
              }}
            />
          </Box>
          <Box sx={{ flexGrow: 1 }} />
          <Typography variant="body2" sx={{ mr: 2 }}>
            {user?.fullName}
          </Typography>
          <Button
            color="inherit"
            startIcon={<LogoutOutlined />}
            onClick={handleLogout}
            sx={{ textTransform: 'none' }}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Header Section */}
        <Box
          sx={{
            mb: 4,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 600, mb: 0.5 }}>
              Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Motitor system activity and manage clients
            </Typography>
          </Box>
          <Button
            variant="contained"
            size="large"
            startIcon={<AddBusinessOutlined />}
            onClick={() => setOnboardDialogOpen(true)}
            sx={{
              textTransform: 'none',
              px: 3,
              py: 1.5,
              borderRadius: 2,
              boxShadow: 2,
            }}
          >
            Onboard Client
          </Button>
        </Box>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={4}>
            <Card
              sx={{
                borderRadius: 2,
                boxShadow: 2,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', mr: 2 }}>
                    <BusinessOutlined />
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Clients
                  </Typography>
                </Box>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {orgCount}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Total registered clients
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card sx={{ borderRadius: 2, boxShadow: 2 }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.light', mr: 2 }}>
                    <PeopleOutlined />
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Active Users
                  </Typography>
                </Box>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {totalUsers}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Across all clients
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card sx={{ borderRadius: 2, boxShadow: 2 }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'success.light', mr: 2 }}>
                    <EventOutlined />
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Active Status
                  </Typography>
                </Box>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {(
                    (organizations.filter((o) => o.status === 'ACTIVE').length /
                      Math.max(orgCount, 1)) *
                    100
                  ).toFixed(0)}
                  %
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Clients currently active
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Clients Table */}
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
              Clients
            </Typography>
            <Tooltip title="Refresh">
              <IconButton onClick={fetchOrganizations} disabled={loading}>
                <RefreshOutlined />
              </IconButton>
            </Tooltip>
          </Box>

          {loading && <LinearProgress />}

          {error && (
            <Alert severity="error" sx={{ m: 2 }}>
              {error}
            </Alert>
          )}

          {!loading && organizations.length === 0 && (
            <Box sx={{ p: 6, textAlign: 'center' }}>
              <BusinessOutlined
                sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }}
              />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No Clients Yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Get started by onboarding your first client
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddBusinessOutlined />}
                onClick={() => setOnboardDialogOpen(true)}
                sx={{ textTransform: 'none' }}
              >
                Onboard Client
              </Button>
            </Box>
          )}

          {!loading && organizations.length > 0 && (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        cursor: 'pointer',
                        userSelect: 'none',
                      }}
                      onClick={() => handleSort('name')}
                    >
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                      >
                        Client
                        {sortField === 'name' &&
                          (sortDirection === 'asc' ? (
                            <ArrowUpwardOutlined fontSize="small" />
                          ) : (
                            <ArrowDownwardOutlined fontSize="small" />
                          ))}
                      </Box>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        cursor: 'pointer',
                        userSelect: 'none',
                      }}
                      onClick={() => handleSort('sector')}
                    >
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                      >
                        Sector
                        {sortField === 'sector' &&
                          (sortDirection === 'asc' ? (
                            <ArrowUpwardOutlined fontSize="small" />
                          ) : (
                            <ArrowDownwardOutlined fontSize="small" />
                          ))}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Contact</TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        cursor: 'pointer',
                        userSelect: 'none',
                      }}
                      onClick={() => handleSort('status')}
                    >
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                      >
                        Status
                        {sortField === 'status' &&
                          (sortDirection === 'asc' ? (
                            <ArrowUpwardOutlined fontSize="small" />
                          ) : (
                            <ArrowDownwardOutlined fontSize="small" />
                          ))}
                      </Box>
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        cursor: 'pointer',
                        userSelect: 'none',
                      }}
                      onClick={() => handleSort('createdAt')}
                    >
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                      >
                        Onboarded
                        {sortField === 'createdAt' &&
                          (sortDirection === 'asc' ? (
                            <ArrowUpwardOutlined fontSize="small" />
                          ) : (
                            <ArrowDownwardOutlined fontSize="small" />
                          ))}
                      </Box>
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {getSortedOrganizations().map((org) => (
                    <TableRow key={org.id} hover>
                      <TableCell>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                          }}
                        >
                          {org.logoUrl ? (
                            <Avatar
                              src={org.logoUrl}
                              sx={{ width: 40, height: 40 }}
                            >
                              {org.name.charAt(0)}
                            </Avatar>
                          ) : (
                            <Avatar
                              sx={{
                                width: 40,
                                height: 40,
                                bgcolor: 'primary.light',
                              }}
                            >
                              {org.name.charAt(0)}
                            </Avatar>
                          )}
                          <Box>
                            <Typography
                              variant="body1"
                              sx={{ fontWeight: 500 }}
                            >
                              {org.name}
                            </Typography>
                            {org.address && (
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {org.address.substring(0, 50)}
                                {org.address.length > 50 ? '...' : ''}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        {org.sector ? (
                          <Chip
                            label={org.sector}
                            size="small"
                            variant="outlined"
                          />
                        ) : (
                          <Typography variant="body2" color="text.disabled">
                            -
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {org.phone || '-'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={org.status}
                          size="small"
                          color={getStatusColor(org.status) as any}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {formatDate(org.createdAt)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip
                          title={
                            org.status === 'ACTIVE'
                              ? 'Suspend Client'
                              : 'Activate Client'
                          }
                        >
                          <IconButton
                            size="small"
                            onClick={() => handleStatusToggleClick(org)}
                            color={
                              org.status === 'ACTIVE' ? 'success' : 'warning'
                            }
                          >
                            {org.status === 'ACTIVE' ? (
                              <ToggleOnOutlined fontSize="small" />
                            ) : (
                              <ToggleOffOutlined fontSize="small" />
                            )}
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit Client">
                          <IconButton
                            size="small"
                            onClick={() => handleEditClick(org)}
                          >
                            <EditOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="View Details">
                          <IconButton
                            size="small"
                            onClick={() => handleViewClick(org)}
                          >
                            <VisibilityOutlined fontSize="small" />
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

      <OnboardOrgDialog
        open={onboardDialogOpen}
        onClose={() => setOnboardDialogOpen(false)}
        onSuccess={handleOnboardSuccess}
      />

      {/* Edit Client Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={handleEditClose}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle>
          <Typography variant="h5" fontWeight={600}>
            Edit Client
          </Typography>
        </DialogTitle>
        <DialogContent dividers>
          <Box
            sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}
          >
            <TextField
              label="Client Name"
              value={editFormData.orgName}
              onChange={(e) =>
                setEditFormData({ ...editFormData, orgName: e.target.value })
              }
              fullWidth
              required
            />

            <FormControl fullWidth>
              <InputLabel>Sector</InputLabel>
              <Select
                value={editFormData.sector}
                label="Sector"
                onChange={(e) =>
                  setEditFormData({ ...editFormData, sector: e.target.value })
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

            <TextField
              label="Address"
              value={editFormData.orgAddress}
              onChange={(e) =>
                setEditFormData({ ...editFormData, orgAddress: e.target.value })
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
              value={editFormData.orgInfo}
              onChange={(e) =>
                setEditFormData({ ...editFormData, orgInfo: e.target.value })
              }
              fullWidth
              multiline
              rows={3}
            />

            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Client Logo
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
            disabled={editLoading || !editFormData.orgName}
          >
            {editLoading ? 'Updating...' : 'Update Client'}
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
            {statusOrg?.status === 'ACTIVE'
              ? 'Suspend Client'
              : 'Activate Client'}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to{' '}
            {statusOrg?.status === 'ACTIVE' ? 'suspend' : 'activate'}{' '}
            <strong>{statusOrg?.name}</strong>?
          </Typography>
          {statusOrg?.status === 'ACTIVE' && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Suspending this client will prevent all users from accessing the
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
            color={statusOrg?.status === 'ACTIVE' ? 'error' : 'success'}
            disabled={statusLoading}
          >
            {statusLoading
              ? 'Processing...'
              : statusOrg?.status === 'ACTIVE'
              ? 'Suspend'
              : 'Activate'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Client Details Dialog */}
      <Dialog
        open={viewDialogOpen}
        onClose={() => setViewDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {viewOrg?.logoUrl ? (
              <Avatar src={viewOrg.logoUrl} sx={{ width: 50, height: 50 }}>
                {viewOrg.name.charAt(0)}
              </Avatar>
            ) : (
              <Avatar sx={{ width: 50, height: 50, bgcolor: 'primary.light' }}>
                {viewOrg?.name.charAt(0)}
              </Avatar>
            )}
            <Box>
              <Typography variant="h5" fontWeight={600}>
                {viewOrg?.name}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                {viewOrg?.sector && (
                  <Chip
                    label={viewOrg.sector}
                    size="small"
                    variant="outlined"
                  />
                )}
                <Chip
                  label={viewOrg?.status}
                  size="small"
                  color={getStatusColor(viewOrg?.status || '') as any}
                />
              </Box>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {/* Client Information */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Client Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Address
                </Typography>
                <Typography variant="body1">
                  {viewOrg?.address || 'Not provided'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Contact Phone
                </Typography>
                <Typography variant="body1">
                  {viewOrg?.phone || 'Not provided'}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  Additional Info
                </Typography>
                <Typography variant="body1">
                  {viewOrg?.info || 'Not provided'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Onboarded
                </Typography>
                <Typography variant="body1">
                  {viewOrg?.createdAt
                    ? new Date(viewOrg.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                    : '-'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Subscription Status
                </Typography>
                <Typography variant="body1">
                  {viewOrg?.subscriptionEnd
                    ? `Expires ${new Date(
                        viewOrg.subscriptionEnd
                      ).toLocaleDateString()}`
                    : 'Active'}
                </Typography>
              </Grid>
            </Grid>
          </Box>

          {/* Usage Statistics */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Usage Statistics
            </Typography>
            {usersLoading ? (
              <LinearProgress />
            ) : (
              <Grid container spacing={2}>
                {/* Active Accounts - Real Data */}
                <Grid item xs={12} sm={6} md={3}>
                  <Card
                    sx={{
                      background:
                        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                    }}
                  >
                    <CardContent>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', mb: 1 }}
                      >
                        <PersonOutlined sx={{ mr: 1 }} />
                        <Typography variant="body2">Active Accounts</Typography>
                      </Box>
                      <Typography variant="h4" fontWeight={700}>
                        {orgUsers.filter((u) => u.status === 'ACTIVE').length}
                      </Typography>
                      <Typography variant="caption" sx={{ opacity: 0.9 }}>
                        of {orgUsers.length} total
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Admin Accounts - Real Data */}
                <Grid item xs={12} sm={6} md={3}>
                  <Card
                    sx={{
                      bgcolor: 'success.light',
                      color: 'success.contrastText',
                    }}
                  >
                    <CardContent>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', mb: 1 }}
                      >
                        <BadgeOutlined sx={{ mr: 1 }} />
                        <Typography variant="body2">Admin Accounts</Typography>
                      </Box>
                      <Typography variant="h4" fontWeight={700}>
                        {
                          orgUsers.filter(
                            (u) =>
                              u.role === 'ORG_CHIEF_ADMIN' ||
                              u.role === 'ORG_ADMIN'
                          ).length
                        }
                      </Typography>
                      <Typography variant="caption" sx={{ opacity: 0.9 }}>
                        administrators
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                {/* User Accounts - Real Data */}
                <Grid item xs={12} sm={6} md={3}>
                  <Card
                    sx={{ bgcolor: 'info.light', color: 'info.contrastText' }}
                  >
                    <CardContent>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', mb: 1 }}
                      >
                        <GroupOutlined sx={{ mr: 1 }} />
                        <Typography variant="body2">User Accounts</Typography>
                      </Box>
                      <Typography variant="h4" fontWeight={700}>
                        {orgUsers.filter((u) => u.role === 'ORG_USER').length}
                      </Typography>
                      <Typography variant="caption" sx={{ opacity: 0.9 }}>
                        regular users
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Security Accounts - Real Data */}
                <Grid item xs={12} sm={6} md={3}>
                  <Card
                    sx={{
                      bgcolor: 'warning.light',
                      color: 'warning.contrastText',
                    }}
                  >
                    <CardContent>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', mb: 1 }}
                      >
                        <BadgeOutlined sx={{ mr: 1 }} />
                        <Typography variant="body2">
                          Security Accounts
                        </Typography>
                      </Box>
                      <Typography variant="h4" fontWeight={700}>
                        {
                          orgUsers.filter(
                            (u) => u.role === 'ORG_SECURITY_CONTROL'
                          ).length
                        }
                      </Typography>
                      <Typography variant="caption" sx={{ opacity: 0.9 }}>
                        security staff
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}
          </Box>

          {/* Coming Soon Statistics */}
          <Box>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Additional Metrics (Coming Soon)
            </Typography>
            <Grid container spacing={2}>
              {/* Placeholder - Total Invitations */}
              <Grid item xs={12} sm={6} md={4}>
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

              {/* Placeholder - Active Appointments */}
              <Grid item xs={12} sm={6} md={4}>
                <Card sx={{ opacity: 0.6 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <EventOutlined sx={{ mr: 1, color: 'text.secondary' }} />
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

              {/* Placeholder - Total Visitors */}
              <Grid item xs={12} sm={6} md={4}>
                <Card sx={{ opacity: 0.6 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <PeopleOutlined sx={{ mr: 1, color: 'text.secondary' }} />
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

              {/* Placeholder - Average Check-in Time */}
              <Grid item xs={12} sm={6} md={4}>
                <Card sx={{ opacity: 0.6 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <TrendingUpOutlined
                        sx={{ mr: 1, color: 'text.secondary' }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        Avg Check-in Time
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

              {/* Placeholder - Monthly Visits */}
              <Grid item xs={12} sm={6} md={4}>
                <Card sx={{ opacity: 0.6 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <TrendingUpOutlined
                        sx={{ mr: 1, color: 'text.secondary' }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        Monthly Visits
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

              {/* Placeholder - Pending Approvals */}
              <Grid item xs={12} sm={6} md={4}>
                <Card sx={{ opacity: 0.6 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <ScheduleOutlined
                        sx={{ mr: 1, color: 'text.secondary' }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        Pending Approvals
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
    </Box>
  )
}
