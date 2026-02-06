import React from 'react'
import { Box, Card, Typography, Skeleton } from '@mui/material'
import { TrendingUp, TrendingDown } from '@mui/icons-material'

interface StatsCardProps {
  title: string
  value: string | number
  subtitle?: string
  trend?: {
    value: number
    isPositive: boolean
  }
  icon?: React.ReactNode
  loading?: boolean
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  subtitle,
  trend,
  icon,
  loading = false,
}) => {
  if (loading) {
    return (
      <Card sx={{ p: 3 }}>
        <Skeleton variant="text" width="60%" height={24} />
        <Skeleton variant="text" width="40%" height={48} sx={{ mt: 1 }} />
        <Skeleton variant="text" width="30%" height={20} sx={{ mt: 1 }} />
      </Card>
    )
  }

  return (
    <Card
      sx={{
        p: 3,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'visible',
      }}
    >
      {icon && (
        <Box
          sx={{
            position: 'absolute',
            top: 16,
            right: 16,
            width: 48,
            height: 48,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            opacity: 0.9,
          }}
        >
          {icon}
        </Box>
      )}

      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ mb: 1, display: 'block' }}
      >
        {title}
      </Typography>

      <Typography variant="h3" component="div" sx={{ mb: 1, fontWeight: 700 }}>
        {value}
      </Typography>

      {(subtitle || trend) && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 'auto' }}>
          {trend && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                px: 1,
                py: 0.5,
                borderRadius: 1,
                bgcolor: trend.isPositive ? 'success.lighter' : 'error.lighter',
                color: trend.isPositive ? 'success.dark' : 'error.dark',
              }}
            >
              {trend.isPositive ? (
                <TrendingUp fontSize="small" />
              ) : (
                <TrendingDown fontSize="small" />
              )}
              <Typography variant="caption" fontWeight={600}>
                {Math.abs(trend.value)}%
              </Typography>
            </Box>
          )}
          {subtitle && (
            <Typography variant="caption" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
      )}
    </Card>
  )
}
