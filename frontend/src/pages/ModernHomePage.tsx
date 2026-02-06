import React from 'react'
import { ModernLayout } from '../components/ModernLayout'
import { PageHeader } from '../components/PageHeader'
import { StatsCard } from '../components/StatsCard'
import { useAuth } from '../contexts/AuthContext'
import { Box, Grid, Button } from '@mui/material'
import {
  Business,
  People,
  CalendarMonth,
  Security,
  Add,
} from '@mui/icons-material'

export const ModernHomePage: React.FC = () => {
  const { user, activeDomain, isSuperAdmin } = useAuth()

  // Example stats - replace with real data
  const stats = isSuperAdmin
    ? [
        {
          title: 'Total Domains',
          value: '24',
          subtitle: 'Active organizations',
          icon: <Business />,
        },
        {
          title: 'Total Users',
          value: '1,234',
          subtitle: 'Across all domains',
          icon: <People />,
        },
        {
          title: 'Active Sessions',
          value: '89',
          subtitle: 'Currently logged in',
          icon: <Security />,
        },
        {
          title: 'Appointments Today',
          value: '42',
          subtitle: 'Scheduled visits',
          icon: <CalendarMonth />,
        },
      ]
    : [
        {
          title: 'Active Members',
          value: '156',
          subtitle: 'In your domain',
          icon: <People />,
        },
        {
          title: 'Appointments',
          value: '18',
          subtitle: 'This week',
          icon: <CalendarMonth />,
        },
        {
          title: 'Pending Approvals',
          value: '5',
          subtitle: 'Require attention',
          icon: <Security />,
        },
      ]

  return (
    <ModernLayout>
      <PageHeader
        title={`Welcome back, ${user?.fullName?.split(' ')[0] || 'User'}!`}
        subtitle={
          isSuperAdmin
            ? 'You have super admin access to manage all domains'
            : activeDomain
              ? `Managing ${activeDomain.name}`
              : 'Select a domain to get started'
        }
        action={
          isSuperAdmin ? (
            <Button variant="contained" startIcon={<Add />}>
              Create Domain
            </Button>
          ) : null
        }
      />

      <Grid container spacing={3}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={isSuperAdmin ? 3 : 4} key={index}>
            <StatsCard {...stat} />
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 4 }}>
        {/* Add more dashboard content here - charts, recent activity, etc. */}
      </Box>
    </ModernLayout>
  )
}
