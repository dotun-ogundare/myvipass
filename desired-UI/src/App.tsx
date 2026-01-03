import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './stores/authStore'
import { UserRole } from './types/enums'

// Pages
import LoginPage from './pages/auth/LoginPage'
import SetupPasswordPage from './pages/SetupPasswordPage'
import SuperAdminDashboard from './pages/super-admin/Dashboard'
import OrgAdminDashboard from './pages/org-admin/Dashboard'
import OrgUserDashboard from './pages/org-user/Dashboard'
import SecurityDashboard from './pages/security/Dashboard'

// Protected Route Component
const ProtectedRoute = ({
  children,
  allowedRoles,
}: {
  children: React.ReactNode
  allowedRoles: UserRole[]
}) => {
  const { isAuthenticated, user } = useAuthStore()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return <>{children}</>
}

// Dashboard Router - redirects to appropriate dashboard based on role
const DashboardRouter = () => {
  const { user } = useAuthStore()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  switch (user.role) {
    case UserRole.SUPER_ADMIN:
      return <Navigate to="/super-admin" replace />
    case UserRole.ORG_CHIEF_ADMIN:
    case UserRole.ORG_ADMIN:
      return <Navigate to="/org-admin" replace />
    case UserRole.ORG_USER:
      return <Navigate to="/org-user" replace />
    case UserRole.ORG_SECURITY_CONTROL:
      return <Navigate to="/security" replace />
    default:
      return <Navigate to="/login" replace />
  }
}

function App() {
  const { isAuthenticated } = useAuthStore()

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={isAuthenticated ? <DashboardRouter /> : <LoginPage />}
        />

        <Route path="/setup-password" element={<SetupPasswordPage />} />

        <Route path="/" element={<DashboardRouter />} />

        <Route
          path="/super-admin/*"
          element={
            <ProtectedRoute allowedRoles={[UserRole.SUPER_ADMIN]}>
              <SuperAdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/org-admin/*"
          element={
            <ProtectedRoute
              allowedRoles={[UserRole.ORG_CHIEF_ADMIN, UserRole.ORG_ADMIN]}
            >
              <OrgAdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/org-user/*"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ORG_USER]}>
              <OrgUserDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/security/*"
          element={
            <ProtectedRoute allowedRoles={[UserRole.ORG_SECURITY_CONTROL]}>
              <SecurityDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/unauthorized"
          element={
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                flexDirection: 'column',
              }}
            >
              <h1>403 - Unauthorized</h1>
              <p>You don't have permission to access this page.</p>
            </div>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
