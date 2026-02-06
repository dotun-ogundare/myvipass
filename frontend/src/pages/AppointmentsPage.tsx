import { useState, useEffect } from 'react'
import {
  Box,
  Container,
  Typography,
  Button,
  Tabs,
  Tab,
  Alert,
  Paper,
  Avatar,
  Chip,
} from '@mui/material'
import {
  AddOutlined,
  RefreshOutlined,
  Badge,
  CalendarMonth,
  ArrowBack,
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { ModernLayout } from '../components/ModernLayout'
import { useAuth } from '../contexts/AuthContext'
import AppointmentList from '../components/AppointmentList'
import CreateAppointmentDialog from '../components/CreateAppointmentDialog'
import AppointmentDetailDialog from '../components/AppointmentDetailDialog'
import type { Appointment, CreateAppointmentRequest } from '../types'
import { AppointmentStatus } from '../types'
import { appointmentService } from '../services/appointmentService'
import { getUserRoleLabel } from '../utils/domainUserRoleMapping'

type TabValue = 'all' | 'my' | 'active' | 'current' | 'used'

export default function AppointmentsPage() {
  const navigate = useNavigate()
  const { activeDomain } = useAuth()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentTab, setCurrentTab] = useState<TabValue>('my')
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<
    string | null
  >(null)
  const [editingAppointment, setEditingAppointment] =
    useState<Appointment | null>(null)

  const isAdmin =
    activeDomain?.roles?.includes('DOMAIN_ADMIN') ||
    activeDomain?.roles?.includes('DOMAIN_CHIEF_ADMIN') ||
    activeDomain?.roles?.includes('SECURITY_PERSONNEL')

  useEffect(() => {
    loadAppointments()
  }, [currentTab])

  const loadAppointments = async () => {
    setLoading(true)
    setError(null)

    try {
      let data: Appointment[]

      switch (currentTab) {
        case 'all':
          data = await appointmentService.getAllAppointments()
          break
        case 'my':
          data = await appointmentService.getMyAppointments()
          break
        case 'active':
          data = await appointmentService.getAppointmentsByStatus(
            AppointmentStatus.ACTIVE
          )
          break
        case 'current':
          data = await appointmentService.getAppointmentsByStatus(
            AppointmentStatus.CURRENT
          )
          break
        case 'used':
          data = await appointmentService.getAppointmentsByStatus(
            AppointmentStatus.USED
          )
          break
        default:
          data = []
      }

      setAppointments(data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAppointment = async (request: CreateAppointmentRequest) => {
    try {
      await appointmentService.createAppointment(request)
      setCreateDialogOpen(false)
      loadAppointments() // Reload the list
    } catch (err: any) {
      throw err // Let the dialog handle the error
    }
  }

  const handleViewAppointment = (appointment: Appointment) => {
    setSelectedAppointmentId(appointment.id)
    setDetailDialogOpen(true)
  }

  const handleEditAppointment = (appointment: Appointment) => {
    setEditingAppointment(appointment)
    setDetailDialogOpen(false)
    setCreateDialogOpen(true)
  }

  const handleCancelAppointment = async (appointmentId: string) => {
    try {
      await appointmentService.cancelAppointment(appointmentId)
      loadAppointments() // Reload the list
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to cancel appointment')
    }
  }

  const handleTabChange = (
    _event: React.SyntheticEvent,
    newValue: TabValue
  ) => {
    setCurrentTab(newValue)
  }

  const handleCreateDialogClose = () => {
    setCreateDialogOpen(false)
    setEditingAppointment(null)
  }

  const handleBackToDashboard = () => {
    navigate('/')
  }

  // Get user role label
  const userRole = activeDomain?.roles?.[0] || 'USER'
  const roleLabel = getUserRoleLabel(userRole)

  return (
    <ModernLayout>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Welcome Header */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            mb: 3,
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: 'white',
            borderRadius: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Avatar
              sx={{
                width: 80,
                height: 80,
                bgcolor: 'rgba(255,255,255,0.2)',
                fontSize: '2rem',
              }}
            >
              <CalendarMonth fontSize="large" />
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h3" sx={{ fontWeight: 600, mb: 1 }}>
                Appointments
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <Typography variant="body1" sx={{ opacity: 0.9 }}>
                  Manage visitor appointments and access codes
                </Typography>
                {activeDomain && (
                  <Chip
                    icon={<Badge />}
                    label={roleLabel}
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.2)',
                      color: 'white',
                      fontWeight: 600,
                    }}
                  />
                )}
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="outlined"
                startIcon={<ArrowBack />}
                onClick={handleBackToDashboard}
                sx={{
                  borderColor: 'white',
                  color: 'white',
                  '&:hover': {
                    borderColor: 'white',
                    bgcolor: 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                Back to Dashboard
              </Button>
            </Box>
          </Box>
        </Paper>

        {/* Action Buttons */}
        <Box
          sx={{
            mb: 3,
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 1,
          }}
        >
          <Button
            variant="outlined"
            startIcon={<RefreshOutlined />}
            onClick={loadAppointments}
            disabled={loading}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<AddOutlined />}
            onClick={() => setCreateDialogOpen(true)}
          >
            New Appointment
          </Button>
        </Box>

        {/* Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={currentTab} onChange={handleTabChange}>
            <Tab label="My Appointments" value="my" />
            {isAdmin && <Tab label="All Appointments" value="all" />}
            <Tab label="Active" value="active" />
            <Tab label="Current" value="current" />
            <Tab label="Used" value="used" />
          </Tabs>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Appointment List */}
        <AppointmentList
          appointments={appointments}
          loading={loading}
          error={null}
          onView={handleViewAppointment}
          onEdit={handleEditAppointment}
          onCancel={handleCancelAppointment}
          showHostColumn={currentTab === 'all'}
        />

        {/* Create/Edit Dialog */}
        <CreateAppointmentDialog
          open={createDialogOpen}
          onClose={handleCreateDialogClose}
          onSubmit={handleCreateAppointment}
          editingAppointment={editingAppointment}
        />

        {/* Detail Dialog */}
        <AppointmentDetailDialog
          open={detailDialogOpen}
          onClose={() => {
            setDetailDialogOpen(false)
            setSelectedAppointmentId(null)
          }}
          appointmentId={selectedAppointmentId}
          onEdit={handleEditAppointment}
          onCancel={handleCancelAppointment}
        />
      </Container>
    </ModernLayout>
  )
}
