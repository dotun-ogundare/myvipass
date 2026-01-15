import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Container,
  Typography,
  Paper,
  Avatar,
  Chip,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  TextField,
  InputAdornment,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
} from '@mui/material'
import {
  Security,
  Badge,
  ArrowBack,
  SearchOutlined,
  VisibilityOutlined,
  CalendarToday,
  NavigateBefore,
  NavigateNext,
  QrCodeScanner,
} from '@mui/icons-material'
import { format, parseISO, startOfDay, endOfDay } from 'date-fns'
import { Layout } from '../components/Layout'
import { useAuth } from '../contexts/AuthContext'
import type { Appointment } from '../types'
import { AppointmentStatus } from '../types'
import { appointmentService } from '../services/appointmentService'
import SecurityAppointmentDetailDialog from '../components/SecurityAppointmentDetailDialog'

type SortField = 'visitorName' | 'hostName' | 'appointmentStart' | 'status'
type SortOrder = 'asc' | 'desc'

export default function SecurityDashboard() {
  const navigate = useNavigate()
  const { activeDomain } = useAuth()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDate, setSelectedDate] = useState<string>(
    format(new Date(), 'yyyy-MM-dd')
  )
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(25)
  const [sortField, setSortField] = useState<SortField>('appointmentStart')
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc')
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<
    string | null
  >(null)

  useEffect(() => {
    loadAppointments()
  }, [selectedDate])

  const loadAppointments = async () => {
    setLoading(true)
    setError(null)

    try {
      // Get all appointments for the domain
      const data = await appointmentService.getAllAppointments()

      // Filter by selected date (appointments that overlap with the selected day)
      const dayStart = startOfDay(parseISO(selectedDate))
      const dayEnd = endOfDay(parseISO(selectedDate))

      const filtered = data.filter((appointment) => {
        const appointmentStart = parseISO(appointment.appointmentStart)
        const appointmentEnd = parseISO(appointment.appointmentEnd)

        // Include if appointment overlaps with selected day
        return appointmentStart <= dayEnd && appointmentEnd >= dayStart
      })

      setAppointments(filtered)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }

  const handleSort = (field: SortField) => {
    const isAsc = sortField === field && sortOrder === 'asc'
    setSortOrder(isAsc ? 'desc' : 'asc')
    setSortField(field)
    setPage(0)
  }

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleViewDetails = (appointment: Appointment) => {
    setSelectedAppointmentId(appointment.id)
    setDetailDialogOpen(true)
  }

  const handlePreviousDay = () => {
    const current = parseISO(selectedDate)
    const previous = new Date(current)
    previous.setDate(previous.getDate() - 1)
    setSelectedDate(format(previous, 'yyyy-MM-dd'))
    setPage(0)
  }

  const handleNextDay = () => {
    const current = parseISO(selectedDate)
    const next = new Date(current)
    next.setDate(next.getDate() + 1)
    setSelectedDate(format(next, 'yyyy-MM-dd'))
    setPage(0)
  }

  const handleToday = () => {
    setSelectedDate(format(new Date(), 'yyyy-MM-dd'))
    setPage(0)
  }

  const getStatusColor = (
    status: AppointmentStatus
  ): 'default' | 'primary' | 'success' | 'warning' | 'error' => {
    switch (status) {
      case AppointmentStatus.ACTIVE:
        return 'primary'
      case AppointmentStatus.CURRENT:
        return 'success'
      case AppointmentStatus.USED:
        return 'default'
      case AppointmentStatus.EXPIRED:
        return 'warning'
      case AppointmentStatus.CANCELED:
        return 'error'
      default:
        return 'default'
    }
  }

  // Filter and sort appointments
  const filteredAppointments = appointments.filter((appointment) => {
    if (!searchQuery) return true

    const query = searchQuery.toLowerCase()
    return (
      appointment.visitorName.toLowerCase().includes(query) ||
      appointment.hostName.toLowerCase().includes(query) ||
      (appointment.visitorEmail &&
        appointment.visitorEmail.toLowerCase().includes(query)) ||
      (appointment.purpose && appointment.purpose.toLowerCase().includes(query))
    )
  })

  const sortedAppointments = [...filteredAppointments].sort((a, b) => {
    let aValue: string | Date
    let bValue: string | Date

    switch (sortField) {
      case 'visitorName':
        aValue = a.visitorName.toLowerCase()
        bValue = b.visitorName.toLowerCase()
        break
      case 'hostName':
        aValue = a.hostName.toLowerCase()
        bValue = b.hostName.toLowerCase()
        break
      case 'appointmentStart':
        aValue = new Date(a.appointmentStart)
        bValue = new Date(b.appointmentStart)
        break
      case 'status':
        aValue = a.status.toLowerCase()
        bValue = b.status.toLowerCase()
        break
      default:
        return 0
    }

    if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1
    if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1
    return 0
  })

  const paginatedAppointments = sortedAppointments.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  )

  return (
    <Layout>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Welcome Header */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            mb: 3,
            background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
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
              <Security fontSize="large" />
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h3" sx={{ fontWeight: 600, mb: 1 }}>
                Security Control
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <Typography variant="body1" sx={{ opacity: 0.9 }}>
                  Visitor appointments and access management
                </Typography>
                {activeDomain && (
                  <Chip
                    icon={<Badge />}
                    label="SECURITY"
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.2)',
                      color: 'white',
                      fontWeight: 600,
                    }}
                  />
                )}
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<QrCodeScanner />}
                onClick={() => navigate('/check-in')}
                sx={{
                  bgcolor: 'rgba(16, 185, 129, 1)',
                  '&:hover': {
                    bgcolor: 'rgba(16, 185, 129, 0.9)',
                  },
                  fontWeight: 600,
                  px: 3,
                }}
              >
                Check In Visitor
              </Button>
              <Button
                variant="outlined"
                startIcon={<ArrowBack />}
                onClick={() => navigate('/')}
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

        {/* Date Navigation */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconButton onClick={handlePreviousDay} size="small">
                <NavigateBefore />
              </IconButton>
              <TextField
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value)
                  setPage(0)
                }}
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarToday fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ width: 200 }}
              />
              <IconButton onClick={handleNextDay} size="small">
                <NavigateNext />
              </IconButton>
              <Button variant="outlined" size="small" onClick={handleToday}>
                Today
              </Button>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Showing {sortedAppointments.length} appointment
              {sortedAppointments.length !== 1 ? 's' : ''} for{' '}
              {format(parseISO(selectedDate), 'MMMM dd, yyyy')}
            </Typography>
          </Box>
        </Paper>

        {/* Search */}
        <Box sx={{ mb: 3 }}>
          <TextField
            fullWidth
            placeholder="Search by visitor name, host, email, or purpose..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value.toLowerCase())
              setPage(0)
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchOutlined />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Appointments Table */}
        <Paper>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <TableSortLabel
                      active={sortField === 'visitorName'}
                      direction={
                        sortField === 'visitorName' ? sortOrder : 'asc'
                      }
                      onClick={() => handleSort('visitorName')}
                    >
                      Visitor Name
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortField === 'hostName'}
                      direction={sortField === 'hostName' ? sortOrder : 'asc'}
                      onClick={() => handleSort('hostName')}
                    >
                      Invited By
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortField === 'appointmentStart'}
                      direction={
                        sortField === 'appointmentStart' ? sortOrder : 'asc'
                      }
                      onClick={() => handleSort('appointmentStart')}
                    >
                      Time
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortField === 'status'}
                      direction={sortField === 'status' ? sortOrder : 'asc'}
                      onClick={() => handleSort('status')}
                    >
                      Status
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <CircularProgress size={40} />
                    </TableCell>
                  </TableRow>
                ) : paginatedAppointments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">
                        {searchQuery
                          ? 'No appointments found matching your search'
                          : 'No appointments scheduled for this date'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedAppointments.map((appointment) => (
                    <TableRow
                      key={appointment.id}
                      hover
                      sx={{ cursor: 'pointer' }}
                      onClick={() => handleViewDetails(appointment)}
                    >
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {appointment.visitorName}
                          </Typography>
                          {appointment.visitorEmail && (
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {appointment.visitorEmail}
                            </Typography>
                          )}
                          {appointment.visitorPhone && (
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              display="block"
                            >
                              {appointment.visitorPhone}
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {appointment.hostName}
                          </Typography>
                          {appointment.hostPosition && (
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {appointment.hostPosition}
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {format(
                            parseISO(appointment.appointmentStart),
                            'HH:mm'
                          )}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          to{' '}
                          {format(
                            parseISO(appointment.appointmentEnd),
                            'HH:mm'
                          )}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={appointment.status}
                          color={getStatusColor(appointment.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="View Details">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleViewDetails(appointment)
                            }}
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

          {!loading && sortedAppointments.length > 0 && (
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              component="div"
              count={sortedAppointments.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          )}
        </Paper>

        {/* Detail Dialog */}
        <SecurityAppointmentDetailDialog
          open={detailDialogOpen}
          onClose={() => {
            setDetailDialogOpen(false)
            setSelectedAppointmentId(null)
          }}
          appointmentId={selectedAppointmentId}
        />
      </Container>
    </Layout>
  )
}
