import { Box, Typography, Paper, Container } from '@mui/material'
import { SearchOff } from '@mui/icons-material'

interface EmptyStateProps {
  title?: string
  description?: string
  icon?: React.ReactNode
}

export function EmptyState({
  title = 'No data found',
  description = 'There is no data to display',
  icon,
}: EmptyStateProps) {
  return (
    <Paper
      sx={{
        p: 6,
        textAlign: 'center',
        bgcolor: 'background.default',
        borderRadius: 3,
      }}
    >
      <Box sx={{ mb: 2 }}>
        {icon || (
          <SearchOff
            sx={{ fontSize: 48, color: 'text.secondary', opacity: 0.5 }}
          />
        )}
      </Box>
      <Typography variant="h6" fontWeight={600} gutterBottom>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {description}
      </Typography>
    </Paper>
  )
}
