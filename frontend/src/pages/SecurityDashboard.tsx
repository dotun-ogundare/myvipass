import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Typography,
  Paper,
  Chip,
  Button,
  Card,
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
  Business,
  SearchOutlined,
  VisibilityOutlined,
  CalendarToday,
  NavigateBefore,
  NavigateNext,
  QrCodeScanner,
  NotificationsOutlined,
  CheckCircleOutlined,
} from '@mui/icons-material'
import { format, parseISO, startOfDay, endOfDay } from 'date-fns'
import { ModernLayout } from '../components/ModernLayout'
import { useAuth } from '../contexts/AuthContext'
import { useDomain } from '../hooks/useDomains'
import type { Appointment } from '../types'
import { AppointmentStatus } from '../types'
import { appointmentService } from '../services/appointmentService'
import SecurityAppointmentDetailDialog from '../components/SecurityAppointmentDetailDialog'
import { getRoleFullTitle } from '../utils/roleDisplayUtils'

type SortField = 'visitorName' | 'hostName' | 'appointmentStart' | 'status'
type SortOrder = 'asc' | 'desc'

export default function SecurityDashboard() {
  const navigate = useNavigate()
  const { activeDomain } = useAuth()
  const { data: domainData } = useDomain(activeDomain?.domainId || 0)
  const domain = domainData?.data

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

  const getStatusDisplay = (status: AppointmentStatus) => {
    if (status === AppointmentStatus.CURRENT) {
      return {
        label: 'CHECKED IN',
        color: 'success' as const,
        icon: <CheckCircleOutlined sx={{ fontSize: '0.875rem', mr: 0.5 }} />,
        customSx: {
          bgcolor: 'rgba(34, 197, 94, 0.12)',
          color: '#16a34a',
          fontWeight: 600,
          '& .MuiChip-icon': {
            color: '#16a34a',
          },
        },
      }
    }

    const colorMap: Record<
      AppointmentStatus,
      'default' | 'primary' | 'success' | 'warning' | 'error'
    > = {
      [AppointmentStatus.ACTIVE]: 'primary',
      [AppointmentStatus.CURRENT]: 'success',
      [AppointmentStatus.USED]: 'default',
      [AppointmentStatus.EXPIRED]: 'warning',
      [AppointmentStatus.CANCELED]: 'error',
    }

    return {
      label: status,
      color: colorMap[status] || 'default',
      icon: null,
      customSx: {},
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

  if (!activeDomain) {
    return (
      <ModernLayout>
        <Alert severity="warning">
          No active domain. Please select a domain first.
        </Alert>
      </ModernLayout>
    )
  }

  return (
    <ModernLayout>
      <Box sx={{ p: 3 }}>
        {/* Header with Check In Button - Always show */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: 4,
          }}
        >
          {/* Left Side - Logo, Domain Info */}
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
                bgcolor: domain?.logoUrl ? 'transparent' : 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {domain?.logoUrl ? (
                <img
                  src={
                    domain.logoUrl.startsWith('http')
                      ? domain.logoUrl
                      : `http://localhost:8080/api/v1/uploads${domain.logoUrl}`
                  }
                  alt={domain.name}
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
                  {(domain?.name || activeDomain?.domainName || 'D')
                    .charAt(0)
                    .toUpperCase()}
                </Typography>
              )}
            </Box>

            {/* Domain Name & Type/Status */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography
                variant="h3"
                component="h1"
                sx={{ fontWeight: 700, lineHeight: 1.2 }}
              >
                {domain?.name || activeDomain?.domainName || 'Domain'}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip
                  icon={<Business sx={{ fontSize: '1rem !important' }} />}
                  label={
                    domain?.type
                      ? domain.type
                          .split('_')
                          .map(
                            (word: string) =>
                              word.charAt(0) + word.slice(1).toLowerCase()
                          )
                          .join(' ')
                      : activeDomain?.domainType || 'Organization'
                  }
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

          {/* Right Side - User Role & Check In Button */}
          <Box
            sx={{
              textAlign: 'right',
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              alignItems: 'flex-end',
            }}
          >
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                color: 'primary.main',
                letterSpacing: '0.02em',
              }}
            >
              {getRoleFullTitle(activeDomain?.roles || '', domain?.type)}
            </Typography>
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
                py: 1.5,
                borderRadius: 2,
                textTransform: 'none',
                fontSize: '1rem',
              }}
            >
              Check In Visitor
            </Button>
          </Box>
        </Box>

        {/* Visitor Schedule Section */}
        <Box sx={{ mt: 0 }}>
          {/* Header with title */}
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
              Visitor Schedule
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {sortedAppointments.length} appointment
              {sortedAppointments.length !== 1 ? 's' : ''} for{' '}
              {format(parseISO(selectedDate), 'MMMM dd, yyyy')}
            </Typography>
          </Box>

          {/* Date Navigation & Search */}
          <Paper sx={{ p: 2, mb: 2 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                flexWrap: 'wrap',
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
              <TextField
                placeholder="Search by visitor, host, email, or purpose..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value.toLowerCase())
                  setPage(0)
                }}
                size="small"
                sx={{ minWidth: 300 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlined />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
          </Paper>

          {/* Error Alert */}
          {error && (
            <Alert
              severity="error"
              sx={{ mb: 2 }}
              onClose={() => setError(null)}
            >
              {error}
            </Alert>
          )}

          {/* Appointments Table */}
          <Card>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <TableSortLabel
                        active={sortField === 'status'}
                        direction={sortField === 'status' ? sortOrder : 'asc'}
                        onClick={() => handleSort('status')}
                      >
                        ACCESS STATUS
                      </TableSortLabel>
                    </TableCell>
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
                    paginatedAppointments.map((appointment) => {
                      const statusDisplay = getStatusDisplay(appointment.status)
                      return (
                        <TableRow
                          key={appointment.id}
                          hover
                          sx={{ cursor: 'pointer' }}
                          onClick={() => handleViewDetails(appointment)}
                        >
                          <TableCell>
                            <Chip
                              icon={statusDisplay.icon || undefined}
                              label={statusDisplay.label}
                              color={statusDisplay.color}
                              size="small"
                              sx={statusDisplay.customSx}
                            />
                          </TableCell>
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
                                'MMM dd, yyyy'
                              )}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {format(
                                parseISO(appointment.appointmentStart),
                                'h:mma'
                              )}{' '}
                              -{' '}
                              {format(
                                parseISO(appointment.appointmentEnd),
                                'h:mma'
                              )}
                            </Typography>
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
                      )
                    })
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
          </Card>
        </Box>

        {/* Detail Dialog */}
        <SecurityAppointmentDetailDialog
          open={detailDialogOpen}
          onClose={() => {
            setDetailDialogOpen(false)
            setSelectedAppointmentId(null)
            loadAppointments() // Refresh after closing detail dialog
          }}
          appointmentId={selectedAppointmentId}
        />
      </Box>
    </ModernLayout>
  )
}
