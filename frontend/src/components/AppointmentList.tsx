import { useState } from 'react'
import {
  Box,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  Chip,
  IconButton,
  Tooltip,
  Typography,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
} from '@mui/material'
import {
  VisibilityOutlined,
  EditOutlined,
  CancelOutlined,
  SearchOutlined,
  FilterListOutlined,
  CheckCircleOutlined,
} from '@mui/icons-material'
import { format } from 'date-fns'
import type { Appointment } from '../types'
import { AppointmentStatus } from '../types'

interface AppointmentListProps {
  appointments: Appointment[]
  loading?: boolean
  error?: string | null
  onView: (appointment: Appointment) => void
  onEdit?: (appointment: Appointment) => void
  onCancel?: (appointmentId: string) => void
}

type SortField = 'visitorName' | 'appointmentStart' | 'purpose' | 'status'
type SortOrder = 'asc' | 'desc'

export default function AppointmentList({
  appointments,
  loading = false,
  error = null,
  onView,
  onEdit,
  onCancel,
}: AppointmentListProps) {
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'ALL'>(
    'ALL'
  )
  const [sortField, setSortField] = useState<SortField>('appointmentStart')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleSort = (field: SortField) => {
    const isAsc = sortField === field && sortOrder === 'asc'
    setSortOrder(isAsc ? 'desc' : 'asc')
    setSortField(field)
    setPage(0)
  }

  const handleCancelAppointment = async (
    appointmentId: string,
    event: React.MouseEvent
  ) => {
    event.stopPropagation()

    if (!confirm('Are you sure you want to cancel this appointment?')) return

    if (onCancel) {
      onCancel(appointmentId)
    }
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

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM dd, yyyy')
  }

  const formatTimeRange = (startDateString: string, endDateString: string) => {
    const startTime = format(new Date(startDateString), 'h:mma')
    const endTime = format(new Date(endDateString), 'h:mma')
    return `${startTime} - ${endTime}`
  }

  // Get status display info
  const getStatusDisplay = (status: AppointmentStatus) => {
    if (status === AppointmentStatus.CURRENT) {
      return {
        label: 'CHECKED IN',
        color: 'success' as const,
        icon: <CheckCircleOutlined sx={{ fontSize: '0.875rem', mr: 0.5 }} />,
      }
    }
    return {
      label: status,
      color: getStatusColor(status),
      icon: null,
    }
  }

  // Filter appointments
  const filteredAppointments = appointments.filter((appointment) => {
    // Status filter
    if (statusFilter !== 'ALL' && appointment.status !== statusFilter) {
      return false
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return (
        appointment.visitorName.toLowerCase().includes(query) ||
        (appointment.visitorEmail &&
          appointment.visitorEmail.toLowerCase().includes(query)) ||
        (appointment.purpose &&
          appointment.purpose.toLowerCase().includes(query)) ||
        (appointment.visitorPhone &&
          appointment.visitorPhone.toLowerCase().includes(query))
      )
    }

    return true
  })

  // Sort appointments
  const sortedAppointments = [...filteredAppointments].sort((a, b) => {
    let aValue: string | Date
    let bValue: string | Date

    switch (sortField) {
      case 'visitorName':
        aValue = a.visitorName.toLowerCase()
        bValue = b.visitorName.toLowerCase()
        break
      case 'appointmentStart':
        aValue = new Date(a.appointmentStart)
        bValue = new Date(b.appointmentStart)
        break
      case 'purpose':
        aValue = (a.purpose || '').toLowerCase()
        bValue = (b.purpose || '').toLowerCase()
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

  // Paginate appointments
  const paginatedAppointments = sortedAppointments.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  )

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error}
      </Alert>
    )
  }

  return (
    <Card>
      {/* Filters */}
      <Box sx={{ p: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Search by visitor, email, phone, or purpose..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value)
            setPage(0)
          }}
          size="small"
          sx={{ flexGrow: 1, minWidth: 250 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchOutlined />
              </InputAdornment>
            ),
          }}
        />

        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as AppointmentStatus | 'ALL')
              setPage(0)
            }}
            label="Status"
            startAdornment={
              <InputAdornment position="start">
                <FilterListOutlined fontSize="small" />
              </InputAdornment>
            }
          >
            <MenuItem value="ALL">All Statuses</MenuItem>
            <MenuItem value={AppointmentStatus.ACTIVE}>Active</MenuItem>
            <MenuItem value={AppointmentStatus.CURRENT}>Checked In</MenuItem>
            <MenuItem value={AppointmentStatus.USED}>Used</MenuItem>
            <MenuItem value={AppointmentStatus.EXPIRED}>Expired</MenuItem>
            <MenuItem value={AppointmentStatus.CANCELED}>Cancelled</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Table */}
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
                  Access Status
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={sortField === 'visitorName'}
                  direction={sortField === 'visitorName' ? sortOrder : 'asc'}
                  onClick={() => handleSort('visitorName')}
                >
                  Visitor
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
                  Date & Time
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={sortField === 'purpose'}
                  direction={sortField === 'purpose' ? sortOrder : 'asc'}
                  onClick={() => handleSort('purpose')}
                >
                  Purpose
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
                    {searchQuery || statusFilter !== 'ALL'
                      ? 'No appointments found matching your filters'
                      : 'No appointments yet'}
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
                    onClick={() => onView(appointment)}
                  >
                    {/* Access Status - First Column */}
                    <TableCell>
                      <Box>
                        <Chip
                          icon={statusDisplay.icon || undefined}
                          label={statusDisplay.label}
                          color={statusDisplay.color}
                          size="small"
                          sx={
                            appointment.status === AppointmentStatus.CURRENT
                              ? {
                                  bgcolor: 'rgba(34, 197, 94, 0.12)',
                                  color: '#16a34a',
                                  fontWeight: 600,
                                  '& .MuiChip-icon': {
                                    color: '#16a34a',
                                  },
                                }
                              : {}
                          }
                        />
                      </Box>
                    </TableCell>

                    {/* Visitor - Second Column */}
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {appointment.visitorName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {appointment.visitorEmail}
                        </Typography>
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

                    {/* Date & Time */}
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(appointment.appointmentStart)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatTimeRange(
                          appointment.appointmentStart,
                          appointment.appointmentEnd
                        )}
                      </Typography>
                    </TableCell>

                    {/* Purpose */}
                    <TableCell>
                      <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                        {appointment.purpose}
                      </Typography>
                    </TableCell>

                    {/* Actions */}
                    <TableCell align="right">
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'flex-end',
                          gap: 0.5,
                        }}
                      >
                        <Tooltip title="View Details">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation()
                              onView(appointment)
                            }}
                          >
                            <VisibilityOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        {appointment.status === AppointmentStatus.ACTIVE &&
                          onEdit && (
                            <Tooltip title="Edit">
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  onEdit(appointment)
                                }}
                              >
                                <EditOutlined fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}

                        {appointment.status === AppointmentStatus.ACTIVE &&
                          onCancel && (
                            <Tooltip title="Cancel">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={(e) =>
                                  handleCancelAppointment(appointment.id, e)
                                }
                              >
                                <CancelOutlined fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                      </Box>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      {!loading && sortedAppointments.length > 0 && (
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={sortedAppointments.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      )}
    </Card>
  )
}
