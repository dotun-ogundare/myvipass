import { Box, Skeleton, Grid, Paper } from '@mui/material'

export function PageLoader() {
  return (
    <Box sx={{ p: 3 }}>
      <Skeleton
        variant="rectangular"
        height={60}
        sx={{ borderRadius: 2, mb: 3 }}
      />
      <Grid container spacing={3}>
        {[1, 2, 3, 4].map((i) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={i}>
            <Skeleton
              variant="rectangular"
              height={120}
              sx={{ borderRadius: 2 }}
            />
          </Grid>
        ))}
      </Grid>
      <Skeleton
        variant="rectangular"
        height={400}
        sx={{ borderRadius: 2, mt: 3 }}
      />
    </Box>
  )
}

export function TableLoader() {
  return (
    <Paper sx={{ p: 3, borderRadius: 2 }}>
      <Skeleton variant="rectangular" height={40} sx={{ mb: 2 }} />
      {[1, 2, 3, 4, 5].map((i) => (
        <Skeleton key={i} variant="rectangular" height={50} sx={{ mb: 1 }} />
      ))}
    </Paper>
  )
}

export function CardLoader() {
  return (
    <Paper sx={{ p: 3, borderRadius: 2 }}>
      <Skeleton variant="rectangular" height={200} />
    </Paper>
  )
}
