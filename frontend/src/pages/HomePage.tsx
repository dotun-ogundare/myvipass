import React, { useState, useEffect } from 'react'
import { ModernLayout } from '../components/ModernLayout'
import { useAuth } from '../contexts/AuthContext'
import { DomainsPage } from './DomainsPage'
import { DomainChiefAdminDashboard } from './DomainChiefAdminDashboard'
import SecurityDashboard from './SecurityDashboard'
import { getRoleDisplayName } from '../utils/roleDisplayUtils'
import type { DomainOption } from '../types'

export const HomePage: React.FC = () => {
  const { user, activeDomain, isLoading, isSuperAdmin } = useAuth()
  const [localDomain, setLocalDomain] = useState<DomainOption | null>(null)

  // Check localStorage for domain if context doesn't have it yet
  useEffect(() => {
    if (!activeDomain && !isLoading) {
      const storedDomain = localStorage.getItem('activeDomain')
      if (storedDomain) {
        try {
          const parsed = JSON.parse(storedDomain)
          console.log('HomePage - Loading domain from localStorage:', parsed)
          setLocalDomain(parsed)
        } catch (e) {
          console.error('Failed to parse stored domain:', e)
        }
      }
    } else if (activeDomain) {
      setLocalDomain(null) // Clear local state when context has domain
    }
  }, [activeDomain, isLoading])

  // Use activeDomain from context, or fall back to localStorage
  const effectiveDomain = activeDomain || localDomain

  console.log('HomePage render:', {
    user,
    activeDomain,
    localDomain,
    effectiveDomain,
    isLoading,
    isSuperAdmin,
  })

  if (isLoading) {
    return (
      <ModernLayout>
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <div className="spinner" style={{ margin: '0 auto' }}></div>
          <p>Loading...</p>
        </div>
      </ModernLayout>
    )
  }

  // Super admin sees domains management on home page
  if (isSuperAdmin) {
    return <DomainsPage />
  }

  // Check if user is security personnel
  if (effectiveDomain) {
    const rolesStr = Array.isArray(effectiveDomain.roles)
      ? effectiveDomain.roles.join(',').toUpperCase()
      : String(effectiveDomain.roles || '').toUpperCase()

    console.log('HomePage - checking roles:', rolesStr)

    // Check for security role (both with and without DOMAIN_ prefix)
    const hasSecurityRole =
      rolesStr.includes('SECURITY_CONTROL') ||
      rolesStr.includes('DOMAIN_SECURITY_CONTROL')

    // Check for other domain roles
    const hasChiefAdmin =
      rolesStr.includes('CHIEF_ADMIN') ||
      rolesStr.includes('DOMAIN_CHIEF_ADMIN')
    const hasDomainAdmin =
      rolesStr.includes('DOMAIN_ADMIN') && !rolesStr.includes('CHIEF_ADMIN')

    // Security personnel see the Security Dashboard
    // They may also have DOMAIN_USER role (to create their own appointments)
    // But if they have SECURITY_CONTROL, they primarily function as security
    // Exception: Chief admins and domain admins see the regular dashboard
    const showSecurityDashboard =
      hasSecurityRole && !hasChiefAdmin && !hasDomainAdmin

    console.log('HomePage - role analysis:', {
      hasSecurityRole,
      hasChiefAdmin,
      hasDomainAdmin,
      showSecurityDashboard,
    })

    // Security personnel see the Security Dashboard
    if (showSecurityDashboard) {
      console.log('HomePage - routing to SecurityDashboard')
      return <SecurityDashboard />
    }

    // All other domain users (chief admin, admin, user) see the regular dashboard
    console.log('HomePage - routing to DomainChiefAdminDashboard')
    return <DomainChiefAdminDashboard />
  }

  return (
    <ModernLayout>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
      </div>

      <div className="grid grid-cols-3">
        <div className="card">
          <h3
            style={{
              fontSize: '1.125rem',
              fontWeight: '600',
              marginBottom: '0.5rem',
            }}
          >
            Welcome back, {user?.firstName}!
          </h3>
          <p style={{ color: '#64748b' }}>
            {isSuperAdmin
              ? 'You have super admin access to manage all domains'
              : activeDomain
                ? `You're currently working in ${activeDomain.domainName}`
                : 'Select a domain to get started'}
          </p>
        </div>

        <div className="card">
          <h3
            style={{
              fontSize: '0.875rem',
              color: '#64748b',
              marginBottom: '0.5rem',
            }}
          >
            Active Domain
          </h3>
          <p
            style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1e293b' }}
          >
            {activeDomain?.domainName || 'None'}
          </p>
          {activeDomain && (
            <p
              style={{
                fontSize: '0.875rem',
                color: '#64748b',
                marginTop: '0.25rem',
              }}
            >
              {activeDomain.domainType}
            </p>
          )}
        </div>

        <div className="card">
          <h3
            style={{
              fontSize: '0.875rem',
              color: '#64748b',
              marginBottom: '0.5rem',
            }}
          >
            Your Roles
          </h3>
          {activeDomain &&
          activeDomain.roles &&
          activeDomain.roles.length > 0 ? (
            <div
              style={{
                display: 'flex',
                gap: '0.5rem',
                flexWrap: 'wrap',
                marginTop: '0.5rem',
              }}
            >
              {activeDomain.roles.split(',').map((role) => (
                <span key={role.trim()} className="badge badge-info">
                  {getRoleDisplayName(role.trim(), activeDomain.domainType)}
                </span>
              ))}
            </div>
          ) : (
            <p style={{ color: '#64748b' }}>No roles assigned</p>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: '2rem' }}>
        <h2
          style={{
            fontSize: '1.25rem',
            fontWeight: '600',
            marginBottom: '1rem',
          }}
        >
          Quick Actions
        </h2>
        <div className="grid grid-cols-3">
          <a
            href="/domains"
            className="btn btn-secondary"
            style={{ justifyContent: 'center' }}
          >
            Manage Domains
          </a>
          <a
            href="/accounts"
            className="btn btn-secondary"
            style={{ justifyContent: 'center' }}
          >
            Manage Accounts
          </a>
          {activeDomain && (
            <a
              href="/memberships"
              className="btn btn-secondary"
              style={{ justifyContent: 'center' }}
            >
              Manage Memberships
            </a>
          )}
        </div>
      </div>

      {!activeDomain && (
        <div className="alert alert-info" style={{ marginTop: '2rem' }}>
          <strong>Tip:</strong> Select a domain from your available domains to
          access domain-specific features.
        </div>
      )}
    </ModernLayout>
  )
}
