import React, { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useMembershipsByDomain } from '../hooks/useMemberships'
import { useAuth } from '../contexts/AuthContext'
import { Layout } from '../components/Layout'
import { MembershipStatus } from '../types'
import { getRoleDisplayName } from '../utils/roleDisplayUtils'

export const MembershipsPage: React.FC = () => {
  const [searchParams] = useSearchParams()
  const { activeDomain } = useAuth()
  const navigate = useNavigate()

  const domainIdParam = searchParams.get('domain')
  const domainId = domainIdParam
    ? Number(domainIdParam)
    : activeDomain?.domainId

  const [page, setPage] = useState(0)
  const size = 20

  const { data, isLoading, error } = useMembershipsByDomain(
    domainId || 0,
    page,
    size
  )

  if (!domainId) {
    return (
      <Layout>
        <div className="alert alert-warning">Please select a domain first.</div>
      </Layout>
    )
  }

  const getStatusBadgeClass = (status: MembershipStatus) => {
    switch (status) {
      case MembershipStatus.ACTIVE:
        return 'badge-success'
      case MembershipStatus.SUSPENDED:
        return 'badge-warning'
      case MembershipStatus.REVOKED:
        return 'badge-error'
      default:
        return 'badge-info'
    }
  }

  return (
    <Layout>
      <div className="page-header">
        <h1 className="page-title">Domain Memberships</h1>
        <button
          onClick={() => navigate('/memberships/new')}
          className="btn btn-primary"
        >
          Add Member
        </button>
      </div>

      <div className="card">
        {isLoading && (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <div className="spinner" style={{ margin: '0 auto' }}></div>
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            Failed to load memberships. Please try again.
          </div>
        )}

        {data && (
          <>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Member Name</th>
                    <th>Roles</th>
                    <th>Title</th>
                    <th>Department</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Last Access</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.content.map((membership) => (
                    <tr key={membership.membershipId}>
                      <td style={{ fontWeight: '500' }}>
                        {membership.accountFullName}
                      </td>
                      <td>
                        <div
                          style={{
                            display: 'flex',
                            gap: '0.25rem',
                            flexWrap: 'wrap',
                          }}
                        >
                          {membership.roles.map((role) => (
                            <span key={role} className="badge badge-info">
                              {getRoleDisplayName(
                                role,
                                activeDomain?.domainType
                              )}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>{membership.profileTitle || '-'}</td>
                      <td>{membership.profileDepartment || '-'}</td>
                      <td>
                        <span
                          className={`badge ${getStatusBadgeClass(
                            membership.status
                          )}`}
                        >
                          {membership.status}
                        </span>
                      </td>
                      <td>
                        {new Date(membership.joinedAt).toLocaleDateString()}
                      </td>
                      <td>
                        {membership.lastAccessAt
                          ? new Date(
                              membership.lastAccessAt
                            ).toLocaleDateString()
                          : 'Never'}
                      </td>
                      <td>
                        <button
                          onClick={() =>
                            navigate(`/memberships/${membership.membershipId}`)
                          }
                          className="btn btn-secondary"
                          style={{
                            fontSize: '0.75rem',
                            padding: '0.375rem 0.75rem',
                          }}
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {data.data.totalPages > 1 && (
              <div className="pagination">
                <button
                  className="pagination-btn"
                  onClick={() => setPage(page - 1)}
                  disabled={data.data.first}
                >
                  Previous
                </button>
                <span style={{ padding: '0 1rem', color: '#64748b' }}>
                  Page {data.data.number + 1} of {data.data.totalPages}
                </span>
                <button
                  className="pagination-btn"
                  onClick={() => setPage(page + 1)}
                  disabled={data.data.last}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  )
}
