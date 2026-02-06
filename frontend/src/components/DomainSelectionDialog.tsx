import React, { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  CircularProgress,
} from '@mui/material'
import { Business } from '@mui/icons-material'
import { formatRoles as formatRolesUtil } from '../utils/roleDisplayUtils'
import type { DomainOption } from '../types'

interface DomainSelectionDialogProps {
  open: boolean
  onClose?: () => void
  availableDomains: DomainOption[]
  activeDomainId?: number | null
  onSelectDomain: (domainId: number) => Promise<void>
  isLoginSelection?: boolean // True when used after login, false when switching domains
}

const getDomainTypeLabel = (domainType?: string): string => {
  const type = domainType?.toUpperCase()
  switch (type) {
    case 'ESTATE':
      return 'Estate'
    case 'ORGANIZATION':
      return 'Organization'
    case 'EVENT':
    case 'EVENT_CENTER':
      return 'Event'
    default:
      return domainType || 'Organization'
  }
}

export const DomainSelectionDialog: React.FC<DomainSelectionDialogProps> = ({
  open,
  onClose,
  availableDomains,
  activeDomainId,
  onSelectDomain,
  isLoginSelection = false,
}) => {
  const [loading, setLoading] = useState(false)
  const [selectedDomainId, setSelectedDomainId] = useState<number | null>(null)

  const handleSelectDomain = async (domainId: number) => {
    // Don't allow selecting already active domain when switching
    if (!isLoginSelection && domainId === activeDomainId) {
      return
    }

    setSelectedDomainId(domainId)
    setLoading(true)
    try {
      await onSelectDomain(domainId)
    } catch (error) {
      console.error('Failed to select domain:', error)
    } finally {
      setLoading(false)
      setSelectedDomainId(null)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      disableEscapeKeyDown={isLoginSelection}
    >
      <DialogTitle sx={{ pb: 1 }}>
        {isLoginSelection ? 'Select a Domain' : 'Switch Domain'}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {isLoginSelection ? (
            availableDomains.length > 1 ? (
              <>
                Your account is linked to more than one domain. Select a domain
                to log in to.
                <br />
                <Typography
                  component="span"
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontStyle: 'italic' }}
                >
                  You can switch domains from your dashboard after logging in.
                </Typography>
              </>
            ) : (
              <>
                Your account is linked to the domain below, please select it to
                continue.
              </>
            )
          ) : (
            <>
              Select a domain to switch to. Your current domain is{' '}
              <strong>
                {availableDomains.find((d) => d.domainId === activeDomainId)
                  ?.domainName || 'Unknown'}
              </strong>
              .
            </>
          )}
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {availableDomains.map((domain) => {
            const isActive = domain.domainId === activeDomainId
            const isSelecting = selectedDomainId === domain.domainId && loading

            return (
              <Card
                key={domain.domainId}
                sx={{
                  cursor:
                    isSelecting || (!isLoginSelection && isActive)
                      ? 'default'
                      : 'pointer',
                  bgcolor: isActive ? 'action.selected' : 'background.paper',
                  border: '1px solid',
                  borderColor: isActive ? 'primary.main' : 'divider',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    bgcolor:
                      isSelecting || (!isLoginSelection && isActive)
                        ? isActive
                          ? 'action.selected'
                          : 'background.paper'
                        : 'action.hover',
                    borderColor: isSelecting ? 'divider' : 'primary.light',
                    transform:
                      isSelecting || (!isLoginSelection && isActive)
                        ? 'none'
                        : 'translateY(-1px)',
                    boxShadow:
                      isSelecting || (!isLoginSelection && isActive)
                        ? 'none'
                        : '0 2px 8px rgba(0,0,0,0.1)',
                  },
                }}
                onClick={() =>
                  !isSelecting && handleSelectDomain(domain.domainId)
                }
              >
                <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Business color="primary" />
                      <Box>
                        <Typography variant="body1" fontWeight={600}>
                          {domain.domainName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatRolesUtil(
                            Array.isArray(domain.roles)
                              ? domain.roles
                              : domain.roles?.split(',').map((r) => r.trim()) ||
                                  [],
                            domain.domainType,
                          )}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {isSelecting && (
                        <CircularProgress size={20} color="primary" />
                      )}
                      <Chip
                        label={getDomainTypeLabel(domain.domainType)}
                        size="small"
                        color={
                          isActive && !isLoginSelection ? 'primary' : 'default'
                        }
                        variant={
                          isActive && !isLoginSelection ? 'filled' : 'outlined'
                        }
                      />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            )
          })}
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default DomainSelectionDialog
