import React from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  useDomain,
  useSuspendDomain,
  useActivateDomain,
  useArchiveDomain,
} from '../hooks/useDomains'
import { useMembershipsByDomain } from '../hooks/useMemberships'
import { Layout } from '../components/Layout'
import { DomainStatus } from '../types'
import { formatRoles } from '../utils/roleDisplayUtils'

export const DomainDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const domainId = Number(id)
  const navigate = useNavigate()

  const { data: domainData, isLoading, error } = useDomain(domainId)
  const { data: membershipsData } = useMembershipsByDomain(domainId, 0, 10)

  const suspendDomain = useSuspendDomain()
  const activateDomain = useActivateDomain()
  const archiveDomain = useArchiveDomain()

  const handleSuspend = async () => {
    if (confirm('Are you sure you want to suspend this domain?')) {
      await suspendDomain.mutateAsync(domainId)
    }
  }

  const handleActivate = async () => {
    await activateDomain.mutateAsync(domainId)
  }

  const handleArchive = async () => {
    if (
      confirm(
        'Are you sure you want to archive this domain? This action cannot be undone.'
      )
    ) {
      await archiveDomain.mutateAsync(domainId)
      navigate('/domains')
    }
  }

  if (isLoading) {
    return (
      <Layout>
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <div className="spinner" style={{ margin: '0 auto' }}></div>
        </div>
      </Layout>
    )
  }

  if (error || !domainData) {
    return (
      <Layout>
        <div className="alert alert-error">Failed to load domain details.</div>
      </Layout>
    )
  }

  const domain = domainData.data
  const getStatusBadgeClass = (status: DomainStatus) => {
    switch (status) {
      case DomainStatus.ACTIVE:
        return 'badge-success'
      case DomainStatus.SUSPENDED:
        return 'badge-warning'
      case DomainStatus.ARCHIVED:
        return 'badge-error'
      default:
        return 'badge-info'
    }
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">{domain.domainName}</h1>
          <span className={`badge ${getStatusBadgeClass(domain.status)}`}>
            {domain.status}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {domain.status === DomainStatus.ACTIVE && (
            <button
              onClick={handleSuspend}
              className="btn btn-warning"
              disabled={suspendDomain.isPending}
            >
              Suspend
            </button>
          )}
          {domain.status === DomainStatus.SUSPENDED && (
            <button
              onClick={handleActivate}
              className="btn btn-success"
              disabled={activateDomain.isPending}
            >
              Activate
            </button>
          )}
          {domain.status !== DomainStatus.ARCHIVED && (
            <button
              onClick={handleArchive}
              className="btn btn-danger"
              disabled={archiveDomain.isPending}
            >
              Archive
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3" style={{ marginBottom: '2rem' }}>
        <div className="card">
          <h3
            style={{
              fontSize: '0.875rem',
              color: '#64748b',
              marginBottom: '0.5rem',
            }}
          >
            Total Members
          </h3>
          <p style={{ fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>
            {domain.totalMembers}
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
            Total Visitors
          </h3>
          <p style={{ fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>
            {domain.totalVisitors}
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
            Domain Type
          </h3>
          <p
            style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1e293b' }}
          >
            {domain.domainType}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2">
        <div className="card">
          <h2
            style={{
              fontSize: '1.25rem',
              fontWeight: '600',
              marginBottom: '1.5rem',
            }}
          >
            Domain Information
          </h2>
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <p
                style={{
                  fontSize: '0.75rem',
                  color: '#64748b',
                  marginBottom: '0.25rem',
                }}
              >
                Address
              </p>
              <p style={{ fontWeight: '500' }}>{domain.address}</p>
              <p style={{ fontWeight: '500' }}>
                {domain.city}, {domain.state} {domain.zipCode}
              </p>
              <p style={{ fontWeight: '500' }}>{domain.country}</p>
            </div>
            <div>
              <p
                style={{
                  fontSize: '0.75rem',
                  color: '#64748b',
                  marginBottom: '0.25rem',
                }}
              >
                Contact Email
              </p>
              <p style={{ fontWeight: '500' }}>{domain.contactEmail}</p>
            </div>
            {domain.contactPhone && (
              <div>
                <p
                  style={{
                    fontSize: '0.75rem',
                    color: '#64748b',
                    marginBottom: '0.25rem',
                  }}
                >
                  Contact Phone
                </p>
                <p style={{ fontWeight: '500' }}>{domain.contactPhone}</p>
              </div>
            )}
            <div>
              <p
                style={{
                  fontSize: '0.75rem',
                  color: '#64748b',
                  marginBottom: '0.25rem',
                }}
              >
                Timezone
              </p>
              <p style={{ fontWeight: '500' }}>{domain.timezone}</p>
            </div>
            {domain.businessHours && (
              <div>
                <p
                  style={{
                    fontSize: '0.75rem',
                    color: '#64748b',
                    marginBottom: '0.25rem',
                  }}
                >
                  Business Hours
                </p>
                <p style={{ fontWeight: '500' }}>{domain.businessHours}</p>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h2
            style={{
              fontSize: '1.25rem',
              fontWeight: '600',
              marginBottom: '1.5rem',
            }}
          >
            Recent Members
          </h2>
          {membershipsData && membershipsData.data.content.length > 0 ? (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {membershipsData.data.content.slice(0, 5).map((membership) => (
                <div
                  key={membership.membershipId}
                  style={{
                    padding: '0.75rem',
                    background: '#f8fafc',
                    borderRadius: '6px',
                  }}
                >
                  <p style={{ fontWeight: '500' }}>
                    {membership.accountFullName}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    {formatRoles(membership.roles, domainData?.data.type)}
                  </p>
                </div>
              ))}
              <Link
                to={`/memberships?domain=${domainId}`}
                style={{
                  color: '#2563eb',
                  fontSize: '0.875rem',
                  textDecoration: 'none',
                }}
              >
                View all members →
              </Link>
            </div>
          ) : (
            <p style={{ color: '#64748b' }}>No members yet</p>
          )}
        </div>
      </div>
    </Layout>
  )
}
