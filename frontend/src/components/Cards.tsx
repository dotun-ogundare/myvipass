import React from 'react'
import { Box, Card, Typography, Skeleton } from '@mui/material'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
}

export const EmptyStateCard: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => {
  return (
    <Card>
      <Box
        sx={{
          py: 8,
          px: 3,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        {icon && (
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: 3,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              mb: 3,
              opacity: 0.9,
            }}
          >
            {icon}
          </Box>
        )}

        <Typography variant="h5" fontWeight={600} gutterBottom>
          {title}
        </Typography>

        {description && (
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ mb: 3, maxWidth: 480 }}
          >
            {description}
          </Typography>
        )}

        {action && <Box sx={{ mt: 1 }}>{action}</Box>}
      </Box>
    </Card>
  )
}

interface LoadingCardProps {
  height?: number
}

export const LoadingCard: React.FC<LoadingCardProps> = ({ height = 200 }) => {
  return (
    <Card sx={{ p: 3, height }}>
      <Skeleton variant="text" width="40%" height={32} />
      <Skeleton variant="text" width="60%" height={24} sx={{ mt: 2 }} />
      <Skeleton
        variant="rectangular"
        height={height - 120}
        sx={{ mt: 2, borderRadius: 2 }}
      />
    </Card>
  )
}
