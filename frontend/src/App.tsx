import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { ErrorBoundary } from './components/ErrorBoundary'

// Pages
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { CreateAccountForReferralPage } from './pages/CreateAccountForReferralPage'
import { SetupPasswordPage } from './pages/SetupPasswordPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { VerifyEmailPage } from './pages/VerifyEmailPage'
import { SelectDomainPage } from './pages/SelectDomainPage'
import { HomePage } from './pages/HomePage'
import { DomainsPage } from './pages/DomainsPage'
import { CreateDomainPage } from './pages/CreateDomainPage'
import { DomainDetailPage } from './pages/DomainDetailPage'
import { AccountsPage } from './pages/AccountsPage'
import { AccountDetailPage } from './pages/AccountDetailPage'
import { MembershipsPage } from './pages/MembershipsPage'
import AppointmentsPage from './pages/AppointmentsPage'
import SecurityDashboard from './pages/SecurityDashboard'
import CheckInPage from './pages/CheckInPage'
import MyAccessPage from './pages/MyAccessPage'
import MyContactsPage from './pages/MyContactsPage'
import VisitorSettingsPage from './pages/VisitorSettingsPage'
import ReferralProgramRouter from './pages/ReferralProgramRouter'
import ReferralProgramNewPage from './pages/ReferralProgramNewPage'
import ReferralProgramExistingPage from './pages/ReferralProgramExistingPage'
import UpcomingAffiliatePage from './pages/UpcomingAffiliatePage'
import { SettingsPage } from './pages/SettingsPage'

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
})

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/create_account_for_referral"
                element={<CreateAccountForReferralPage />}
              />
              <Route path="/setup-password" element={<SetupPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />

              {/* Protected Routes - Require Authentication */}
              <Route
                path="/select-domain"
                element={
                  <ProtectedRoute>
                    <SelectDomainPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <HomePage />
                  </ProtectedRoute>
                }
              />

              {/* Domain Routes */}
              <Route
                path="/domains"
                element={
                  <ProtectedRoute>
                    <DomainsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/domains/new"
                element={
                  <ProtectedRoute>
                    <CreateDomainPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/domains/:id"
                element={
                  <ProtectedRoute>
                    <DomainDetailPage />
                  </ProtectedRoute>
                }
              />

              {/* Account Routes */}
              <Route
                path="/accounts"
                element={
                  <ProtectedRoute>
                    <AccountsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/accounts/:id"
                element={
                  <ProtectedRoute>
                    <AccountDetailPage />
                  </ProtectedRoute>
                }
              />

              {/* Membership Routes - Require Domain Selection */}
              <Route
                path="/memberships"
                element={
                  <ProtectedRoute requireDomain>
                    <MembershipsPage />
                  </ProtectedRoute>
                }
              />

              {/* Appointment Routes - Require Domain Selection */}
              <Route
                path="/appointments"
                element={
                  <ProtectedRoute requireDomain>
                    <AppointmentsPage />
                  </ProtectedRoute>
                }
              />

              {/* Security Dashboard - Require Domain Selection */}
              <Route
                path="/security"
                element={
                  <ProtectedRoute requireDomain>
                    <SecurityDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Check-In Page - Security personnel only */}
              <Route
                path="/check-in"
                element={
                  <ProtectedRoute
                    requireDomain
                    requiredRoles={[
                      'DOMAIN_SECURITY_CONTROL',
                      'SECURITY_CONTROL',
                    ]}
                  >
                    <CheckInPage />
                  </ProtectedRoute>
                }
              />

              {/* My Access Page - View all invitations received */}
              <Route
                path="/my-access"
                element={
                  <ProtectedRoute allowNoDomainAccess>
                    <MyAccessPage />
                  </ProtectedRoute>
                }
              />

              {/* Visitor Settings Page - For non-domain users */}
              <Route
                path="/visitor-settings"
                element={
                  <ProtectedRoute allowNoDomainAccess>
                    <VisitorSettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* My Contacts Page - Manage saved visitor contacts */}
              <Route
                path="/contacts"
                element={
                  <ProtectedRoute allowNoDomainAccess>
                    <MyContactsPage />
                  </ProtectedRoute>
                }
              />

              {/* Referral Program Routes */}
              <Route
                path="/referral-program"
                element={
                  <ProtectedRoute allowNoDomainAccess>
                    <ReferralProgramRouter />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/referral-program-new"
                element={
                  <ProtectedRoute allowNoDomainAccess>
                    <ReferralProgramNewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/referral-program-existing"
                element={
                  <ProtectedRoute allowNoDomainAccess>
                    <ReferralProgramExistingPage />
                  </ProtectedRoute>
                }
              />

              {/* Affiliate Program - Coming Soon */}
              <Route
                path="/upcoming_affiliate"
                element={
                  <ProtectedRoute allowNoDomainAccess>
                    <UpcomingAffiliatePage />
                  </ProtectedRoute>
                }
              />

              {/* Settings Page - Account, Password, and Domain Settings */}
              <Route
                path="/settings"
                element={
                  <ProtectedRoute requireDomain>
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Catch all - Redirect to home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}

export default App
