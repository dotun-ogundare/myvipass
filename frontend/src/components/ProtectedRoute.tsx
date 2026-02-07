import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

interface ProtectedRouteProps {
  children: React.ReactNode
  requireDomain?: boolean
  allowNoDomainAccess?: boolean
  requiredRoles?: string[] // If specified, user must have at least one of these roles
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireDomain = false,
  allowNoDomainAccess = false,
  requiredRoles,
}) => {
  const { isAuthenticated, isLoading, activeDomain, noDomainAccess } = useAuth()
  const location = useLocation()

  // Helper to check if user has any of the required roles
  const hasRequiredRole = (): boolean => {
    if (!requiredRoles || requiredRoles.length === 0) return true
    if (!activeDomain?.roles) return false
    const userRoles = Array.isArray(activeDomain.roles)
      ? activeDomain.roles.join(',')
      : String(activeDomain.roles)
    return requiredRoles.some(role => userRoles.includes(role))
  }

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // If user has no domain access and route doesn't allow it, redirect to my-access
  if (noDomainAccess && !allowNoDomainAccess) {
    return <Navigate to="/my-access" replace />
  }

  if (requireDomain && !activeDomain) {
    return <Navigate to="/select-domain" state={{ from: location }} replace />
  }

  // Check role-based access
  if (requiredRoles && !hasRequiredRole()) {
    // Redirect to home if user doesn't have required role
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
