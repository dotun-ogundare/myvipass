import {
  Box,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  Button,
  AppBar,
  Toolbar,
} from '@mui/material'
import { QrCodeScanner, LogoutOutlined } from '@mui/icons-material'
import { useAuthStore } from '@/stores/authStore'
import { useNavigate } from 'react-router-dom'

export default function SecurityDashboard() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            ViPass - Security Control
          </Typography>
          <Button
            color="inherit"
            startIcon={<LogoutOutlined />}
            onClick={handleLogout}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 3,
          }}
        >
          <div>
            <Typography variant="h4" gutterBottom>
              Security Control
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {user?.fullName} - On Duty
            </Typography>
          </div>
          <Button
            variant="contained"
            startIcon={<QrCodeScanner />}
            size="large"
            sx={{ fontSize: '1.1rem', py: 2, px: 4 }}
          >
            Scan QR Code
          </Button>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card sx={{ bgcolor: 'primary.main', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Today's Expected Visitors
                </Typography>
                <Typography variant="h2">0</Typography>
                <Typography variant="body1">
                  Total appointments for today
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card sx={{ bgcolor: 'success.main', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Currently Inside
                </Typography>
                <Typography variant="h2">0</Typography>
                <Typography variant="body1">
                  Checked in, not checked out
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Checked In
                </Typography>
                <Typography variant="h3">0</Typography>
                <Typography variant="body2" color="text.secondary">
                  Today
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Checked Out
                </Typography>
                <Typography variant="h3">0</Typography>
                <Typography variant="body2" color="text.secondary">
                  Today
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Pending
                </Typography>
                <Typography variant="h3">0</Typography>
                <Typography variant="body2" color="text.secondary">
                  Not yet arrived
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" gutterBottom>
            Quick Actions
          </Typography>
          <Grid container spacing={2}>
            <Grid item>
              <Button variant="outlined" size="large">
                Enter SMS Code
              </Button>
            </Grid>
            <Grid item>
              <Button variant="outlined" size="large">
                Manual Check-out
              </Button>
            </Grid>
            <Grid item>
              <Button variant="outlined" size="large">
                View All Appointments
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Container>
    </Box>
  )
}
