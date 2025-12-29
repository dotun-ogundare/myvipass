import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDomains, useSearchDomains } from '../hooks/useDomains'
import { Layout } from '../components/Layout'
import { DomainStatus } from '../types'

export const DomainsPage: React.FC = () => {
  const [page, setPage] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const size = 20

  const domainsQuery = useDomains(page, size)
  const searchQueryResults = useSearchDomains(searchQuery, page, size)

  const activeQuery = searchQuery ? searchQueryResults : domainsQuery
  const { data, isLoading, error } = activeQuery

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
        <h1 className="page-title">Domains</h1>
        <Link to="/domains/new" className="btn btn-primary">
          Create Domain
        </Link>
      </div>

      <div className="card">
        <div className="search-box" style={{ marginBottom: '1.5rem' }}>
          <input
            type="text"
            className="search-input"
            placeholder="Search domains..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {isLoading && (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <div className="spinner" style={{ margin: '0 auto' }}></div>
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            Failed to load domains. Please try again.
          </div>
        )}

        {data && (
          <>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Location</th>
                    <th>Members</th>
                    <th>Visitors</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.content.map((domain) => (
                    <tr key={domain.domainId}>
                      <td>
                        <Link
                          to={`/domains/${domain.domainId}`}
                          style={{
                            color: '#2563eb',
                            textDecoration: 'none',
                            fontWeight: '500',
                          }}
                        >
                          {domain.domainName}
                        </Link>
                      </td>
                      <td>{domain.domainType}</td>
                      <td>
                        <span
                          className={`badge ${getStatusBadgeClass(
                            domain.status
                          )}`}
                        >
                          {domain.status}
                        </span>
                      </td>
                      <td>
                        {domain.city}, {domain.state}
                      </td>
                      <td>{domain.totalMembers}</td>
                      <td>{domain.totalVisitors}</td>
                      <td>
                        <Link
                          to={`/domains/${domain.domainId}`}
                          className="btn btn-secondary"
                          style={{
                            fontSize: '0.75rem',
                            padding: '0.375rem 0.75rem',
                          }}
                        >
                          View
                        </Link>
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
