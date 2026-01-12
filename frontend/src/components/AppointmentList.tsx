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
  showHostColumn?: boolean
}

type SortField =
  | 'visitorName'
  | 'hostName'
  | 'appointmentStart'
  | 'purpose'
  | 'status'
type SortOrder = 'asc' | 'desc'

export default function AppointmentList({
  appointments,
  loading = false,
  error = null,
  onView,
  onEdit,
  onCancel,
  showHostColumn = false,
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

  const formatDateTime = (dateString: string) => {
    return format(new Date(dateString), 'MMM dd, yyyy HH:mm')
  }

  const formatTime = (dateString: string) => {
    return format(new Date(dateString), 'HH:mm')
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
          appointment.visitorPhone.toLowerCase().includes(query)) ||
        (showHostColumn && appointment.hostName.toLowerCase().includes(query))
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
      case 'hostName':
        aValue = (a.hostName || '').toLowerCase()
        bValue = (b.hostName || '').toLowerCase()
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
            <MenuItem value={AppointmentStatus.CURRENT}>Current</MenuItem>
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
                  active={sortField === 'visitorName'}
                  direction={sortField === 'visitorName' ? sortOrder : 'asc'}
                  onClick={() => handleSort('visitorName')}
                >
                  Visitor
                </TableSortLabel>
              </TableCell>
              {showHostColumn && (
                <TableCell>
                  <TableSortLabel
                    active={sortField === 'hostName'}
                    direction={sortField === 'hostName' ? sortOrder : 'asc'}
                    onClick={() => handleSort('hostName')}
                  >
                    Host
                  </TableSortLabel>
                </TableCell>
              )}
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
                <TableCell
                  colSpan={showHostColumn ? 6 : 5}
                  align="center"
                  sx={{ py: 4 }}
                >
                  <CircularProgress size={40} />
                </TableCell>
              </TableRow>
            ) : paginatedAppointments.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={showHostColumn ? 6 : 5}
                  align="center"
                  sx={{ py: 4 }}
                >
                  <Typography color="text.secondary">
                    {searchQuery || statusFilter !== 'ALL'
                      ? 'No appointments found matching your filters'
                      : 'No appointments yet'}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginatedAppointments.map((appointment) => (
                <TableRow
                  key={appointment.id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => onView(appointment)}
                >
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

                  {showHostColumn && (
                    <TableCell>
                      <Typography variant="body2">
                        {appointment.hostName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {appointment.hostEmail}
                      </Typography>
                    </TableCell>
                  )}

                  <TableCell>
                    <Typography variant="body2">
                      {formatDateTime(appointment.appointmentStart)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      to {formatTime(appointment.appointmentEnd)}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                      {appointment.purpose}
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
              ))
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
