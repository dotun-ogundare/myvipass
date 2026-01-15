import React from 'react'
import { Layout } from '../components/Layout'
import { useAuth } from '../contexts/AuthContext'
import { DomainsPage } from './DomainsPage'
import { DomainChiefAdminDashboard } from './DomainChiefAdminDashboard'
import { DomainUserDashboard } from './DomainUserDashboard'
import SecurityDashboard from './SecurityDashboard'
import { getRoleDisplayName } from '../utils/roleDisplayUtils'

export const HomePage: React.FC = () => {
  const { user, activeDomain, isLoading, isSuperAdmin } = useAuth()

  console.log('HomePage render:', {
    user,
    activeDomain,
    isLoading,
    isSuperAdmin,
  })

  if (isLoading) {
    return (
      <Layout>
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <div className="spinner" style={{ margin: '0 auto' }}></div>
          <p>Loading...</p>
        </div>
      </Layout>
    )
  }

  // Super admin sees domains management on home page
  if (isSuperAdmin) {
    return <DomainsPage />
  }

  // Domain chief admin and domain admin see their domain dashboard
  const roles = activeDomain?.roles || ''
  const isDomainChiefAdmin = roles.includes('DOMAIN_CHIEF_ADMIN')
  const isDomainAdmin = roles.includes('DOMAIN_ADMIN')
  const isDomainUser = roles.includes('DOMAIN_USER')
  const isSecurityControl =
    roles.includes('DOMAIN_SECURITY_CONTROL') ||
    roles.includes('SECURITY_CONTROL')

  // Security personnel see security dashboard
  if (isSecurityControl && activeDomain) {
    return <SecurityDashboard />
  }

  if ((isDomainChiefAdmin || isDomainAdmin) && activeDomain) {
    return <DomainChiefAdminDashboard />
  }

  // Domain user sees their user dashboard
  if (isDomainUser && activeDomain) {
    return <DomainUserDashboard />
  }

  return (
    <Layout>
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
    </Layout>
  )
}
