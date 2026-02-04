import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

interface ProtectedRouteProps {
  children: React.ReactNode
  requireDomain?: boolean
  allowNoDomainAccess?: boolean
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireDomain = false,
  allowNoDomainAccess = false,
}) => {
  const { isAuthenticated, isLoading, activeDomain, noDomainAccess } = useAuth()
  const location = useLocation()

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

  return <>{children}</>
}
