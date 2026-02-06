import React from 'react'
import { Box, Typography, Skeleton } from '@mui/material'

interface PageHeaderProps {
  title: string
  subtitle?: string
  action?: React.ReactNode
  loading?: boolean
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  action,
  loading = false,
}) => {
  if (loading) {
    return (
      <Box sx={{ mb: 4 }}>
        <Skeleton variant="text" width="30%" height={40} />
        {subtitle && (
          <Skeleton variant="text" width="50%" height={24} sx={{ mt: 1 }} />
        )}
      </Box>
    )
  }

  return (
    <Box
      sx={{
        mb: 4,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 2,
      }}
    >
      <Box>
        <Typography variant="h3" component="h1" gutterBottom>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body1" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
      {action && <Box sx={{ display: 'flex', gap: 1 }}>{action}</Box>}
    </Box>
  )
}
