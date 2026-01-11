import { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  AppBar,
  Toolbar,
  Button,
  IconButton,
  Paper,
  Avatar,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Alert,
  CircularProgress,
  Fab,
  Tooltip,
} from '@mui/material'
import {
  LogoutOutlined,
  PeopleAlt,
  Event,
  Security,
  TrendingUp,
  Add,
  PersonAdd,
  Dashboard as DashboardIcon,
  Settings,
  Notifications,
  EditOutlined,
  VisibilityOutlined,
  ToggleOnOutlined,
  ToggleOffOutlined,
  ArrowUpwardOutlined,
  ArrowDownwardOutlined,
  ScheduleOutlined,
  BadgeOutlined,
  TrendingUpOutlined,
  GroupOutlined,
  PersonOutlined,
} from '@mui/icons-material'
import { useAuthStore } from '@/stores/authStore'
import { useNavigate } from 'react-router-dom'
import { UserRole } from '@/types/enums'
import { getRoleLabel } from '@/utils/roleUtils'
import api from '@/config/api'

interface User {
  userId: string
  email: string
  fullName: string
  phoneNumber: string
  role: UserRole
  department?: string
  jobTitle?: string
  status?: string
}

interface DashboardStats {
  totalUsers: number
  totalAppointments: number
  activeVisitors: number
  pendingApprovals: number
}

export default function OrgAdminDashboard() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const [users, setUsers] = useState<User[]>([])
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalAppointments: 0,
    activeVisitors: 0,
    pendingApprovals: 0,
  })
  const [openUserDialog, setOpenUserDialog] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [newUser, setNewUser] = useState({
    email: '',
    fullName: '',
    phoneNumber: '',
    role: UserRole.ORG_USER,
    department: '',
    jobTitle: '',
  })

  // Edit user dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [editFormData, setEditFormData] = useState({
    fullName: '',
    phoneNumber: '',
    role: UserRole.ORG_USER,
    department: '',
    jobTitle: '',
  })
  const [editLoading, setEditLoading] = useState(false)

  // View user dialog state
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [viewUser, setViewUser] = useState<User | null>(null)

  // Status toggle dialog state
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)
  const [statusUser, setStatusUser] = useState<User | null>(null)
  const [statusLoading, setStatusLoading] = useState(false)

  // Sorting state
  type SortField = 'fullName' | 'email' | 'role' | 'department' | 'status'
  const [sortField, setSortField] = useState<SortField>('fullName')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      // Fetch users for the domain
      const usersResponse = await api.get('/users')
      const usersData = usersResponse.data.data || []

      // Filter out the current user from the team members list
      const filteredUsers = usersData.filter((u: User) => u.userId !== user?.id)
      setUsers(filteredUsers)

      // Update stats - use original count for total users
      setStats({
        totalUsers: usersData.length,
        totalAppointments: 45,
        activeVisitors: 3,
        pendingApprovals: 7,
      })
    } catch (err: any) {
      console.error('Failed to load dashboard data:', err)
      setError(err.response?.data?.message || 'Failed to load dashboard data')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleCreateUser = async () => {
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const response = await api.post('/users', newUser)
      setSuccess(response.data.message || 'User created successfully!')

      // Reload all users to get fresh data from backend
      await loadDashboardData()

      setOpenUserDialog(false)
      setNewUser({
        email: '',
        fullName: '',
        phoneNumber: '',
        role: UserRole.ORG_USER,
        department: '',
        jobTitle: '',
      })
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create user')
    } finally {
      setLoading(false)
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

  const getSortedUsers = () => {
    // Additional filter to ensure current user is never displayed
    const filteredUsers = users.filter((u) => u.userId !== user?.id)

    const sorted = [...filteredUsers].sort((a, b) => {
      let aValue: any
      let bValue: any

      switch (sortField) {
        case 'fullName':
          aValue = a.fullName.toLowerCase()
          bValue = b.fullName.toLowerCase()
          break
        case 'email':
          aValue = a.email.toLowerCase()
          bValue = b.email.toLowerCase()
          break
        case 'role':
          aValue = a.role
          bValue = b.role
          break
        case 'department':
          aValue = (a.department || '').toLowerCase()
          bValue = (b.department || '').toLowerCase()
          break
        case 'status':
          aValue = (a.status || '').toLowerCase()
          bValue = (b.status || '').toLowerCase()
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

  const handleEditClick = (usr: User) => {
    setSelectedUser(usr)
    setEditFormData({
      fullName: usr.fullName,
      phoneNumber: usr.phoneNumber,
      role: usr.role,
      department: usr.department || '',
      jobTitle: usr.jobTitle || '',
    })
    setEditDialogOpen(true)
  }

  const handleEditClose = () => {
    setEditDialogOpen(false)
    setSelectedUser(null)
  }

  const handleEditSubmit = async () => {
    if (!selectedUser) return

    setEditLoading(true)
    setError('')
    try {
      await api.put(`/users/${selectedUser.userId}`, editFormData)
      await loadDashboardData()
      setSuccess('User updated successfully')
      handleEditClose()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update user')
    } finally {
      setEditLoading(false)
    }
  }

  const handleViewClick = (usr: User) => {
    setViewUser(usr)
    setViewDialogOpen(true)
  }

  const handleStatusToggleClick = (usr: User) => {
    setStatusUser(usr)
    setStatusDialogOpen(true)
  }

  const handleStatusToggleConfirm = async () => {
    if (!statusUser) return

    setStatusLoading(true)
    setError('')
    try {
      const newStatus = statusUser.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
      await api.patch(`/users/${statusUser.userId}/status`, {
        status: newStatus,
      })
      await loadDashboardData()
      setSuccess(
        `User ${
          newStatus === 'ACTIVE' ? 'activated' : 'suspended'
        } successfully`
      )
      setStatusDialogOpen(false)
      setStatusUser(null)
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update user status')
    } finally {
      setStatusLoading(false)
    }
  }

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case UserRole.ORG_CHIEF_ADMIN:
        return 'error'
      case UserRole.ORG_ADMIN:
        return 'secondary'
      case UserRole.ORG_USER:
        return 'primary'
      case UserRole.ORG_SECURITY_CONTROL:
        return 'warning'
      default:
        return 'default'
    }
  }

  const getRoleDescription = (role: UserRole, sector?: string): string => {
    if (sector === 'Event') {
      switch (role) {
        case UserRole.ORG_CHIEF_ADMIN:
          return 'Full control - manage all users and event operations'
        case UserRole.ORG_ADMIN:
          return 'Manage hosts and event operations'
        case UserRole.ORG_USER:
          return 'Create and manage guest invitations'
        case UserRole.ORG_SECURITY_CONTROL:
          return 'Manage guest access and security at event'
        default:
          return ''
      }
    } else if (sector === 'Residential Estate') {
      switch (role) {
        case UserRole.ORG_CHIEF_ADMIN:
          return 'Full control - manage all users and estate policy'
        case UserRole.ORG_ADMIN:
          return 'Manage residents and estate operations'
        case UserRole.ORG_USER:
          return 'Create invitations and host visitors'
        case UserRole.ORG_SECURITY_CONTROL:
          return 'Manage visitor access and security'
        default:
          return ''
      }
    } else {
      // Default for Enterprise, Public Institution, Other
      switch (role) {
        case UserRole.ORG_CHIEF_ADMIN:
          return 'Full control - manage all users and domain'
        case UserRole.ORG_ADMIN:
          return 'Manage internal hosts'
        case UserRole.ORG_USER:
          return 'Create and manage visitor appointments'
        case UserRole.ORG_SECURITY_CONTROL:
          return 'Manage visitor access and security'
        default:
          return ''
      }
    }
  }

  const getDepartmentLabel = (sector?: string): string => {
    if (sector === 'Event') {
      return 'Stakeholder Category (e.g family, colleague, vendor)'
    } else if (sector === 'Residential Estate') {
      return 'Unit / Flat Number'
    } else {
      return 'Department (Optional)'
    }
  }

  const getPositionLabel = (sector?: string): string => {
    if (sector === 'Event') {
      return 'Relationship (e.g parent, boss, event planner)'
    } else {
      return 'Position (Optional)'
    }
  }

  const getFormTitle = (sector?: string): string => {
    if (sector === 'Event') {
      return 'Add Event Stakeholder'
    } else if (sector === 'Residential Estate') {
      return 'Add Estate User Account'
    } else {
      return 'Add Team Member'
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f7fa' }}>
      {/* App Bar */}
      <AppBar
        position="static"
        elevation={0}
        sx={{
          bgcolor: 'white',
          color: 'text.primary',
          borderBottom: '2px solid #667eea',
        }}
      >
        <Toolbar>
          <DashboardIcon sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
          <Box>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Powered by ViPass Access Control
            </Typography>
          </Box>
          <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center' }}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography
                variant="h4"
                sx={{ fontWeight: 700, color: 'primary.main' }}
              >
                {user?.domainName}
              </Typography>
              {user?.domainType && (
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    fontWeight: 500,
                    display: 'block',
                    mt: 0.5,
                  }}
                >
                  {user.domainType}
                </Typography>
              )}
            </Box>
          </Box>
          <IconButton sx={{ mr: 1 }}>
            <Notifications />
          </IconButton>
          <IconButton sx={{ mr: 1 }}>
            <Settings />
          </IconButton>
          <Button
            color="inherit"
            startIcon={<LogoutOutlined />}
            onClick={handleLogout}
            sx={{ ml: 2 }}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Welcome Section */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            mb: 4,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            borderRadius: 3,
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={8}>
              <Typography variant="h4" gutterBottom fontWeight={600}>
                Welcome back, {user?.fullName}! 👋
              </Typography>
              <Typography
                variant="body1"
                sx={{ opacity: 0.95, fontSize: '1.1rem', mb: 2 }}
              >
                Manage {user?.domainName}'s access control, appointments, and
                team members all in one place.
              </Typography>
              <Chip
                label={getRoleLabel(user?.role!, user?.domainType)}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  border: '1px solid rgba(255,255,255,0.3)',
                }}
              />
            </Grid>
            <Grid item xs={12} md={4} sx={{ textAlign: 'right' }}>
              {user?.domainLogoUrl ? (
                <Box
                  component="img"
                  src={`http://localhost:8080/api${user.domainLogoUrl}`}
                  alt={`${user.domainName} Logo`}
                  sx={{
                    width: 80,
                    height: 80,
                    borderRadius: 2,
                    objectFit: 'contain',
                    bgcolor: 'rgba(255,255,255,0.9)',
                    p: 1,
                    ml: 'auto',
                    display: 'block',
                  }}
                />
              ) : (
                <Avatar
                  sx={{
                    width: 80,
                    height: 80,
                    bgcolor: 'rgba(255,255,255,0.2)',
                    fontSize: 32,
                    ml: 'auto',
                  }}
                >
                  {user?.organizationName?.charAt(0) ||
                    user?.fullName?.charAt(0)}
                </Avatar>
              )}
            </Grid>
          </Grid>
        </Paper>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card
              elevation={0}
              sx={{
                borderRadius: 3,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                transition: 'transform 0.2s',
                '&:hover': { transform: 'translateY(-4px)' },
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <PeopleAlt sx={{ fontSize: 40, opacity: 0.9 }} />
                </Box>
                <Typography variant="h3" fontWeight={700}>
                  {stats.totalUsers}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9, mt: 1 }}>
                  Total Users
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card
              elevation={0}
              sx={{
                borderRadius: 3,
                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                color: 'white',
                transition: 'transform 0.2s',
                '&:hover': { transform: 'translateY(-4px)' },
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Event sx={{ fontSize: 40, opacity: 0.9 }} />
                </Box>
                <Typography variant="h3" fontWeight={700}>
                  {stats.totalAppointments}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9, mt: 1 }}>
                  Total Appointments
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card
              elevation={0}
              sx={{
                borderRadius: 3,
                background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                color: 'white',
                transition: 'transform 0.2s',
                '&:hover': { transform: 'translateY(-4px)' },
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Security sx={{ fontSize: 40, opacity: 0.9 }} />
                </Box>
                <Typography variant="h3" fontWeight={700}>
                  {stats.activeVisitors}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9, mt: 1 }}>
                  Active Visitors
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card
              elevation={0}
              sx={{
                borderRadius: 3,
                background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                color: 'white',
                transition: 'transform 0.2s',
                '&:hover': { transform: 'translateY(-4px)' },
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <TrendingUp sx={{ fontSize: 40, opacity: 0.9 }} />
                </Box>
                <Typography variant="h3" fontWeight={700}>
                  {stats.pendingApprovals}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9, mt: 1 }}>
                  Pending Approvals
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Users Table */}
        <Paper elevation={0} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Box
            sx={{
              p: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box>
              <Typography variant="h5" fontWeight={600} gutterBottom>
                {user?.organizationName} Team
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage your team members and their roles
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<PersonAdd />}
              onClick={() => setOpenUserDialog(true)}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                px: 3,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              }}
            >
              Add User
            </Button>
          </Box>

          {error && (
            <Box sx={{ px: 3, pb: 2 }}>
              <Alert severity="error" onClose={() => setError('')}>
                {error}
              </Alert>
            </Box>
          )}
          {success && (
            <Box sx={{ px: 3, pb: 2 }}>
              <Alert severity="success" onClose={() => setSuccess('')}>
                {success}
              </Alert>
            </Box>
          )}

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f7fa' }}>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      cursor: 'pointer',
                      userSelect: 'none',
                    }}
                    onClick={() => handleSort('fullName')}
                  >
                    <Box
                      sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                    >
                      Name
                      {sortField === 'fullName' &&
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
                    onClick={() => handleSort('email')}
                  >
                    <Box
                      sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                    >
                      Email
                      {sortField === 'email' &&
                        (sortDirection === 'asc' ? (
                          <ArrowUpwardOutlined fontSize="small" />
                        ) : (
                          <ArrowDownwardOutlined fontSize="small" />
                        ))}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Phone</TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      cursor: 'pointer',
                      userSelect: 'none',
                    }}
                    onClick={() => handleSort('role')}
                  >
                    <Box
                      sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                    >
                      Role
                      {sortField === 'role' &&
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
                    onClick={() => handleSort('department')}
                  >
                    <Box
                      sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                    >
                      {user?.organizationSector === 'Residential Estate'
                        ? 'Flat Number'
                        : user?.organizationSector === 'Event'
                        ? 'Category'
                        : 'Department'}
                      {sortField === 'department' &&
                        (sortDirection === 'asc' ? (
                          <ArrowUpwardOutlined fontSize="small" />
                        ) : (
                          <ArrowDownwardOutlined fontSize="small" />
                        ))}
                    </Box>
                  </TableCell>
                  {user?.organizationSector !== 'Residential Estate' &&
                    user?.organizationSector !== 'Event' && (
                      <TableCell sx={{ fontWeight: 600 }}>Position</TableCell>
                    )}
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
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={
                        user?.organizationSector === 'Residential Estate' ||
                        user?.organizationSector === 'Event'
                          ? 7
                          : 8
                      }
                      align="center"
                      sx={{ py: 8 }}
                    >
                      <Typography color="text.secondary">
                        No users yet. Click "Add User" to create your first team
                        member.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  getSortedUsers().map((usr) => (
                    <TableRow key={usr.userId} hover>
                      <TableCell>
                        <Box
                          sx={{ display: 'flex', alignItems: 'center', gap: 2 }}
                        >
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            {usr.fullName.charAt(0)}
                          </Avatar>
                          <Typography fontWeight={500}>
                            {usr.fullName}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{usr.email}</TableCell>
                      <TableCell>{usr.phoneNumber}</TableCell>
                      <TableCell>
                        <Chip
                          label={getRoleLabel(
                            usr.role,
                            user?.organizationSector
                          )}
                          color={getRoleColor(usr.role)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{usr.department || '-'}</TableCell>
                      {user?.organizationSector !== 'Residential Estate' &&
                        user?.organizationSector !== 'Event' && (
                          <TableCell>{usr.jobTitle || '-'}</TableCell>
                        )}
                      <TableCell>
                        <Chip
                          label={usr.status || 'ACTIVE'}
                          size="small"
                          color={
                            usr.status === 'ACTIVE' ? 'success' : 'default'
                          }
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip
                          title={
                            usr.status === 'ACTIVE'
                              ? 'Suspend User'
                              : 'Activate User'
                          }
                        >
                          <IconButton
                            size="small"
                            onClick={() => handleStatusToggleClick(usr)}
                            color={
                              usr.status === 'ACTIVE' ? 'success' : 'warning'
                            }
                          >
                            {usr.status === 'ACTIVE' ? (
                              <ToggleOnOutlined fontSize="small" />
                            ) : (
                              <ToggleOffOutlined fontSize="small" />
                            )}
                          </IconButton>
                        </Tooltip>
                        <Tooltip
                          title={
                            user?.role === UserRole.ORG_ADMIN &&
                            (usr.role === UserRole.ORG_ADMIN ||
                              usr.role === UserRole.ORG_CHIEF_ADMIN)
                              ? 'Cannot edit other admins'
                              : 'Edit User'
                          }
                        >
                          <span>
                            <IconButton
                              size="small"
                              onClick={() => handleEditClick(usr)}
                              disabled={
                                user?.role === UserRole.ORG_ADMIN &&
                                (usr.role === UserRole.ORG_ADMIN ||
                                  usr.role === UserRole.ORG_CHIEF_ADMIN)
                              }
                            >
                              <EditOutlined fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="View Details">
                          <IconButton
                            size="small"
                            onClick={() => handleViewClick(usr)}
                          >
                            <VisibilityOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Container>

      {/* Floating Action Button */}
      <Tooltip title="Add User">
        <Fab
          color="primary"
          aria-label="add"
          sx={{
            position: 'fixed',
            bottom: 32,
            right: 32,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          }}
          onClick={() => setOpenUserDialog(true)}
        >
          <Add />
        </Fab>
      </Tooltip>

      {/* Create User Dialog */}
      <Dialog
        open={openUserDialog}
        onClose={() => setOpenUserDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h5" fontWeight={600}>
            {getFormTitle(user?.organizationSector)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Create a new user account for {user?.organizationName}
          </Typography>
        </DialogTitle>
        <DialogContent dividers>
          <Box
            sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}
          >
            <TextField
              label="Full Name"
              value={newUser.fullName}
              onChange={(e) =>
                setNewUser({ ...newUser, fullName: e.target.value })
              }
              fullWidth
              required
            />
            <TextField
              label="Email Address"
              type="email"
              value={newUser.email}
              onChange={(e) =>
                setNewUser({ ...newUser, email: e.target.value })
              }
              fullWidth
              required
            />
            <TextField
              label="Phone Number"
              value={newUser.phoneNumber}
              onChange={(e) =>
                setNewUser({ ...newUser, phoneNumber: e.target.value })
              }
              fullWidth
              required
            />
            <FormControl fullWidth required>
              <InputLabel>Role</InputLabel>
              <Select
                value={newUser.role}
                label="Role"
                onChange={(e) =>
                  setNewUser({ ...newUser, role: e.target.value as UserRole })
                }
              >
                {/* ORG_CHIEF_ADMIN can create all roles except ORG_CHIEF_ADMIN */}
                {user?.role === UserRole.ORG_CHIEF_ADMIN && (
                  <MenuItem value={UserRole.ORG_ADMIN}>
                    <Box>
                      <Typography fontWeight={600}>
                        {getRoleLabel(
                          UserRole.ORG_ADMIN,
                          user?.organizationSector
                        )}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {getRoleDescription(
                          UserRole.ORG_ADMIN,
                          user?.organizationSector
                        )}
                      </Typography>
                    </Box>
                  </MenuItem>
                )}
                <MenuItem value={UserRole.ORG_USER}>
                  <Box>
                    <Typography fontWeight={600}>
                      {getRoleLabel(
                        UserRole.ORG_USER,
                        user?.organizationSector
                      )}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {getRoleDescription(
                        UserRole.ORG_USER,
                        user?.organizationSector
                      )}
                    </Typography>
                  </Box>
                </MenuItem>
                {/* ORG_CHIEF_ADMIN can also create security control */}
                {user?.role === UserRole.ORG_CHIEF_ADMIN && (
                  <MenuItem value={UserRole.ORG_SECURITY_CONTROL}>
                    <Box>
                      <Typography fontWeight={600}>
                        {getRoleLabel(
                          UserRole.ORG_SECURITY_CONTROL,
                          user?.organizationSector
                        )}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {getRoleDescription(
                          UserRole.ORG_SECURITY_CONTROL,
                          user?.organizationSector
                        )}
                      </Typography>
                    </Box>
                  </MenuItem>
                )}
              </Select>
            </FormControl>
            <TextField
              label={getDepartmentLabel(user?.organizationSector)}
              value={newUser.department}
              onChange={(e) =>
                setNewUser({ ...newUser, department: e.target.value })
              }
              fullWidth
            />
            <TextField
              label={getPositionLabel(user?.organizationSector)}
              value={newUser.jobTitle}
              onChange={(e) =>
                setNewUser({ ...newUser, jobTitle: e.target.value })
              }
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button
            onClick={() => setOpenUserDialog(false)}
            sx={{ textTransform: 'none' }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateUser}
            disabled={
              loading ||
              !newUser.email ||
              !newUser.fullName ||
              !newUser.phoneNumber
            }
            sx={{
              textTransform: 'none',
              px: 3,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
          >
            {loading ? <CircularProgress size={24} /> : 'Create User'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={handleEditClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle>
          <Typography variant="h5" fontWeight={600}>
            Edit Team Member
          </Typography>
        </DialogTitle>
        <DialogContent dividers>
          <Box
            sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}
          >
            <TextField
              label="Full Name"
              value={editFormData.fullName}
              onChange={(e) =>
                setEditFormData({ ...editFormData, fullName: e.target.value })
              }
              fullWidth
              required
            />
            <TextField
              label="Phone Number"
              value={editFormData.phoneNumber}
              onChange={(e) =>
                setEditFormData({
                  ...editFormData,
                  phoneNumber: e.target.value,
                })
              }
              fullWidth
              required
            />
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                value={editFormData.role}
                label="Role"
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    role: e.target.value as UserRole,
                  })
                }
              >
                {/* ORG_CHIEF_ADMIN can edit to all roles except ORG_CHIEF_ADMIN */}
                {user?.role === UserRole.ORG_CHIEF_ADMIN && (
                  <MenuItem value={UserRole.ORG_ADMIN}>
                    {getRoleLabel(UserRole.ORG_ADMIN, user?.organizationSector)}
                  </MenuItem>
                )}
                <MenuItem value={UserRole.ORG_USER}>
                  {getRoleLabel(UserRole.ORG_USER, user?.organizationSector)}
                </MenuItem>
                {/* ORG_CHIEF_ADMIN can also edit to security control */}
                {user?.role === UserRole.ORG_CHIEF_ADMIN && (
                  <MenuItem value={UserRole.ORG_SECURITY_CONTROL}>
                    {getRoleLabel(
                      UserRole.ORG_SECURITY_CONTROL,
                      user?.organizationSector
                    )}
                  </MenuItem>
                )}
              </Select>
            </FormControl>
            <TextField
              label={getDepartmentLabel(user?.organizationSector)}
              value={editFormData.department}
              onChange={(e) =>
                setEditFormData({ ...editFormData, department: e.target.value })
              }
              fullWidth
            />
            <TextField
              label={getPositionLabel(user?.organizationSector)}
              value={editFormData.jobTitle}
              onChange={(e) =>
                setEditFormData({ ...editFormData, jobTitle: e.target.value })
              }
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={handleEditClose} disabled={editLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleEditSubmit}
            variant="contained"
            disabled={editLoading || !editFormData.fullName}
          >
            {editLoading ? 'Updating...' : 'Update User'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View User Details Dialog */}
      <Dialog
        open={viewDialogOpen}
        onClose={() => setViewDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ width: 50, height: 50, bgcolor: 'primary.main' }}>
              {viewUser?.fullName.charAt(0)}
            </Avatar>
            <Box>
              <Typography variant="h5" fontWeight={600}>
                {viewUser?.fullName}
              </Typography>
              <Chip
                label={getRoleLabel(
                  viewUser?.role || UserRole.ORG_USER,
                  user?.organizationSector
                )}
                color={getRoleColor(viewUser?.role || UserRole.ORG_USER)}
                size="small"
                sx={{ mt: 0.5 }}
              />
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {/* User Information */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              User Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Email
                </Typography>
                <Typography variant="body1">{viewUser?.email}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Phone
                </Typography>
                <Typography variant="body1">
                  {viewUser?.phoneNumber || 'Not provided'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  {user?.organizationSector === 'Residential Estate'
                    ? 'Flat Number'
                    : user?.organizationSector === 'Event'
                    ? 'Category'
                    : 'Department'}
                </Typography>
                <Typography variant="body1">
                  {viewUser?.department || 'Not provided'}
                </Typography>
              </Grid>
              {user?.organizationSector !== 'Residential Estate' &&
                user?.organizationSector !== 'Event' && (
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      Position
                    </Typography>
                    <Typography variant="body1">
                      {viewUser?.jobTitle || 'Not provided'}
                    </Typography>
                  </Grid>
                )}
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Status
                </Typography>
                <Chip
                  label={viewUser?.status || 'ACTIVE'}
                  size="small"
                  color={viewUser?.status === 'ACTIVE' ? 'success' : 'default'}
                />
              </Grid>
            </Grid>
          </Box>

          {/* Usage Statistics - Coming Soon */}
          <Box>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Usage Statistics (Coming Soon)
            </Typography>
            <Grid container spacing={2}>
              {/* Placeholder - Invitations Created */}
              <Grid item xs={12} sm={6} md={4}>
                <Card sx={{ opacity: 0.6 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <PersonOutlined sx={{ mr: 1, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        Invitations Created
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
                      <ScheduleOutlined
                        sx={{ mr: 1, color: 'text.secondary' }}
                      />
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

              {/* Placeholder - Visitors Hosted */}
              <Grid item xs={12} sm={6} md={4}>
                <Card sx={{ opacity: 0.6 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <GroupOutlined sx={{ mr: 1, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        Visitors Hosted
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

              {/* Placeholder - Check-ins This Month */}
              <Grid item xs={12} sm={6} md={4}>
                <Card sx={{ opacity: 0.6 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <TrendingUpOutlined
                        sx={{ mr: 1, color: 'text.secondary' }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        Check-ins This Month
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
                      <BadgeOutlined sx={{ mr: 1, color: 'text.secondary' }} />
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

              {/* Placeholder - Last Active */}
              <Grid item xs={12} sm={6} md={4}>
                <Card sx={{ opacity: 0.6 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <ScheduleOutlined
                        sx={{ mr: 1, color: 'text.secondary' }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        Last Active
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

      {/* Status Toggle Confirmation Dialog */}
      <Dialog
        open={statusDialogOpen}
        onClose={() => setStatusDialogOpen(false)}
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight={600}>
            {statusUser?.status === 'ACTIVE' ? 'Suspend User' : 'Activate User'}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to{' '}
            {statusUser?.status === 'ACTIVE' ? 'suspend' : 'activate'}{' '}
            <strong>{statusUser?.fullName}</strong>?
          </Typography>
          {statusUser?.status === 'ACTIVE' && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Suspending this user will prevent them from accessing the system.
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
            color={statusUser?.status === 'ACTIVE' ? 'error' : 'success'}
            disabled={statusLoading}
          >
            {statusLoading
              ? 'Processing...'
              : statusUser?.status === 'ACTIVE'
              ? 'Suspend'
              : 'Activate'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
