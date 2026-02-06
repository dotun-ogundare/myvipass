import React, { useState, useEffect } from 'react'
import { ModernLayout } from '../components/ModernLayout'
import { useAuth } from '../contexts/AuthContext'
import { useMembershipsByDomain } from '../hooks/useMemberships'
import { useDomain } from '../hooks/useDomains'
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
  Grid,
  Alert,
  Snackbar,
  FormHelperText,
  IconButton,
  Tooltip,
  Avatar,
} from '@mui/material'
import {
  Add,
  Person,
  Business,
  Email,
  ArrowUpward,
  ArrowDownward,
  Edit,
  Visibility,
  ToggleOn,
  ToggleOff,
  Info,
  DeleteOutline,
  WarningAmber as WarningAmberIcon,
  NotificationsOutlined,
  AddOutlined,
  RefreshOutlined,
} from '@mui/icons-material'
import { membershipService } from '../services/membershipService'
import { accountService } from '../services/accountService'
import { domainService } from '../services/domainService'
import { MembershipStatus } from '../types'
import type { Appointment, CreateAppointmentRequest } from '../types'
import { AppointmentStatus } from '../types'
import { appointmentService } from '../services/appointmentService'
import AppointmentList from '../components/AppointmentList'
import CreateAppointmentDialog from '../components/CreateAppointmentDialog'
import AppointmentDetailDialog from '../components/AppointmentDetailDialog'
import {
  formatRoles as formatRolesUtil,
  getAvailableRoleOptions,
  getRoleDisplayName,
  getRoleFullTitle,
} from '../utils/roleDisplayUtils'
import type { DomainOption } from '../types'

export const DomainChiefAdminDashboard: React.FC = () => {
  const { activeDomain, user } = useAuth()
  const [page, setPage] = useState(0)
  const size = 20

  // Fallback to localStorage if context doesn't have activeDomain yet
  const [localDomain, setLocalDomain] = useState<DomainOption | null>(null)

  useEffect(() => {
    if (!activeDomain) {
      const storedDomain = localStorage.getItem('activeDomain')
      if (storedDomain) {
        try {
          const parsed = JSON.parse(storedDomain)
          console.log(
            'DomainChiefAdminDashboard - Loading domain from localStorage:',
            parsed,
          )
          setLocalDomain(parsed)
        } catch (e) {
          console.error('Failed to parse stored domain:', e)
        }
      }
    } else {
      setLocalDomain(null)
    }
  }, [activeDomain])

  // Use activeDomain from context, or fall back to localStorage
  const effectiveDomain = activeDomain || localDomain

  console.log('DomainChiefAdminDashboard render:', {
    activeDomain,
    localDomain,
    effectiveDomain,
    user,
    domainId: effectiveDomain?.domainId,
  })

  // Check if user is chief admin (vs regular admin)
  const checkRole = (roleToCheck: string): boolean => {
    if (!effectiveDomain?.roles) return false
    const rolesStr = Array.isArray(effectiveDomain.roles)
      ? effectiveDomain.roles.join(',')
      : String(effectiveDomain.roles)
    return rolesStr.includes(roleToCheck)
  }

  const isDomainChiefAdmin = checkRole('DOMAIN_CHIEF_ADMIN')
  const isDomainAdmin = checkRole('DOMAIN_ADMIN')

  // Fetch domain details and members
  const { data: domainData } = useDomain(effectiveDomain?.domainId || 0)
  const {
    data: membersData,
    isLoading: membersLoading,
    error: membersError,
    refetch: refetchMembers,
  } = useMembershipsByDomain(effectiveDomain?.domainId || 0, page, size)

  const domain = domainData?.data

  // Create a displayDomain that uses the full domain when available,
  // or falls back to basic info from effectiveDomain for ordinary users
  // (who can't access the /domains/{id} API due to @RequiresDomainAdmin restriction)
  const displayDomain =
    domain ||
    (effectiveDomain
      ? {
          id: effectiveDomain.domainId,
          name: effectiveDomain.domainName,
          type: effectiveDomain.domainType,
          logoUrl: null,
          address: '',
          city: '',
          state: '',
          country: '',
          contactEmail: '',
          phone: '',
          info: '',
          status: 'ACTIVE', // Assume active if we can't fetch status
        }
      : null)

  // Check if domain is suspended
  const isDomainSuspended = displayDomain?.status === 'SUSPENDED'

  // Helper function to get domain type name
  const getDomainTypeName = () => {
    if (!displayDomain?.type) return 'domain'
    switch (displayDomain.type) {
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

  // Profile edit dialog state
  const [profileDialogOpen, setProfileDialogOpen] = useState(false)
  const [profileFormData, setProfileFormData] = useState({
    fullName: '',
    phone: '',
  })
  const [profileLoading, setProfileLoading] = useState(false)

  // Edit domain dialog state
  const [editDomainDialogOpen, setEditDomainDialogOpen] = useState(false)
  const [editDomainLoading, setEditDomainLoading] = useState(false)
  const [editDomainFormData, setEditDomainFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    country: '',
    contactEmail: '',
    contactPhone: '',
    info: '',
  })
  const [domainLogoFile, setDomainLogoFile] = useState<File | null>(null)
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null)

  // Appointment state
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [appointmentsLoading, setAppointmentsLoading] = useState(false)
  const [appointmentsError, setAppointmentsError] = useState<string | null>(
    null,
  )
  const [createAppointmentDialogOpen, setCreateAppointmentDialogOpen] =
    useState(false)
  const [appointmentDetailDialogOpen, setAppointmentDetailDialogOpen] =
    useState(false)
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<
    string | null
  >(null)
  const [editingAppointment, setEditingAppointment] =
    useState<Appointment | null>(null)

  // Load appointments on mount and when effectiveDomain changes
  useEffect(() => {
    if (effectiveDomain?.domainId) {
      loadAppointments()
    }
  }, [effectiveDomain?.domainId])

  const loadAppointments = async () => {
    setAppointmentsLoading(true)
    setAppointmentsError(null)
    try {
      // Always load appointments created by the logged-in user (they are the host)
      const data = await appointmentService.getMyAppointments()
      setAppointments(data)
    } catch (err: any) {
      setAppointmentsError(
        err.response?.data?.message || 'Failed to load appointments',
      )
    } finally {
      setAppointmentsLoading(false)
    }
  }

  const handleCreateAppointment = async (request: CreateAppointmentRequest) => {
    try {
      await appointmentService.createAppointment(request)
      setCreateAppointmentDialogOpen(false)
      setEditingAppointment(null)
      loadAppointments()
    } catch (err: any) {
      throw err
    }
  }

  const handleViewAppointment = (appointment: Appointment) => {
    setSelectedAppointmentId(appointment.id)
    setAppointmentDetailDialogOpen(true)
  }

  const handleEditAppointment = (appointment: Appointment) => {
    setEditingAppointment(appointment)
    setAppointmentDetailDialogOpen(false)
    setCreateAppointmentDialogOpen(true)
  }

  const handleCancelAppointment = async (appointmentId: string) => {
    try {
      await appointmentService.cancelAppointment(appointmentId)
      loadAppointments()
    } catch (err: any) {
      setSnackbarMessage(
        err.response?.data?.message || 'Failed to cancel appointment',
      )
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    }
  }

  const handleAppointmentCreateDialogClose = () => {
    setCreateAppointmentDialogOpen(false)
    setEditingAppointment(null)
  }

  if (!effectiveDomain) {
    return (
      <ModernLayout>
        <Alert severity="warning">
          No active domain. Please select a domain first.
        </Alert>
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

  // Helper to check if a member is a domain admin (for restricting actions)
  const isMemberAdmin = (membership: any): boolean => {
    if (!membership.roles) return false
    return membership.roles.some(
      (role: string) =>
        role.includes('DOMAIN_ADMIN') && !role.includes('CHIEF'),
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
        error.response?.data?.message || 'Failed to toggle member status',
      )
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    }
  }

  const handleConfirmSuspension = async () => {
    if (memberToToggle) {
      await performStatusToggle(memberToToggle)
      setConfirmDialogOpen(false)
      setMemberToToggle(null)
    }
  }

  // Remove member handlers
  const handleRemoveMember = (membership: any) => {
    setMemberToRemove(membership)
    setRemoveDialogOpen(true)
  }

  const handleConfirmRemove = async () => {
    if (!memberToRemove) return

    setRemoveLoading(true)
    try {
      await membershipService.removeMember(memberToRemove.id)
      setSnackbarMessage(
        'Member removed successfully and has been notified via email',
      )
      setSnackbarSeverity('success')
      setSnackbarOpen(true)
      setRemoveDialogOpen(false)
      setMemberToRemove(null)
      refetchMembers()
    } catch (error: any) {
      setSnackbarMessage(
        error.response?.data?.message || 'Failed to remove member',
      )
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    } finally {
      setRemoveLoading(false)
    }
  }

  // Profile handlers
  const handleOpenProfile = () => {
    setProfileFormData({
      fullName: user?.fullName || '',
      phone: user?.phone || '',
    })
    setProfileDialogOpen(true)
  }

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfileFormData({
      ...profileFormData,
      [e.target.name]: e.target.value,
    })
  }

  const handleProfileSubmit = async () => {
    if (!user?.accountId) return

    setProfileLoading(true)
    try {
      await accountService.updateAccount(user.accountId, {
        fullName: profileFormData.fullName,
        phone: profileFormData.phone,
      })
      setSnackbarMessage('Profile updated successfully')
      setSnackbarSeverity('success')
      setSnackbarOpen(true)
      setProfileDialogOpen(false)
      // Optionally refresh user data here if needed
    } catch (error: any) {
      setSnackbarMessage(
        error.response?.data?.message || 'Failed to update profile',
      )
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    } finally {
      setProfileLoading(false)
    }
  }

  // Edit domain handlers
  const handleEditDomainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditDomainFormData({
      ...editDomainFormData,
      [e.target.name]: e.target.value,
    })
  }

  const handleDomainLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setDomainLogoFile(file)
      // Create preview URL
      const previewUrl = URL.createObjectURL(file)
      setLogoPreviewUrl(previewUrl)
    }
  }

  const handleRemoveLogo = () => {
    setDomainLogoFile(null)
    if (logoPreviewUrl) {
      URL.revokeObjectURL(logoPreviewUrl)
      setLogoPreviewUrl(null)
    }
  }

  const handleEditDomainSubmit = async () => {
    if (!displayDomain) return

    setEditDomainLoading(true)
    try {
      if (domainLogoFile) {
        // Update with logo
        await domainService.updateDomainWithFormData(
          displayDomain.id,
          editDomainFormData,
          domainLogoFile,
        )
      } else {
        // Update without logo
        await domainService.updateDomain(displayDomain.id, editDomainFormData)
      }
      setSnackbarMessage('Domain updated successfully')
      setSnackbarSeverity('success')
      setSnackbarOpen(true)
      setEditDomainDialogOpen(false)
      setDomainLogoFile(null)
      if (logoPreviewUrl) {
        URL.revokeObjectURL(logoPreviewUrl)
        setLogoPreviewUrl(null)
      }
      // Refresh domain data
      window.location.reload()
    } catch (error: any) {
      setSnackbarMessage(
        error.response?.data?.message || 'Failed to update domain',
      )
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    } finally {
      setEditDomainLoading(false)
    }
  }

  // Format role name for display (shows only highest role)
  const formatRole = (role: string | string[]) => {
    if (!role) return getRoleDisplayName('USER', domain?.type)

    // Handle array or comma-separated string
    const rolesArray = Array.isArray(role)
      ? role
      : role.split(',').map((r) => r.trim())

    // Use formatRoles to get the highest role
    return formatRoles(rolesArray)
  }

  // Filter members to exclude the current user and apply role-based filtering
  const allMembers =
    membersData?.data.content.filter((membership) => {
      try {
        // Exclude current user
        if (membership.accountId === user?.accountId) return false

        // If user is domain_admin (not chief), exclude chief admin and security roles
        if (isDomainAdmin && !isDomainChiefAdmin) {
          const memberRoles = Array.isArray(membership.roles)
            ? membership.roles
            : []

          const hasChiefAdminRole = memberRoles.some((role) =>
            String(role).includes('CHIEF_ADMIN'),
          )
          const hasSecurityRole = memberRoles.some((role) =>
            String(role).includes('SECURITY'),
          )

          if (hasChiefAdminRole || hasSecurityRole) return false
        }

        return true
      } catch (error) {
        console.error('Error filtering member:', membership, error)
        return false
      }
    }) || []

  // Sort members
  const filteredMembers = [...allMembers].sort((a, b) => {
    let aValue: any = (a as any)[sortBy]
    let bValue: any = (b as any)[sortBy]

    // Handle nested properties for roles (get highest role)
    if (sortBy === 'roles') {
      aValue = formatRoles(a.roles)
      bValue = formatRoles(b.roles)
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
        domainId: effectiveDomain.domainId,
        role: formData.role,
        membershipUnit: formData.membershipUnit || undefined,
        membershipPosition: formData.membershipPosition || undefined,
      })

      setSnackbarMessage(
        `Member added successfully! Setup email sent to ${formData.email}`,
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
        error.response?.data?.message ||
          'Failed to add member. Please try again.',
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
        {/* Suspension Alert Banner */}
        {isDomainSuspended && (
          <Alert
            severity="error"
            sx={{ mb: 3 }}
            icon={<WarningAmberIcon fontSize="large" />}
          >
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
              This {getDomainTypeName()} has been suspended
            </Typography>
            <Typography variant="body2">
              All operations are currently disabled. Please contact the super
              administrator for assistance.
            </Typography>
          </Alert>
        )}

        {/* Domain Header - Apify Console Style */}
        {/* Use displayDomain which falls back to effectiveDomain for ordinary users */}
        {displayDomain && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              mb: 4,
            }}
          >
            {/* Left Side - Logo, Domain Info, Beta & Email */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              {/* Logo - Circular */}
              <Box
                sx={{
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: '3px solid',
                  borderColor: 'divider',
                  bgcolor: displayDomain.logoUrl
                    ? 'transparent'
                    : 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {displayDomain.logoUrl ? (
                  <img
                    src={
                      displayDomain.logoUrl.startsWith('http')
                        ? displayDomain.logoUrl
                        : `http://localhost:8080/api/v1/uploads${displayDomain.logoUrl}`
                    }
                    alt={displayDomain.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                ) : (
                  <Typography
                    sx={{
                      fontSize: '3rem',
                      fontWeight: 700,
                      color: '#fff',
                    }}
                  >
                    {displayDomain.name?.charAt(0).toUpperCase()}
                  </Typography>
                )}
              </Box>

              {/* Domain Name & Type/Status */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Typography
                    variant="h3"
                    component="h1"
                    sx={{ fontWeight: 700, lineHeight: 1.2 }}
                  >
                    {displayDomain.name}
                  </Typography>
                  {/* Only domain chief admin can edit domain details */}
                  {isDomainChiefAdmin && (
                    <Tooltip
                      title={
                        isDomainSuspended
                          ? `${getDomainTypeName()} is suspended`
                          : 'Edit Domain Details'
                      }
                    >
                      <span>
                        <IconButton
                          size="small"
                          onClick={() => {
                            setEditDomainFormData({
                              name: displayDomain.name,
                              address: displayDomain.address,
                              city: displayDomain.city || '',
                              state: displayDomain.state || '',
                              country: displayDomain.country || '',
                              contactEmail: displayDomain.contactEmail,
                              contactPhone: displayDomain.phone || '',
                              info: displayDomain.info || '',
                            })
                            setDomainLogoFile(null)
                            if (logoPreviewUrl) {
                              URL.revokeObjectURL(logoPreviewUrl)
                              setLogoPreviewUrl(null)
                            }
                            setEditDomainDialogOpen(true)
                          }}
                          disabled={isDomainSuspended}
                          sx={{
                            color: 'text.secondary',
                            '&:hover': { color: 'primary.main' },
                          }}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  )}
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip
                    icon={<Business sx={{ fontSize: '1rem !important' }} />}
                    label={displayDomain.type
                      .split('_')
                      .map(
                        (word: string) =>
                          word.charAt(0) + word.slice(1).toLowerCase(),
                      )
                      .join(' ')}
                    size="medium"
                    variant="outlined"
                    sx={{ height: 28, width: 'fit-content' }}
                  />
                  <Tooltip title="Notifications">
                    <IconButton
                      size="small"
                      sx={{
                        color: 'text.secondary',
                        '&:hover': {
                          color: 'primary.main',
                          bgcolor: 'rgba(102, 126, 234, 0.08)',
                        },
                      }}
                    >
                      <NotificationsOutlined />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            </Box>

            {/* Right Side - User Role */}
            <Box sx={{ textAlign: 'right' }}>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  color: 'primary.main',
                  letterSpacing: '0.02em',
                }}
              >
                {getRoleFullTitle(effectiveDomain?.roles || '', domain?.type)}
              </Typography>
            </Box>
          </Box>
        )}

        {/* Visitation Schedules - Appointments Table */}
        {displayDomain && (
          <Box sx={{ mt: 0 }}>
            {/* Header with title and actions */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2,
              }}
            >
              <Typography
                variant="h5"
                component="h2"
                sx={{ fontWeight: 600, color: 'text.primary' }}
              >
                Visitation Schedules
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Tooltip title="Refresh">
                  <IconButton
                    onClick={loadAppointments}
                    disabled={appointmentsLoading || isDomainSuspended}
                    size="small"
                    sx={{
                      color: 'text.secondary',
                      '&:hover': {
                        color: 'primary.main',
                        bgcolor: 'rgba(102, 126, 234, 0.08)',
                      },
                    }}
                  >
                    <RefreshOutlined />
                  </IconButton>
                </Tooltip>
                <Button
                  variant="contained"
                  startIcon={<AddOutlined />}
                  onClick={() => setCreateAppointmentDialogOpen(true)}
                  disabled={isDomainSuspended}
                  size="small"
                  sx={{
                    textTransform: 'none',
                    fontWeight: 500,
                    borderRadius: 1.5,
                    px: 2,
                  }}
                >
                  New Appointment
                </Button>
              </Box>
            </Box>

            {/* Appointments Table */}
            <AppointmentList
              appointments={appointments}
              loading={appointmentsLoading}
              error={appointmentsError}
              onView={handleViewAppointment}
              onEdit={isDomainSuspended ? undefined : handleEditAppointment}
              onCancel={isDomainSuspended ? undefined : handleCancelAppointment}
            />
          </Box>
        )}

        {/* Create Appointment Dialog */}
        <CreateAppointmentDialog
          open={createAppointmentDialogOpen}
          onClose={handleAppointmentCreateDialogClose}
          onSubmit={handleCreateAppointment}
          editingAppointment={editingAppointment}
        />

        {/* Appointment Detail Dialog */}
        <AppointmentDetailDialog
          open={appointmentDetailDialogOpen}
          onClose={() => setAppointmentDetailDialogOpen(false)}
          appointmentId={selectedAppointmentId}
          onEdit={isDomainSuspended ? undefined : handleEditAppointment}
          onCancel={isDomainSuspended ? undefined : handleCancelAppointment}
        />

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
              {domain?.name}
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
              label="Email"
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
              label="Phone"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              margin="normal"
            />

            <FormControl fullWidth margin="normal" required>
              <InputLabel>Role</InputLabel>
              <Select
                value={formData.role}
                label="Role"
                onChange={(e) => handleInputChange('role', e.target.value)}
              >
                {getAvailableRoleOptions(domain?.type, isDomainChiefAdmin).map(
                  (option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ),
                )}
              </Select>
              <FormHelperText>
                {isDomainChiefAdmin
                  ? 'Select the role for this member in the domain'
                  : `${
                      domain?.type === 'ESTATE'
                        ? 'Supporting admins'
                        : domain?.type === 'EVENT_CENTER'
                          ? 'Event co-owners'
                          : 'Admins'
                    } can only add ${
                      domain?.type === 'ESTATE'
                        ? 'residents'
                        : domain?.type === 'EVENT_CENTER'
                          ? 'event stakeholders'
                          : 'staff'
                    }`}
              </FormHelperText>
            </FormControl>

            <TextField
              fullWidth
              label="Unit"
              value={formData.membershipUnit}
              onChange={(e) =>
                handleInputChange('membershipUnit', e.target.value)
              }
              margin="normal"
              helperText="e.g., IT, Finance, HR"
            />

            <TextField
              fullWidth
              label="Position"
              value={formData.membershipPosition}
              onChange={(e) =>
                handleInputChange('membershipPosition', e.target.value)
              }
              margin="normal"
              helperText="e.g., Manager, Engineer, Accountant"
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
              onClick={handleAddMember}
              variant="contained"
              color="primary"
              disabled={addMemberLoading}
            >
              {addMemberLoading ? 'Adding...' : 'Add Member'}
            </Button>
          </DialogActions>
        </Dialog>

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
                      !isDomainChiefAdmin &&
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
                      !isDomainChiefAdmin &&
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
                      setEditFormData({ ...editFormData, role: e.target.value })
                    }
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
                    Update the role for this member
                  </FormHelperText>
                </FormControl>

                <TextField
                  fullWidth
                  label="Position/Title"
                  value={editFormData.membershipPosition}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      membershipPosition: e.target.value,
                    })
                  }
                  margin="normal"
                  helperText="e.g., Manager, Engineer, Accountant"
                />

                <TextField
                  fullWidth
                  label="Unit/Department"
                  value={editFormData.membershipUnit}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      membershipUnit: e.target.value,
                    })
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
              onClick={handleSaveEdit}
              variant="contained"
              color="primary"
              disabled={editLoading}
            >
              {editLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Confirmation Dialog for Suspension */}
        <Dialog
          open={confirmDialogOpen}
          onClose={() => {
            setConfirmDialogOpen(false)
            setMemberToToggle(null)
          }}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ color: 'error.main' }}>
            Confirm Suspension
          </DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to suspend{' '}
              <strong>{memberToToggle?.accountFullName}</strong>? This will
              revoke their access to the system in{' '}
              <Box
                component="span"
                sx={{
                  fontWeight: 'bold',
                  color: 'error.dark',
                  bgcolor: 'warning.light',
                  px: 1,
                  py: 0.5,
                  borderRadius: 1,
                }}
              >
                {domain?.name || effectiveDomain?.domainName}
              </Box>
              .
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => {
                setConfirmDialogOpen(false)
                setMemberToToggle(null)
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmSuspension}
              color="error"
              variant="contained"
            >
              Confirm Suspension
            </Button>
          </DialogActions>
        </Dialog>

        {/* Confirmation Dialog for Remove Member */}
        <Dialog
          open={removeDialogOpen}
          onClose={() => !removeLoading && setRemoveDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ color: 'error.main' }}>
            Remove Member from {domain?.name || effectiveDomain?.domainName}
          </DialogTitle>
          <DialogContent>
            <Alert severity="warning" sx={{ mb: 2, mt: 2 }}>
              <Typography variant="body2" fontWeight={600}>
                This action cannot be undone!
              </Typography>
            </Alert>
            <Typography sx={{ mb: 2 }}>
              Are you sure you want to permanently remove{' '}
              <strong>{memberToRemove?.accountFullName}</strong> from{' '}
              <strong>{domain?.name || effectiveDomain?.domainName}</strong>?
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              The member will:
            </Typography>
            <Box component="ul" sx={{ mt: 1, pl: 2 }}>
              <Typography component="li" variant="body2" color="text.secondary">
                Be immediately disconnected from{' '}
                {domain?.name || effectiveDomain?.domainName}
              </Typography>
              <Typography component="li" variant="body2" color="text.secondary">
                Receive an email notification about the removal
              </Typography>
              <Typography component="li" variant="body2" color="text.secondary">
                Lose all access rights and permissions
              </Typography>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setRemoveDialogOpen(false)}
              disabled={removeLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmRemove}
              color="error"
              variant="contained"
              disabled={removeLoading}
            >
              {removeLoading ? 'Removing...' : 'Remove Member'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Profile Edit Dialog */}
        <Dialog
          open={profileDialogOpen}
          onClose={() => setProfileDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Edit My Profile</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Email"
              value={user?.email || ''}
              margin="normal"
              disabled
              helperText="Email address cannot be changed"
            />
            <TextField
              fullWidth
              label="Full Name"
              name="fullName"
              value={profileFormData.fullName}
              onChange={handleProfileChange}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Phone"
              name="phone"
              value={profileFormData.phone}
              onChange={handleProfileChange}
              margin="normal"
            />
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setProfileDialogOpen(false)}
              disabled={profileLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleProfileSubmit}
              variant="contained"
              color="primary"
              disabled={profileLoading || !profileFormData.fullName}
            >
              {profileLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Edit Domain Dialog */}
        <Dialog
          open={editDomainDialogOpen}
          onClose={() => !editDomainLoading && setEditDomainDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Edit Details of {domain?.name}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Domain Name"
                  name="name"
                  value={editDomainFormData.name}
                  onChange={handleEditDomainChange}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Type"
                  value={domain?.type
                    .split('_')
                    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
                    .join(' ')}
                  disabled
                  helperText="Type cannot be changed"
                />
              </Grid>
              <Grid size={12}>
                <TextField
                  fullWidth
                  label="Address"
                  name="address"
                  value={editDomainFormData.address}
                  onChange={handleEditDomainChange}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  label="City"
                  name="city"
                  value={editDomainFormData.city}
                  onChange={handleEditDomainChange}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  label="State"
                  name="state"
                  value={editDomainFormData.state}
                  onChange={handleEditDomainChange}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  label="Country"
                  name="country"
                  value={editDomainFormData.country}
                  onChange={handleEditDomainChange}
                />
              </Grid>
              <Grid size={12}>
                <TextField
                  fullWidth
                  label="Contact Phone"
                  name="contactPhone"
                  value={editDomainFormData.contactPhone}
                  onChange={handleEditDomainChange}
                />
              </Grid>
              <Grid size={12}>
                <TextField
                  fullWidth
                  label="Information"
                  name="info"
                  value={editDomainFormData.info}
                  onChange={handleEditDomainChange}
                  multiline
                  rows={4}
                  helperText="Additional information about your organization"
                />
              </Grid>
              <Grid size={12}>
                <FormControl fullWidth>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Logo
                  </Typography>

                  {/* Current Logo Display */}
                  {displayDomain?.logoUrl && !logoPreviewUrl && (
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
                          src={`${
                            import.meta.env.VITE_API_BASE_URL ||
                            'http://localhost:8080/api/v1'
                          }/uploads${displayDomain.logoUrl}`}
                          alt="Current domain logo"
                          style={{
                            maxWidth: '200px',
                            maxHeight: '100px',
                            objectFit: 'contain',
                          }}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement
                            target.style.display = 'none'
                            const parent = target.parentElement
                            if (parent) {
                              parent.innerHTML =
                                '<span style="color: #999;">Logo not available</span>'
                            }
                          }}
                        />
                      </Box>
                    </Box>
                  )}

                  {/* New Logo Preview */}
                  {logoPreviewUrl && (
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
                          src={logoPreviewUrl}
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

                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <Button variant="outlined" component="label">
                      {domainLogoFile ? 'Change Logo' : 'Upload Logo'}
                      <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={handleDomainLogoChange}
                      />
                    </Button>
                    {domainLogoFile && (
                      <>
                        <Typography variant="body2" color="text.secondary">
                          {domainLogoFile.name}
                        </Typography>
                        <Button
                          size="small"
                          color="error"
                          onClick={handleRemoveLogo}
                        >
                          Remove
                        </Button>
                      </>
                    )}
                  </Box>
                  <FormHelperText>
                    Upload a new logo to replace the current one (max 2MB, image
                    files only)
                  </FormHelperText>
                </FormControl>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setEditDomainDialogOpen(false)}
              disabled={editDomainLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditDomainSubmit}
              variant="contained"
              color="primary"
              disabled={
                editDomainLoading ||
                !editDomainFormData.name ||
                !editDomainFormData.address
              }
            >
              {editDomainLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar for notifications */}
        <Snackbar
          open={snackbarOpen}
          autoHideDuration={6000}
          onClose={() => setSnackbarOpen(false)}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert
            onClose={() => setSnackbarOpen(false)}
            severity={snackbarSeverity}
            sx={{ width: '100%' }}
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>
      </Box>
    </ModernLayout>
  )
}
