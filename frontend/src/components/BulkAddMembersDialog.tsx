import { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Box,
  Typography,
  Alert,
  Chip,
  CircularProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import { CheckCircle, Error as ErrorIcon, Info } from '@mui/icons-material'
import {
  membershipService,
  type BulkAddMembersResponse,
} from '../services/membershipService'
import {
  getAvailableRoleOptions,
  getRoleFullTitle,
} from '../utils/roleDisplayUtils'

interface BulkAddMembersDialogProps {
  open: boolean
  onClose: () => void
  domainId: number
  domainName: string
  domainType?: string
  isDomainChiefAdmin?: boolean
  onSuccess: () => void
}

export default function BulkAddMembersDialog({
  open,
  onClose,
  domainId,
  domainName,
  domainType,
  isDomainChiefAdmin = false,
  onSuccess,
}: BulkAddMembersDialogProps) {
  const [emails, setEmails] = useState('')
  const [role, setRole] = useState('DOMAIN_USER')
  const [membershipUnit, setMembershipUnit] = useState('')
  const [membershipPosition, setMembershipPosition] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<BulkAddMembersResponse | null>(null)

  const handleClose = () => {
    if (!loading) {
      setEmails('')
      setRole('DOMAIN_USER')
      setMembershipUnit('')
      setMembershipPosition('')
      setError(null)
      setResult(null)
      onClose()
    }
  }

  const parseEmails = (input: string): string[] => {
    // Split by comma, semicolon, or newline and trim each email
    return input
      .split(/[,;\n]+/)
      .map((email) => email.trim())
      .filter((email) => email.length > 0)
  }

  const handleSubmit = async () => {
    setError(null)
    setResult(null)

    const emailList = parseEmails(emails)
    if (emailList.length === 0) {
      setError('Please enter at least one email address')
      return
    }

    setLoading(true)
    try {
      const response = await membershipService.bulkAddMembersWithSetup({
        emails: emailList,
        domainId,
        role,
        membershipUnit: membershipUnit || undefined,
        membershipPosition: membershipPosition || undefined,
      })

      setResult(response.data)

      if (response.data.successCount > 0) {
        onSuccess()
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add members')
    } finally {
      setLoading(false)
    }
  }

  const emailCount = parseEmails(emails).length

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        Add Multiple Members to{' '}
        <Box
          component="span"
          sx={{ fontWeight: 'bold', color: 'primary.main' }}
        >
          {domainName}
        </Box>
      </DialogTitle>
      <DialogContent>
        {!result ? (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Enter multiple email addresses separated by commas, semicolons, or
              new lines. Each member will receive an individual email to
              complete their account setup.
            </Typography>

            <TextField
              fullWidth
              label="Email Addresses"
              multiline
              rows={4}
              value={emails}
              onChange={(e) => setEmails(e.target.value)}
              placeholder="john@example.com, jane@example.com&#10;mike@example.com"
              margin="normal"
              helperText={
                emailCount > 0
                  ? `${emailCount} email${emailCount !== 1 ? 's' : ''} detected`
                  : 'Enter email addresses separated by commas, semicolons, or new lines'
              }
            />

            <FormControl fullWidth margin="normal">
              <InputLabel>Role for All Members</InputLabel>
              <Select
                value={role}
                label="Role for All Members"
                onChange={(e) => setRole(e.target.value)}
              >
                {getAvailableRoleOptions(domainType, isDomainChiefAdmin).map(
                  (option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ),
                )}
              </Select>
              <FormHelperText>
                {getRoleFullTitle(role, domainType)}
              </FormHelperText>
            </FormControl>

            <TextField
              fullWidth
              label="Unit/Department (Optional)"
              value={membershipUnit}
              onChange={(e) => setMembershipUnit(e.target.value)}
              margin="normal"
              helperText="Applied to all members"
            />

            <TextField
              fullWidth
              label="Position/Title (Optional)"
              value={membershipPosition}
              onChange={(e) => setMembershipPosition(e.target.value)}
              margin="normal"
              helperText="Applied to all members"
            />

            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            )}
          </>
        ) : (
          <Box>
            {/* Summary */}
            <Alert
              severity={
                result.failedCount === 0
                  ? 'success'
                  : result.successCount === 0
                    ? 'error'
                    : 'warning'
              }
              sx={{ mb: 2 }}
            >
              {result.successCount === result.totalProcessed
                ? `All ${result.successCount} member${result.successCount !== 1 ? 's' : ''} added successfully!`
                : result.failedCount === result.totalProcessed
                  ? 'All additions failed'
                  : `${result.successCount} added successfully, ${result.failedCount} failed`}
            </Alert>

            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <Chip
                icon={<CheckCircle />}
                label={`${result.successCount} Successful`}
                color="success"
                variant="outlined"
              />
              <Chip
                icon={<ErrorIcon />}
                label={`${result.failedCount} Failed`}
                color="error"
                variant="outlined"
              />
            </Box>

            {/* Successful additions */}
            {result.successful.length > 0 && (
              <>
                <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
                  Successfully Added:
                </Typography>
                <List
                  dense
                  sx={{
                    bgcolor: 'success.50',
                    borderRadius: 1,
                    maxHeight: 150,
                    overflow: 'auto',
                  }}
                >
                  {result.successful.map((item, index) => (
                    <ListItem key={index} sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <CheckCircle color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={item.email} />
                    </ListItem>
                  ))}
                </List>
              </>
            )}

            {/* Failed additions */}
            {result.failed.length > 0 && (
              <>
                <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
                  Failed to Add:
                </Typography>
                <List
                  dense
                  sx={{
                    bgcolor: 'error.50',
                    borderRadius: 1,
                    maxHeight: 150,
                    overflow: 'auto',
                  }}
                >
                  {result.failed.map((item, index) => (
                    <ListItem key={index} sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <ErrorIcon color="error" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText
                        primary={item.email}
                        secondary={item.error}
                        secondaryTypographyProps={{
                          color: 'error.main',
                          fontSize: '0.75rem',
                        }}
                      />
                    </ListItem>
                  ))}
                </List>
              </>
            )}

            <Alert severity="info" icon={<Info />} sx={{ mt: 2 }}>
              Successfully added members will receive setup emails with
              instructions to complete their account.
            </Alert>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        {!result ? (
          <>
            <Button onClick={handleClose} disabled={loading}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={loading || emailCount === 0}
              startIcon={loading ? <CircularProgress size={16} /> : undefined}
            >
              {loading
                ? 'Adding Members...'
                : `Add ${emailCount} Member${emailCount !== 1 ? 's' : ''}`}
            </Button>
          </>
        ) : (
          <Button variant="contained" onClick={handleClose}>
            Done
          </Button>
        )}
      </DialogActions>
    </Dialog>
  )
}
