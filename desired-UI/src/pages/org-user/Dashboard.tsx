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
import { Add, LogoutOutlined } from '@mui/icons-material'
import { useAuthStore } from '@/stores/authStore'
import { useNavigate } from 'react-router-dom'

export default function OrgUserDashboard() {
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
            ViPass - My Workspace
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
              My Appointments
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Welcome back, {user?.fullName}
            </Typography>
          </div>
          <Button variant="contained" startIcon={<Add />} size="large">
            Create Appointment
          </Button>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Today's Appointments
                </Typography>
                <Typography variant="h3">0</Typography>
                <Typography variant="body2" color="text.secondary">
                  Scheduled for today
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Upcoming
                </Typography>
                <Typography variant="h3">0</Typography>
                <Typography variant="body2" color="text.secondary">
                  Next 7 days
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Saved Visitors
                </Typography>
                <Typography variant="h3">0</Typography>
                <Typography variant="body2" color="text.secondary">
                  Frequent visitors
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Box sx={{ mt: 4 }}>
          <Typography variant="body1" color="text.secondary">
            Org User features: Create appointments, manage visitors, and track
            visitor history.
          </Typography>
        </Box>
      </Container>
    </Box>
  )
}
