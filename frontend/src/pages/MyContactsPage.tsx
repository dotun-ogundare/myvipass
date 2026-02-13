import { useState, useEffect } from 'react'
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
  TableSortLabel,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Tooltip,
  InputAdornment,
  alpha,
  useTheme,
  Checkbox,
} from '@mui/material'
import {
  EditOutlined,
  DeleteOutlined,
  RefreshOutlined,
  PersonOutlined,
  EmailOutlined,
  PhoneOutlined,
  SearchOutlined,
  ContactsOutlined,
  AddOutlined,
} from '@mui/icons-material'
import { ModernLayout } from '../components/ModernLayout'
import { contactService } from '../services/contactService'
import type { ContactResponse, UpdateContactRequest } from '../types'

type SortField = 'contactName' | 'nickname' | 'email' | 'phone' | 'gender'
type SortDirection = 'asc' | 'desc'

export default function MyContactsPage() {
  const theme = useTheme()
  const [contacts, setContacts] = useState<ContactResponse[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editingContact, setEditingContact] = useState<ContactResponse | null>(
    null,
  )
  const [editForm, setEditForm] = useState<UpdateContactRequest>({})
  const [saving, setSaving] = useState(false)

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingContact, setDeletingContact] =
    useState<ContactResponse | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Create dialog state
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [createForm, setCreateForm] = useState<UpdateContactRequest>({
    contactName: '',
    email: '',
    phone: '',
    gender: '',
    nickname: '',
  })
  const [creating, setCreating] = useState(false)

  // Sort state
  const [sortField, setSortField] = useState<SortField>('contactName')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')

  // Selection state for bulk actions
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false)
  const [bulkDeleting, setBulkDeleting] = useState(false)

  useEffect(() => {
    loadContacts()
  }, [])

  const loadContacts = async () => {
    setLoading(true)
    setError(null)
    setSelectedIds(new Set()) // Clear selection on reload

    try {
      const data = await contactService.getMyContacts()
      setContacts(data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load contacts')
    } finally {
      setLoading(false)
    }
  }

  const handleEditClick = (contact: ContactResponse) => {
    setEditingContact(contact)
    setEditForm({
      contactName: contact.contactName,
      email: contact.email || '',
      phone: contact.phone || '',
      gender: contact.gender || '',
      nickname: contact.nickname || '',
    })
    setEditDialogOpen(true)
  }

  const handleEditSave = async () => {
    if (!editingContact) return

    setSaving(true)
    setError(null)

    try {
      await contactService.updateContact(editingContact.id, editForm)
      setSuccess('Contact updated successfully')
      setEditDialogOpen(false)
      setEditingContact(null)
      loadContacts()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update contact')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteClick = (contact: ContactResponse) => {
    setDeletingContact(contact)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!deletingContact) return

    setDeleting(true)
    setError(null)

    try {
      await contactService.removeContact(deletingContact.id)
      setSuccess('Contact removed from your list')
      setDeleteDialogOpen(false)
      setDeletingContact(null)
      loadContacts()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to remove contact')
    } finally {
      setDeleting(false)
    }
  }

  const handleCreateClick = () => {
    setCreateForm({
      contactName: '',
      email: '',
      phone: '',
      gender: '',
      nickname: '',
    })
    setCreateDialogOpen(true)
  }

  const handleCreateSave = async () => {
    if (!createForm.contactName?.trim()) return
    if (!createForm.email?.trim() && !createForm.phone?.trim()) {
      setError('Please provide at least an email or phone number')
      return
    }

    setCreating(true)
    setError(null)

    try {
      await contactService.createContact(createForm)
      setSuccess('Contact created successfully')
      setCreateDialogOpen(false)
      loadContacts()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create contact')
    } finally {
      setCreating(false)
    }
  }

  // Filter contacts by search term
  const filteredContacts = contacts.filter((contact) => {
    const term = searchTerm.toLowerCase()
    return (
      contact.contactName.toLowerCase().includes(term) ||
      (contact.email?.toLowerCase().includes(term) ?? false) ||
      (contact.phone?.toLowerCase().includes(term) ?? false) ||
      (contact.nickname?.toLowerCase().includes(term) ?? false)
    )
  })

  // Sort contacts
  const sortedContacts = [...filteredContacts].sort((a, b) => {
    let aValue: string | number = ''
    let bValue: string | number = ''

    switch (sortField) {
      case 'contactName':
        aValue = a.contactName.toLowerCase()
        bValue = b.contactName.toLowerCase()
        break
      case 'nickname':
        aValue = (a.nickname || '').toLowerCase()
        bValue = (b.nickname || '').toLowerCase()
        break
      case 'email':
        aValue = (a.email || '').toLowerCase()
        bValue = (b.email || '').toLowerCase()
        break
      case 'phone':
        aValue = (a.phone || '').toLowerCase()
        bValue = (b.phone || '').toLowerCase()
        break
      case 'gender':
        aValue = (a.gender || '').toLowerCase()
        bValue = (b.gender || '').toLowerCase()
        break
    }

    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  // Selection handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(sortedContacts.map((c) => c.id)))
    } else {
      setSelectedIds(new Set())
    }
  }

  const handleSelectOne = (contactId: number, checked: boolean) => {
    const newSelected = new Set(selectedIds)
    if (checked) {
      newSelected.add(contactId)
    } else {
      newSelected.delete(contactId)
    }
    setSelectedIds(newSelected)
  }

  const handleBulkDeleteClick = () => {
    setBulkDeleteDialogOpen(true)
  }

  const handleBulkDeleteConfirm = async () => {
    if (selectedIds.size === 0) return

    setBulkDeleting(true)
    setError(null)

    try {
      await contactService.removeContacts(Array.from(selectedIds))
      setSuccess(`${selectedIds.size} contact(s) removed from your list`)
      setBulkDeleteDialogOpen(false)
      setSelectedIds(new Set())
      loadContacts()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to remove contacts')
    } finally {
      setBulkDeleting(false)
    }
  }

  const isAllSelected =
    sortedContacts.length > 0 && selectedIds.size === sortedContacts.length
  const isIndeterminate =
    selectedIds.size > 0 && selectedIds.size < sortedContacts.length

  return (
    <ModernLayout>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 4,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ContactsOutlined sx={{ fontSize: 40, color: 'primary.main' }} />
            <Box>
              <Typography variant="h4" fontWeight={600}>
                My Contacts
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage your saved visitor contacts across all domains
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {selectedIds.size > 0 && (
              <Button
                variant="contained"
                color="error"
                startIcon={<DeleteOutlined />}
                onClick={handleBulkDeleteClick}
              >
                Delete ({selectedIds.size})
              </Button>
            )}
            <Button
              variant="contained"
              startIcon={<AddOutlined />}
              onClick={handleCreateClick}
            >
              New Contact
            </Button>
            <Button
              variant="outlined"
              startIcon={<RefreshOutlined />}
              onClick={loadContacts}
              disabled={loading}
            >
              Refresh
            </Button>
          </Box>
        </Box>

        {/* Alerts */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert
            severity="success"
            sx={{ mb: 3 }}
            onClose={() => setSuccess(null)}
          >
            {success}
          </Alert>
        )}

        {/* Search */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <TextField
            fullWidth
            placeholder="Search contacts by name, email, phone, or nickname..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchOutlined color="action" />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              },
            }}
          />
        </Paper>

        {/* Contacts Table */}
        <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : filteredContacts.length === 0 ? (
            <Box sx={{ textAlign: 'center', p: 6 }}>
              <PersonOutlined
                sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }}
              />
              <Typography variant="h6" color="text.secondary">
                {searchTerm
                  ? 'No contacts match your search'
                  : 'No contacts yet'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Create contacts directly or save them when creating appointments
              </Typography>
              {!searchTerm && (
                <Button
                  variant="contained"
                  startIcon={<AddOutlined />}
                  onClick={handleCreateClick}
                >
                  Add Your First Contact
                </Button>
              )}
            </Box>
          ) : (
            <Table>
              <TableHead>
                <TableRow
                  sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={isAllSelected}
                      indeterminate={isIndeterminate}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    <TableSortLabel
                      active={sortField === 'contactName'}
                      direction={
                        sortField === 'contactName' ? sortDirection : 'asc'
                      }
                      onClick={() => handleSort('contactName')}
                    >
                      Name
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    <TableSortLabel
                      active={sortField === 'nickname'}
                      direction={
                        sortField === 'nickname' ? sortDirection : 'asc'
                      }
                      onClick={() => handleSort('nickname')}
                    >
                      Nickname
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    <TableSortLabel
                      active={sortField === 'email'}
                      direction={sortField === 'email' ? sortDirection : 'asc'}
                      onClick={() => handleSort('email')}
                    >
                      Email
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    <TableSortLabel
                      active={sortField === 'phone'}
                      direction={sortField === 'phone' ? sortDirection : 'asc'}
                      onClick={() => handleSort('phone')}
                    >
                      Phone
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    <TableSortLabel
                      active={sortField === 'gender'}
                      direction={sortField === 'gender' ? sortDirection : 'asc'}
                      onClick={() => handleSort('gender')}
                    >
                      Gender
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="right">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedContacts.map((contact) => (
                  <TableRow
                    key={contact.id}
                    hover
                    selected={selectedIds.has(contact.id)}
                    sx={{ '&:last-child td': { border: 0 } }}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selectedIds.has(contact.id)}
                        onChange={(e) =>
                          handleSelectOne(contact.id, e.target.checked)
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        <PersonOutlined fontSize="small" color="primary" />
                        <Typography fontWeight={500}>
                          {contact.contactName}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      {contact.nickname ? (
                        <Chip
                          label={contact.nickname}
                          size="small"
                          variant="outlined"
                          color="primary"
                        />
                      ) : (
                        <Typography color="text.disabled">-</Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {contact.email ? (
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                          }}
                        >
                          <EmailOutlined fontSize="small" color="action" />
                          <Typography variant="body2">
                            {contact.email}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography color="text.disabled">-</Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {contact.phone ? (
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                          }}
                        >
                          <PhoneOutlined fontSize="small" color="action" />
                          <Typography variant="body2">
                            {contact.phone}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography color="text.disabled">-</Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {contact.gender ? (
                        <Chip
                          label={contact.gender}
                          size="small"
                          color={
                            contact.gender === 'MALE' ? 'info' : 'secondary'
                          }
                        />
                      ) : (
                        <Typography color="text.disabled">-</Typography>
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit contact">
                        <IconButton
                          size="small"
                          onClick={() => handleEditClick(contact)}
                          sx={{ color: 'primary.main' }}
                        >
                          <EditOutlined fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Remove from my list">
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteClick(contact)}
                          sx={{ color: 'error.main' }}
                        >
                          <DeleteOutlined fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TableContainer>

        {/* Stats */}
        {!loading && contacts.length > 0 && (
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <Typography variant="body2" color="text.secondary">
              Showing {sortedContacts.length} of {contacts.length} contacts
            </Typography>
          </Box>
        )}
      </Container>

      {/* Edit Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={() => !saving && setEditDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <EditOutlined color="primary" />
            Edit Contact
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="Name"
              fullWidth
              value={editForm.contactName || ''}
              onChange={(e) =>
                setEditForm({ ...editForm, contactName: e.target.value })
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Nickname"
              fullWidth
              value={editForm.nickname || ''}
              onChange={(e) =>
                setEditForm({ ...editForm, nickname: e.target.value })
              }
              helperText="Your personal name for this contact (only visible to you)"
            />
            <TextField
              label="Email"
              type="email"
              fullWidth
              value={editForm.email || ''}
              onChange={(e) =>
                setEditForm({ ...editForm, email: e.target.value })
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Phone"
              fullWidth
              value={editForm.phone || ''}
              onChange={(e) =>
                setEditForm({ ...editForm, phone: e.target.value })
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <FormControl fullWidth>
              <InputLabel>Gender</InputLabel>
              <Select
                value={editForm.gender || ''}
                onChange={(e) =>
                  setEditForm({ ...editForm, gender: e.target.value })
                }
                label="Gender"
              >
                <MenuItem value="">Not specified</MenuItem>
                <MenuItem value="MALE">Male</MenuItem>
                <MenuItem value="FEMALE">Female</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setEditDialogOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleEditSave}
            disabled={saving || !editForm.contactName?.trim()}
          >
            {saving ? <CircularProgress size={24} /> : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => !deleting && setDeleteDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <DeleteOutlined color="error" />
            Remove Contact
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to remove{' '}
            <strong>
              {deletingContact?.contactName}
              {deletingContact?.nickname && ` (${deletingContact.nickname})`}
            </strong>{' '}
            from your contacts?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteConfirm}
            disabled={deleting}
          >
            {deleting ? <CircularProgress size={24} /> : 'Remove'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Bulk Delete Confirmation Dialog */}
      <Dialog
        open={bulkDeleteDialogOpen}
        onClose={() => !bulkDeleting && setBulkDeleteDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <DeleteOutlined color="error" />
            Remove Multiple Contacts
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to remove{' '}
            <strong>{selectedIds.size} contact(s)</strong> from your list?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setBulkDeleteDialogOpen(false)}
            disabled={bulkDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleBulkDeleteConfirm}
            disabled={bulkDeleting}
          >
            {bulkDeleting ? <CircularProgress size={24} /> : 'Remove All'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Contact Dialog */}
      <Dialog
        open={createDialogOpen}
        onClose={() => !creating && setCreateDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AddOutlined color="primary" />
            New Contact
          </Box>
        </DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 3, mt: 1 }}>
            Enter at least a name and either an email or phone number.
          </Alert>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Name"
              fullWidth
              required
              value={createForm.contactName || ''}
              onChange={(e) =>
                setCreateForm({ ...createForm, contactName: e.target.value })
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Nickname"
              fullWidth
              value={createForm.nickname || ''}
              onChange={(e) =>
                setCreateForm({ ...createForm, nickname: e.target.value })
              }
              helperText="Your personal name for this contact (only visible to you)"
            />
            <TextField
              label="Email"
              type="email"
              fullWidth
              value={createForm.email || ''}
              onChange={(e) =>
                setCreateForm({ ...createForm, email: e.target.value })
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Phone"
              fullWidth
              value={createForm.phone || ''}
              onChange={(e) =>
                setCreateForm({ ...createForm, phone: e.target.value })
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <FormControl fullWidth>
              <InputLabel>Gender</InputLabel>
              <Select
                value={createForm.gender || ''}
                onChange={(e) =>
                  setCreateForm({ ...createForm, gender: e.target.value })
                }
                label="Gender"
              >
                <MenuItem value="">Not specified</MenuItem>
                <MenuItem value="MALE">Male</MenuItem>
                <MenuItem value="FEMALE">Female</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setCreateDialogOpen(false)}
            disabled={creating}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateSave}
            disabled={
              creating ||
              !createForm.contactName?.trim() ||
              (!createForm.email?.trim() && !createForm.phone?.trim())
            }
          >
            {creating ? <CircularProgress size={24} /> : 'Create Contact'}
          </Button>
        </DialogActions>
      </Dialog>
    </ModernLayout>
  )
}
