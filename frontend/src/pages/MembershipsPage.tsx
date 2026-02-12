import React, { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMembershipsByDomain } from '../hooks/useMemberships'
import { useDomain } from '../hooks/useDomains'
import { useAuth } from '../contexts/AuthContext'
import { ModernLayout } from '../components/ModernLayout'
import BulkAddMembersDialog from '../components/BulkAddMembersDialog'
import { MembershipStatus } from '../types'
import {
  formatRoles as formatRolesUtil,
  getAvailableRoleOptions,
  getRoleFullTitle,
} from '../utils/roleDisplayUtils'
import { membershipService } from '../services/membershipService'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  Chip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  Card,
  CardContent,
  Typography,
  Alert,
  Snackbar,
  FormHelperText,
  IconButton,
  Tooltip,
  Avatar,
  InputAdornment,
} from '@mui/material'
import Grid from '@mui/material/Grid'
import {
  Add,
  GroupAdd,
  ArrowUpward,
  ArrowDownward,
  Edit,
  Visibility,
  ToggleOn,
  ToggleOff,
  DeleteOutline,
  WarningAmber as WarningAmberIcon,
  Email,
  Business,
  Info,
  Search,
} from '@mui/icons-material'

export const MembershipsPage: React.FC = () => {
  const [searchParams] = useSearchParams()
  const { activeDomain, user } = useAuth()

  const domainIdParam = searchParams.get('domain')
  const domainId = domainIdParam
    ? Number(domainIdParam)
    : activeDomain?.domainId

  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [searchQuery, setSearchQuery] = useState('')
  const size = 100 // Fetch more to allow client-side filtering and pagination

  // Check if user is chief admin (vs regular admin)
  const checkRole = (roleToCheck: string): boolean => {
    if (!activeDomain?.roles) return false
    const rolesStr = Array.isArray(activeDomain.roles)
      ? activeDomain.roles.join(',')
      : String(activeDomain.roles)
    return rolesStr.includes(roleToCheck)
  }

  const isDomainChiefAdmin = checkRole('DOMAIN_CHIEF_ADMIN')
  const isDomainAdmin = checkRole('DOMAIN_ADMIN')
  // Both chief admin and admin can manage members
  const canManageMembers = isDomainChiefAdmin || isDomainAdmin

  // Fetch domain details and members
  const { data: domainData } = useDomain(domainId || 0)
  const {
    data: membersData,
    isLoading: membersLoading,
    error: membersError,
    refetch: refetchMembers,
  } = useMembershipsByDomain(domainId || 0, 0, size) // Always fetch from page 0 for client-side pagination

  const domain = domainData?.data

  // Check if domain is suspended
  const isDomainSuspended = domain?.status === 'SUSPENDED'

  // Helper function to get domain type name
  const getDomainTypeName = () => {
    if (!domain?.type) return 'domain'
    switch (domain.type) {
      case 'ESTATE':
        return 'estate'
      case 'EVENT_CENTER':
        return 'event center'
      default:
        return 'organization'
    }
  }

  // Sorting state
  const [sortBy, setSortBy] = useState<string>('accountFullName')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

  // State for Add Member dialog
  const [addMemberDialogOpen, setAddMemberDialogOpen] = useState(false)
  const [addMemberLoading, setAddMemberLoading] = useState(false)

  // State for Bulk Add Members dialog
  const [bulkAddDialogOpen, setBulkAddDialogOpen] = useState(false)

  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [snackbarMessage, setSnackbarMessage] = useState('')
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>(
    'success',
  )

  // Form state
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: 'DOMAIN_USER',
    membershipUnit: '',
    membershipPosition: '',
  })
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  // View member dialog state
  const [viewMemberDialogOpen, setViewMemberDialogOpen] = useState(false)
  const [selectedMember, setSelectedMember] = useState<any>(null)

  // Edit member dialog state
  const [editMemberDialogOpen, setEditMemberDialogOpen] = useState(false)
  const [editFormData, setEditFormData] = useState({
    membershipPosition: '',
    membershipUnit: '',
    role: '',
  })
  const [editLoading, setEditLoading] = useState(false)

  // Confirmation dialog state for suspension
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
  const [memberToToggle, setMemberToToggle] = useState<any>(null)

  // Remove member confirmation dialog state
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false)
  const [memberToRemove, setMemberToRemove] = useState<any>(null)
  const [removeLoading, setRemoveLoading] = useState(false)

  if (!domainId) {
    return (
      <ModernLayout>
        <Alert severity="warning">Please select a domain first.</Alert>
      </ModernLayout>
    )
  }

  const getStatusBadgeColor = (status: MembershipStatus) => {
    switch (status) {
      case MembershipStatus.ACTIVE:
        return 'success'
      case MembershipStatus.SUSPENDED:
        return 'warning'
      case MembershipStatus.REVOKED:
        return 'error'
      default:
        return 'default'
    }
  }

  const formatRoles = (roles: string[] | undefined) => {
    return formatRolesUtil(roles, domain?.type)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const day = date.getDate().toString().padStart(2, '0')
    const month = date.toLocaleString('en-US', { month: 'short' }).toUpperCase()
    const year = date.getFullYear()
    return `${day}-${month}-${year}`
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  // Helper to check if a member is a domain admin (for restricting actions)
  const isMemberAdmin = (membership: any): boolean => {
    if (!membership.roles) return false
    return membership.roles.some(
      (role: string) =>
        role.includes('DOMAIN_ADMIN') && !role.includes('CHIEF'),
    )
  }

  // Helper to check if a member is an admin or security (admin cannot edit these)
  const isMemberAdminOrSecurity = (membership: any): boolean => {
    if (!membership.roles) return false
    return membership.roles.some(
      (role: string) =>
        role.includes('DOMAIN_ADMIN') || role.includes('SECURITY'),
    )
  }

  // Helper to check if a member is specifically security (admin can view but not interact)
  const isMemberSecurity = (membership: any): boolean => {
    if (!membership.roles) return false
    return membership.roles.some((role: string) => role.includes('SECURITY'))
  }

  // Helper to check if this membership belongs to the current logged-in user
  const isCurrentUser = (membership: any): boolean => {
    return user?.accountId === membership.accountId
  }

  // Get all members and filter based on current user's role
  const allMembers =
    membersData?.data?.content?.filter((membership: any) => {
      try {
        // Always exclude the current logged-in user from the list
        // (they can manage their own profile via Settings page)
        if (isCurrentUser(membership)) return false

        // If user is domain_admin (not chief), exclude chief admin only
        // (Security members are visible but actions are disabled)
        if (isDomainAdmin && !isDomainChiefAdmin) {
          const memberRoles = Array.isArray(membership.roles)
            ? membership.roles
            : []

          const hasChiefAdminRole = memberRoles.some((role: string) =>
            String(role).includes('CHIEF_ADMIN'),
          )

          if (hasChiefAdminRole) return false
        }

        return true
      } catch (error) {
        console.error('Error filtering member:', membership, error)
        return false
      }
    }) || []

  // Filter by search query
  const searchedMembers = allMembers.filter((membership: any) => {
    if (!searchQuery.trim()) return true
    const query = searchQuery.toLowerCase()
    const name = (membership.accountFullName || '').toLowerCase()
    const email = (membership.accountEmail || '').toLowerCase()
    const unit = (membership.membershipUnit || '').toLowerCase()
    const position = (membership.membershipPosition || '').toLowerCase()
    const roles = formatRoles(membership.roles).toLowerCase()
    return (
      name.includes(query) ||
      email.includes(query) ||
      unit.includes(query) ||
      position.includes(query) ||
      roles.includes(query)
    )
  })

  // Sort members
  const sortedMembers = [...searchedMembers].sort((a: any, b: any) => {
    let aValue: any = a[sortBy]
    let bValue: any = b[sortBy]

    // Handle nested properties for roles (get highest role)
    if (sortBy === 'roles') {
      aValue = formatRoles(a.roles)
      bValue = formatRoles(b.roles)
    }

    // Handle date sorting
    if (sortBy === 'createdAt') {
      aValue = aValue ? new Date(aValue).getTime() : 0
      bValue = bValue ? new Date(bValue).getTime() : 0
    }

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

  // Apply client-side pagination
  const paginatedMembers = sortedMembers.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  )

  // For backward compatibility, keep filteredMembers pointing to paginated results
  const filteredMembers = paginatedMembers

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(column)
      setSortOrder('asc')
    }
  }

  const renderSortIcon = (column: string) => {
    if (sortBy !== column) return null
    return sortOrder === 'asc' ? (
      <ArrowUpward sx={{ fontSize: 16, ml: 0.5 }} />
    ) : (
      <ArrowDownward sx={{ fontSize: 16, ml: 0.5 }} />
    )
  }

  const handleViewMember = (membership: any) => {
    setSelectedMember(membership)
    setViewMemberDialogOpen(true)
  }

  const handleEditMember = (membership: any) => {
    setSelectedMember(membership)

    // Extract the actual role from the roles array
    let roleValue = 'USER'
    if (membership.roles && Array.isArray(membership.roles)) {
      // Find the highest priority role
      if (membership.roles.some((r: string) => r.includes('CHIEF_ADMIN'))) {
        roleValue = 'CHIEF_ADMIN'
      } else if (
        membership.roles.some(
          (r: string) => r.includes('ADMIN') && !r.includes('CHIEF'),
        )
      ) {
        roleValue = 'ADMIN'
      } else if (
        membership.roles.some((r: string) => r.includes('SECURITY_CONTROL'))
      ) {
        roleValue = 'SECURITY_CONTROL'
      } else {
        roleValue = 'USER'
      }
    }

    setEditFormData({
      membershipPosition: membership.membershipPosition || '',
      membershipUnit: membership.membershipUnit || '',
      role: roleValue,
    })
    setEditMemberDialogOpen(true)
  }

  const handleSaveEdit = async () => {
    if (!selectedMember) return

    setEditLoading(true)
    try {
      // Extract the current role from the roles array
      let currentRole = 'USER'
      if (selectedMember.roles && Array.isArray(selectedMember.roles)) {
        if (
          selectedMember.roles.some((r: string) => r.includes('CHIEF_ADMIN'))
        ) {
          currentRole = 'CHIEF_ADMIN'
        } else if (
          selectedMember.roles.some(
            (r: string) => r.includes('ADMIN') && !r.includes('CHIEF'),
          )
        ) {
          currentRole = 'ADMIN'
        } else if (
          selectedMember.roles.some((r: string) =>
            r.includes('SECURITY_CONTROL'),
          )
        ) {
          currentRole = 'SECURITY_CONTROL'
        } else {
          currentRole = 'USER'
        }
      }

      // Update member role if changed
      if (editFormData.role !== currentRole) {
        // Always include DOMAIN_USER plus the selected role
        const roles = ['DOMAIN_USER']
        if (editFormData.role !== 'USER') {
          roles.push(`DOMAIN_${editFormData.role}`)
        }
        await membershipService.updateMembershipRoles(selectedMember.id, {
          roles: roles,
        })
      }

      // Update membership details (position and unit)
      await membershipService.updateMembershipDetails(selectedMember.id, {
        membershipPosition: editFormData.membershipPosition,
        membershipUnit: editFormData.membershipUnit,
      })

      setSnackbarMessage('Member updated successfully!')
      setSnackbarSeverity('success')
      setSnackbarOpen(true)
      setEditMemberDialogOpen(false)
      refetchMembers()
    } catch (error: any) {
      setSnackbarMessage(
        error.response?.data?.message || 'Failed to update member',
      )
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    } finally {
      setEditLoading(false)
    }
  }

  const handleToggleStatus = (membership: any) => {
    if (membership.status === MembershipStatus.ACTIVE) {
      // Show confirmation dialog for suspension
      setMemberToToggle(membership)
      setConfirmDialogOpen(true)
    } else {
      // Activate without confirmation
      performStatusToggle(membership)
    }
  }

  const performStatusToggle = async (membership: any) => {
    try {
      if (membership.status === MembershipStatus.ACTIVE) {
        await membershipService.suspendMembership(membership.id)
        setSnackbarMessage('Member suspended successfully')
      } else {
        await membershipService.activateMembership(membership.id)
        setSnackbarMessage('Member activated successfully')
      }
      setSnackbarSeverity('success')
      setSnackbarOpen(true)
      refetchMembers()
    } catch (error: any) {
      setSnackbarMessage(
        error.response?.data?.message || 'Failed to update member status',
      )
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    }
    setConfirmDialogOpen(false)
    setMemberToToggle(null)
  }

  const handleRemoveMember = (membership: any) => {
    setMemberToRemove(membership)
    setRemoveDialogOpen(true)
  }

  const performRemoveMember = async () => {
    if (!memberToRemove) return

    setRemoveLoading(true)
    try {
      await membershipService.removeMember(memberToRemove.id)
      setSnackbarMessage('Member removed successfully')
      setSnackbarSeverity('success')
      setSnackbarOpen(true)
      refetchMembers()
    } catch (error: any) {
      setSnackbarMessage(
        error.response?.data?.message || 'Failed to remove member',
      )
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    } finally {
      setRemoveLoading(false)
      setRemoveDialogOpen(false)
      setMemberToRemove(null)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error for this field
    setFormErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const validateForm = () => {
    const errors: Record<string, string> = {}

    if (!formData.fullName.trim()) {
      errors.fullName = 'Full name is required'
    }
    if (!formData.email.trim()) {
      errors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email format'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleAddMember = async () => {
    if (!validateForm()) {
      return
    }

    setAddMemberLoading(true)
    try {
      await membershipService.addMemberWithSetup({
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone || undefined,
        domainId: domainId!,
        role: formData.role,
        membershipUnit: formData.membershipUnit || undefined,
        membershipPosition: formData.membershipPosition || undefined,
      })

      setSnackbarMessage(
        'Member added successfully! They will receive an email to set up their account.',
      )
      setSnackbarSeverity('success')
      setSnackbarOpen(true)
      setAddMemberDialogOpen(false)
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        role: 'DOMAIN_USER',
        membershipUnit: '',
        membershipPosition: '',
      })
      refetchMembers()
    } catch (error: any) {
      setSnackbarMessage(
        error.response?.data?.message || 'Failed to add member',
      )
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    } finally {
      setAddMemberLoading(false)
    }
  }

  return (
    <ModernLayout>
      <Box sx={{ p: 3 }}>
        {/* Members Table */}
        <Card>
          <CardContent>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2,
              }}
            >
              <Typography variant="h6" component="h2">
                Members
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  color="primary"
                  startIcon={<GroupAdd />}
                  onClick={() => setBulkAddDialogOpen(true)}
                  disabled={isDomainSuspended}
                >
                  Add Multiple
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<Add />}
                  onClick={() => setAddMemberDialogOpen(true)}
                  disabled={isDomainSuspended}
                >
                  Add Member
                </Button>
              </Box>
            </Box>

            {membersLoading && (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography>Loading members...</Typography>
              </Box>
            )}

            {membersError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                Failed to load members. Please try again.
                {membersError instanceof Error && (
                  <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                    Error: {membersError.message}
                  </Typography>
                )}
              </Alert>
            )}

            {/* Search Bar */}
            {!membersLoading && allMembers.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search by name, email, role, position, or unit..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setPage(0) // Reset to first page when searching
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    maxWidth: 400,
                    '& .MuiOutlinedInput-root': {
                      bgcolor: 'background.paper',
                    },
                  }}
                />
                {searchQuery && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 0.5, display: 'block' }}
                  >
                    Found {sortedMembers.length} result
                    {sortedMembers.length !== 1 ? 's' : ''} for "{searchQuery}"
                  </Typography>
                )}
              </Box>
            )}

            {sortedMembers.length === 0 && !membersLoading && (
              <Alert severity="info">
                {searchQuery
                  ? `No members found matching "${searchQuery}". Try a different search term.`
                  : 'No members found. Click "Add Member" to invite users to this domain.'}
              </Alert>
            )}

            {filteredMembers.length > 0 && (
              <TableContainer component={Paper} variant="outlined">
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
                        onClick={() => handleSort('accountFullName')}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          Name
                          {renderSortIcon('accountFullName')}
                        </Box>
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          cursor: 'pointer',
                          userSelect: 'none',
                          '&:hover': { bgcolor: 'action.hover' },
                        }}
                        onClick={() => handleSort('accountEmail')}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          Email
                          {renderSortIcon('accountEmail')}
                        </Box>
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          cursor: 'pointer',
                          userSelect: 'none',
                          '&:hover': { bgcolor: 'action.hover' },
                        }}
                        onClick={() => handleSort('roles')}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          Role
                          {renderSortIcon('roles')}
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
                        onClick={() => handleSort('addedByName')}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          Added By
                          {renderSortIcon('addedByName')}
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
                          Date Added
                          {renderSortIcon('createdAt')}
                        </Box>
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredMembers.map((membership: any) => (
                      <TableRow key={membership.id} hover>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight="500">
                              {membership.accountFullName}
                            </Typography>
                            {membership.membershipUnit && (
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {membership.membershipUnit}
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {membership.accountEmail}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Typography variant="body2">
                              {formatRoles(membership.roles)}
                            </Typography>
                            {membership.membershipPosition && (
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {membership.membershipPosition}
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={membership.status}
                            color={getStatusBadgeColor(membership.status)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {membership.addedByName || 'System'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {membership.createdAt ? (
                            <Box>
                              <Typography variant="body2">
                                {formatDate(membership.createdAt)}
                              </Typography>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {formatTime(membership.createdAt)}
                              </Typography>
                            </Box>
                          ) : (
                            <Typography variant="body2">—</Typography>
                          )}
                        </TableCell>
                        <TableCell align="right">
                          <Box
                            sx={{
                              display: 'flex',
                              gap: 0.5,
                              justifyContent: 'flex-end',
                            }}
                          >
                            {/* Domain admin cannot manage other domain admins or security */}
                            {(() => {
                              // Chief admin can manage everyone
                              // Admin can only manage regular users (not other admins or security)
                              const canManage =
                                !isDomainSuspended &&
                                canManageMembers &&
                                (isDomainChiefAdmin ||
                                  !isMemberAdminOrSecurity(membership))

                              // Admin cannot even view security members (all actions disabled)
                              const isSecurityForAdmin =
                                !isDomainChiefAdmin &&
                                isDomainAdmin &&
                                isMemberSecurity(membership)
                              const canView =
                                !isDomainSuspended && !isSecurityForAdmin

                              return (
                                <>
                                  <Tooltip
                                    title={
                                      isDomainSuspended
                                        ? `${getDomainTypeName()} is suspended`
                                        : isSecurityForAdmin
                                          ? 'Cannot manage security members'
                                          : !canManage
                                            ? 'Cannot manage other admins'
                                            : membership.status ===
                                                MembershipStatus.ACTIVE
                                              ? 'Suspend Member'
                                              : 'Activate Member'
                                    }
                                  >
                                    <span>
                                      <IconButton
                                        size="small"
                                        onClick={() =>
                                          handleToggleStatus(membership)
                                        }
                                        color={
                                          membership.status ===
                                          MembershipStatus.ACTIVE
                                            ? 'success'
                                            : 'warning'
                                        }
                                        disabled={!canManage}
                                      >
                                        {membership.status ===
                                        MembershipStatus.ACTIVE ? (
                                          <ToggleOn />
                                        ) : (
                                          <ToggleOff />
                                        )}
                                      </IconButton>
                                    </span>
                                  </Tooltip>
                                  <Tooltip
                                    title={
                                      isDomainSuspended
                                        ? `${getDomainTypeName()} is suspended`
                                        : isSecurityForAdmin
                                          ? 'Cannot edit security members'
                                          : !canManage
                                            ? 'Cannot edit other admins'
                                            : 'Edit Member'
                                    }
                                  >
                                    <span>
                                      <IconButton
                                        size="small"
                                        onClick={() =>
                                          handleEditMember(membership)
                                        }
                                        color="primary"
                                        disabled={!canManage}
                                      >
                                        <Edit />
                                      </IconButton>
                                    </span>
                                  </Tooltip>
                                  <Tooltip
                                    title={
                                      isDomainSuspended
                                        ? `${getDomainTypeName()} is suspended`
                                        : isSecurityForAdmin
                                          ? 'Cannot view security member details'
                                          : 'View Details'
                                    }
                                  >
                                    <span>
                                      <IconButton
                                        size="small"
                                        onClick={() =>
                                          handleViewMember(membership)
                                        }
                                        color="info"
                                        disabled={!canView}
                                      >
                                        <Visibility />
                                      </IconButton>
                                    </span>
                                  </Tooltip>
                                  {canManageMembers && (
                                    <Tooltip
                                      title={
                                        isDomainSuspended
                                          ? `${getDomainTypeName()} is suspended`
                                          : isSecurityForAdmin
                                            ? 'Cannot remove security members'
                                            : !canManage
                                              ? 'Cannot remove other admins'
                                              : 'Remove Member'
                                      }
                                    >
                                      <span>
                                        <IconButton
                                          size="small"
                                          onClick={() =>
                                            handleRemoveMember(membership)
                                          }
                                          color="error"
                                          disabled={!canManage}
                                        >
                                          <DeleteOutline />
                                        </IconButton>
                                      </span>
                                    </Tooltip>
                                  )}
                                </>
                              )
                            })()}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {/* Pagination */}
            {sortedMembers.length > 0 && (
              <TablePagination
                component="div"
                count={sortedMembers.length}
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                rowsPerPageOptions={[5, 10, 25, 50]}
                sx={{
                  borderTop: 1,
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                }}
              />
            )}
          </CardContent>
        </Card>

        {/* Add Member Dialog */}
        <Dialog
          open={addMemberDialogOpen}
          onClose={() => !addMemberLoading && setAddMemberDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Add New Member to{' '}
            <Box
              component="span"
              sx={{ fontWeight: 'bold', color: 'primary.main' }}
            >
              {domain?.name || activeDomain?.domainName}
            </Box>
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              They will receive an email to complete their account setup.
            </Typography>

            <TextField
              fullWidth
              label="Full Name"
              value={formData.fullName}
              onChange={(e) => handleInputChange('fullName', e.target.value)}
              error={!!formErrors.fullName}
              helperText={formErrors.fullName}
              margin="normal"
              required
            />

            <TextField
              fullWidth
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              error={!!formErrors.email}
              helperText={formErrors.email}
              margin="normal"
              required
            />

            <TextField
              fullWidth
              label="Phone Number (Optional)"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              margin="normal"
            />

            <FormControl fullWidth margin="normal">
              <InputLabel>Role</InputLabel>
              <Select
                value={formData.role}
                label="Role"
                onChange={(e) => handleInputChange('role', e.target.value)}
              >
                {getAvailableRoleOptions(domain?.type, canManageMembers).map(
                  (option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ),
                )}
              </Select>
              <FormHelperText>
                {getRoleFullTitle(formData.role, domain?.type)}
              </FormHelperText>
            </FormControl>

            <TextField
              fullWidth
              label="Unit/Department (Optional)"
              value={formData.membershipUnit}
              onChange={(e) =>
                handleInputChange('membershipUnit', e.target.value)
              }
              margin="normal"
            />

            <TextField
              fullWidth
              label="Position/Title (Optional)"
              value={formData.membershipPosition}
              onChange={(e) =>
                handleInputChange('membershipPosition', e.target.value)
              }
              margin="normal"
            />
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setAddMemberDialogOpen(false)}
              disabled={addMemberLoading}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleAddMember}
              disabled={addMemberLoading}
            >
              {addMemberLoading ? 'Adding...' : 'Add Member'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Bulk Add Members Dialog */}
        <BulkAddMembersDialog
          open={bulkAddDialogOpen}
          onClose={() => setBulkAddDialogOpen(false)}
          domainId={domainId!}
          domainName={domain?.name || activeDomain?.domainName || ''}
          domainType={domain?.type}
          isDomainChiefAdmin={isDomainChiefAdmin}
          onSuccess={() => {
            refetchMembers()
            setSnackbarMessage('Members added successfully!')
            setSnackbarSeverity('success')
            setSnackbarOpen(true)
          }}
        />

        {/* View Member Dialog */}
        <Dialog
          open={viewMemberDialogOpen}
          onClose={() => setViewMemberDialogOpen(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{ sx: { borderRadius: 3 } }}
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar
                sx={{
                  width: 56,
                  height: 56,
                  bgcolor: 'primary.main',
                  fontSize: '1.5rem',
                  fontWeight: 600,
                }}
              >
                {selectedMember?.accountFullName?.charAt(0) || '?'}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="h5" fontWeight={600}>
                  {selectedMember?.accountFullName}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                  <Chip
                    label={formatRoles(selectedMember?.roles || [])}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                  <Chip
                    label={selectedMember?.status}
                    size="small"
                    color={getStatusBadgeColor(
                      selectedMember?.status || MembershipStatus.ACTIVE,
                    )}
                  />
                </Box>
              </Box>
            </Box>
          </DialogTitle>
          <DialogContent dividers>
            {selectedMember && (
              <>
                {/* Contact Information & Position - Two Columns */}
                <Grid container spacing={3} sx={{ mb: 3 }}>
                  {/* Column 1: Contact Information */}
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Paper sx={{ p: 2.5, height: '100%', bgcolor: 'grey.50' }}>
                      <Typography
                        variant="subtitle1"
                        fontWeight={600}
                        sx={{ mb: 2, display: 'flex', alignItems: 'center' }}
                      >
                        <Email sx={{ mr: 1, fontSize: 20 }} />
                        Contact Information
                      </Typography>
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 2,
                        }}
                      >
                        <Box>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 0.5 }}
                          >
                            Email Address
                          </Typography>
                          <Typography variant="body1" fontWeight={500}>
                            {selectedMember.accountEmail}
                          </Typography>
                        </Box>
                        {selectedMember.accountPhone && (
                          <Box>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ mb: 0.5 }}
                            >
                              Phone Number
                            </Typography>
                            <Typography variant="body1" fontWeight={500}>
                              {selectedMember.accountPhone}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </Paper>
                  </Grid>

                  {/* Column 2: Position & Department */}
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Paper sx={{ p: 2.5, height: '100%', bgcolor: 'grey.50' }}>
                      <Typography
                        variant="subtitle1"
                        fontWeight={600}
                        sx={{ mb: 2, display: 'flex', alignItems: 'center' }}
                      >
                        <Business sx={{ mr: 1, fontSize: 20 }} />
                        Position Details
                      </Typography>
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 2,
                        }}
                      >
                        <Box>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 0.5 }}
                          >
                            Position
                          </Typography>
                          <Typography variant="body1" fontWeight={500}>
                            {selectedMember.membershipPosition ||
                              'Not specified'}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 0.5 }}
                          >
                            Unit/Department
                          </Typography>
                          <Typography variant="body1" fontWeight={500}>
                            {selectedMember.membershipUnit || 'Not specified'}
                          </Typography>
                        </Box>
                      </Box>
                    </Paper>
                  </Grid>
                </Grid>

                {/* Membership Information */}
                <Paper sx={{ p: 2.5, bgcolor: 'primary.50', borderRadius: 2 }}>
                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    sx={{ mb: 2, display: 'flex', alignItems: 'center' }}
                  >
                    <Info sx={{ mr: 1, fontSize: 20 }} />
                    Membership Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Box>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 0.5 }}
                        >
                          Added By
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                          {selectedMember.addedByName || 'System'}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Box>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 0.5 }}
                        >
                          Date Added
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                          {selectedMember.createdAt
                            ? formatDate(selectedMember.createdAt)
                            : 'N/A'}
                        </Typography>
                      </Box>
                    </Grid>
                    {selectedMember.updatedAt && (
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Box>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 0.5 }}
                          >
                            Last Updated
                          </Typography>
                          <Typography variant="body1" fontWeight={500}>
                            {formatDate(selectedMember.updatedAt)}
                          </Typography>
                        </Box>
                      </Grid>
                    )}
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Box>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 0.5 }}
                        >
                          Membership ID
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                          #{selectedMember.id}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </Paper>
              </>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2.5, gap: 1 }}>
            <Tooltip
              title={
                isDomainSuspended
                  ? `${getDomainTypeName()} is suspended`
                  : selectedMember &&
                      !canManageMembers &&
                      isMemberAdmin(selectedMember)
                    ? 'Cannot edit other admins'
                    : ''
              }
            >
              <span>
                <Button
                  onClick={() => {
                    setViewMemberDialogOpen(false)
                    if (selectedMember) {
                      handleEditMember(selectedMember)
                    }
                  }}
                  variant="outlined"
                  startIcon={<Edit />}
                  disabled={
                    isDomainSuspended ||
                    (selectedMember &&
                      !canManageMembers &&
                      isMemberAdmin(selectedMember))
                  }
                >
                  Edit Member
                </Button>
              </span>
            </Tooltip>
            <Button
              onClick={() => setViewMemberDialogOpen(false)}
              variant="contained"
            >
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* Edit Member Dialog */}
        <Dialog
          open={editMemberDialogOpen}
          onClose={() => !editLoading && setEditMemberDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Edit Member</DialogTitle>
          <DialogContent>
            {selectedMember && (
              <Box sx={{ pt: 2 }}>
                <Alert severity="info" sx={{ mb: 2 }}>
                  Editing member:{' '}
                  <strong>{selectedMember.accountFullName}</strong>
                </Alert>

                <FormControl fullWidth margin="normal" required>
                  <InputLabel>Role</InputLabel>
                  <Select
                    value={editFormData.role}
                    label="Role"
                    onChange={(e) =>
                      setEditFormData((prev) => ({
                        ...prev,
                        role: e.target.value,
                      }))
                    }
                    disabled={!isDomainChiefAdmin}
                  >
                    {(() => {
                      const domainType =
                        domain?.type?.toUpperCase() || 'ORGANIZATION'
                      if (domainType === 'ESTATE') {
                        return [
                          <MenuItem key="USER" value="USER">
                            RESIDENT
                          </MenuItem>,
                          <MenuItem key="ADMIN" value="ADMIN">
                            SUPPORTING ADMIN
                          </MenuItem>,
                          <MenuItem
                            key="SECURITY_CONTROL"
                            value="SECURITY_CONTROL"
                          >
                            SECURITY
                          </MenuItem>,
                        ]
                      } else if (
                        domainType === 'EVENT' ||
                        domainType === 'EVENT_CENTER'
                      ) {
                        return [
                          <MenuItem key="USER" value="USER">
                            EVENT STAKEHOLDER
                          </MenuItem>,
                          <MenuItem key="ADMIN" value="ADMIN">
                            EVENT CO-OWNER
                          </MenuItem>,
                          <MenuItem
                            key="SECURITY_CONTROL"
                            value="SECURITY_CONTROL"
                          >
                            SECURITY
                          </MenuItem>,
                        ]
                      } else {
                        return [
                          <MenuItem key="USER" value="USER">
                            STAFF
                          </MenuItem>,
                          <MenuItem key="ADMIN" value="ADMIN">
                            ADMIN
                          </MenuItem>,
                          <MenuItem
                            key="SECURITY_CONTROL"
                            value="SECURITY_CONTROL"
                          >
                            SECURITY
                          </MenuItem>,
                        ]
                      }
                    })()}
                  </Select>
                  <FormHelperText>
                    {isDomainChiefAdmin
                      ? 'Update the role for this member'
                      : 'Only Chief Administrators can change member roles'}
                  </FormHelperText>
                </FormControl>

                <TextField
                  fullWidth
                  label="Position/Title"
                  value={editFormData.membershipPosition}
                  onChange={(e) =>
                    setEditFormData((prev) => ({
                      ...prev,
                      membershipPosition: e.target.value,
                    }))
                  }
                  margin="normal"
                  helperText="e.g., Manager, Engineer, Accountant"
                />

                <TextField
                  fullWidth
                  label="Unit/Department"
                  value={editFormData.membershipUnit}
                  onChange={(e) =>
                    setEditFormData((prev) => ({
                      ...prev,
                      membershipUnit: e.target.value,
                    }))
                  }
                  margin="normal"
                  helperText="e.g., IT, Finance, HR"
                />
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setEditMemberDialogOpen(false)}
              disabled={editLoading}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSaveEdit}
              disabled={editLoading}
            >
              {editLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Suspend Confirmation Dialog */}
        <Dialog
          open={confirmDialogOpen}
          onClose={() => setConfirmDialogOpen(false)}
        >
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <WarningAmberIcon color="warning" />
            Confirm Suspension
          </DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to suspend{' '}
              <strong>{memberToToggle?.accountFullName}</strong>? They will lose
              access to this domain until reactivated.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmDialogOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              color="warning"
              onClick={() => performStatusToggle(memberToToggle)}
            >
              Suspend
            </Button>
          </DialogActions>
        </Dialog>

        {/* Remove Member Confirmation Dialog */}
        <Dialog
          open={removeDialogOpen}
          onClose={() => !removeLoading && setRemoveDialogOpen(false)}
        >
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <WarningAmberIcon color="error" />
            Confirm Removal
          </DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to remove{' '}
              <strong>{memberToRemove?.accountFullName}</strong> from this
              domain? This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setRemoveDialogOpen(false)}
              disabled={removeLoading}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={performRemoveMember}
              disabled={removeLoading}
            >
              {removeLoading ? 'Removing...' : 'Remove'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar for notifications */}
        <Snackbar
          open={snackbarOpen}
          autoHideDuration={6000}
          onClose={() => setSnackbarOpen(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            onClose={() => setSnackbarOpen(false)}
            severity={snackbarSeverity}
            variant="filled"
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>
      </Box>
    </ModernLayout>
  )
}
