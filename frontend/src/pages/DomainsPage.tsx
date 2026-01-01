import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
  TextField,
  InputAdornment,
  Chip,
  IconButton,
  Stack,
  Pagination,
  Card,
  CardContent,
} from '@mui/material'
import {
  Search,
  Add,
  Visibility,
  Business,
  People,
  Badge,
  LocationOn,
} from '@mui/icons-material'
import { useDomains, useSearchDomains } from '../hooks/useDomains'
import { Layout } from '../components/Layout'
import { DomainStatus } from '../types'
import { PageLoader } from '../components/Loaders'
import { EmptyState } from '../components/EmptyState'
import { ErrorMessage } from '../components/ErrorBoundary'

export function DomainsPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const size = 20

  const domainsQuery = useDomains(page, size)
  const searchQueryResults = useSearchDomains(searchQuery, page, size)

  const activeQuery = searchQuery ? searchQueryResults : domainsQuery
  const { data, isLoading, error, refetch } = activeQuery

  const getStatusColor = (
    status: DomainStatus
  ): 'success' | 'warning' | 'error' | 'default' => {
    switch (status) {
      case DomainStatus.ACTIVE:
        return 'success'
      case DomainStatus.SUSPENDED:
        return 'warning'
      case DomainStatus.ARCHIVED:
        return 'error'
      default:
        return 'default'
    }
  }

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    value: number
  ) => {
    setPage(value - 1)
  }

  if (isLoading) {
    return (
      <Layout>
        <PageLoader />
      </Layout>
    )
  }

  return (
    <Layout>
      <Box
        sx={{ bgcolor: 'background.default', minHeight: 'calc(100vh - 64px)' }}
      >
        <Container maxWidth="xl" sx={{ py: 4 }}>
          {/* Header */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', sm: 'center' }}
            spacing={2}
            sx={{ mb: 4 }}
          >
            <Box>
              <Typography variant="h4" fontWeight={700} gutterBottom>
                Domains
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage all your access control domains
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => navigate('/domains/new')}
              size="large"
              sx={{
                py: 1.5,
                px: 3,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                '&:hover': {
                  background:
                    'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                },
              }}
            >
              Create Domain
            </Button>
          </Stack>

          {/* Error State */}
          {error && (
            <Box sx={{ mb: 3 }}>
              <ErrorMessage
                message="Failed to load domains. Please try again."
                onRetry={() => refetch()}
              />
            </Box>
          )}

          {/* Search Bar */}
          <Paper
            elevation={0}
            sx={{
              p: 2,
              mb: 3,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <TextField
              fullWidth
              placeholder="Search domains by name, type, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    border: 'none',
                  },
                },
              }}
            />
          </Paper>

          {/* Stats Cards */}
          {data && (
            <Box sx={{ mb: 3 }}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                  display: 'inline-block',
                }}
              >
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: 'primary.main',
                        color: 'white',
                        display: 'flex',
                      }}
                    >
                      <Business />
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Total Domains
                      </Typography>
                      <Typography variant="h5" fontWeight={700}>
                        {data.data.totalElements}
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Box>
          )}

          {/* Table */}
          {data && data.data.content.length > 0 ? (
            <>
              <TableContainer
                component={Paper}
                elevation={0}
                sx={{
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Domain Name
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Location</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">
                        Members
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">
                        Visitors
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.data.content.map((domain) => (
                      <TableRow
                        key={domain.domainId}
                        hover
                        sx={{
                          cursor: 'pointer',
                          '&:hover': { bgcolor: 'action.hover' },
                        }}
                        onClick={() => navigate(`/domains/${domain.domainId}`)}
                      >
                        <TableCell>
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1.5}
                          >
                            <Box
                              sx={{
                                p: 1,
                                borderRadius: 1.5,
                                bgcolor: 'primary.main',
                                color: 'white',
                                display: 'flex',
                              }}
                            >
                              <Business fontSize="small" />
                            </Box>
                            <Typography variant="body2" fontWeight={600}>
                              {domain.domainName}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {domain.domainType}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={domain.status}
                            color={getStatusColor(domain.status)}
                            size="small"
                            sx={{ fontWeight: 500 }}
                          />
                        </TableCell>
                        <TableCell>
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={0.5}
                          >
                            <LocationOn
                              sx={{ fontSize: 16, color: 'text.secondary' }}
                            />
                            <Typography variant="body2" color="text.secondary">
                              {domain.city}, {domain.state}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell align="right">
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={0.5}
                            justifyContent="flex-end"
                          >
                            <People
                              sx={{ fontSize: 16, color: 'text.secondary' }}
                            />
                            <Typography variant="body2" fontWeight={500}>
                              {domain.totalMembers}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell align="right">
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={0.5}
                            justifyContent="flex-end"
                          >
                            <Badge
                              sx={{ fontSize: 16, color: 'text.secondary' }}
                            />
                            <Typography variant="body2" fontWeight={500}>
                              {domain.totalVisitors}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation()
                              navigate(`/domains/${domain.domainId}`)
                            }}
                            sx={{
                              color: 'primary.main',
                              '&:hover': {
                                bgcolor: 'primary.light',
                                color: 'white',
                              },
                            }}
                          >
                            <Visibility fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Pagination */}
              {data.data.totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                  <Pagination
                    count={data.data.totalPages}
                    page={page + 1}
                    onChange={handlePageChange}
                    color="primary"
                    size="large"
                    showFirstButton
                    showLastButton
                  />
                </Box>
              )}
            </>
          ) : (
            <EmptyState
              title="No domains found"
              description={
                searchQuery
                  ? 'Try adjusting your search criteria'
                  : 'Create your first domain to get started'
              }
              icon={
                <Business
                  sx={{ fontSize: 48, color: 'text.secondary', opacity: 0.5 }}
                />
              }
            />
          )}
        </Container>
      </Box>
    </Layout>
  )
}
