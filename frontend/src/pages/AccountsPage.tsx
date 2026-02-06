import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccounts, useSearchAccounts } from '../hooks/useAccounts'
import { ModernLayout } from '../components/ModernLayout'
import { AccountStatus } from '../types'

export const AccountsPage: React.FC = () => {
  const [page, setPage] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const size = 20

  const accountsQuery = useAccounts(page, size)
  const searchQueryResults = useSearchAccounts(searchQuery, page, size)

  const activeQuery = searchQuery ? searchQueryResults : accountsQuery
  const { data, isLoading, error } = activeQuery

  const getStatusBadgeClass = (status: AccountStatus) => {
    switch (status) {
      case AccountStatus.ACTIVE:
        return 'badge-success'
      case AccountStatus.LOCKED:
        return 'badge-warning'
      case AccountStatus.DEACTIVATED:
        return 'badge-error'
      default:
        return 'badge-info'
    }
  }

  return (
    <ModernLayout>
      <div className="page-header">
        <h1 className="page-title">Accounts</h1>
        <Link to="/register" className="btn btn-primary">
          Create Account
        </Link>
      </div>

      <div className="card">
        <div className="search-box" style={{ marginBottom: '1.5rem' }}>
          <input
            type="text"
            className="search-input"
            placeholder="Search accounts..."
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
            Failed to load accounts. Please try again.
          </div>
        )}

        {data && (
          <>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Last Login</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.content.map((account) => (
                    <tr key={account.accountId}>
                      <td>
                        <Link
                          to={`/accounts/${account.accountId}`}
                          style={{
                            color: '#2563eb',
                            textDecoration: 'none',
                            fontWeight: '500',
                          }}
                        >
                          {account.firstName} {account.lastName}
                        </Link>
                      </td>
                      <td>{account.username}</td>
                      <td>{account.email}</td>
                      <td>{account.phoneNumber || '-'}</td>
                      <td>
                        <span
                          className={`badge ${getStatusBadgeClass(
                            account.status
                          )}`}
                        >
                          {account.status}
                        </span>
                      </td>
                      <td>
                        {account.lastLoginAt
                          ? new Date(account.lastLoginAt).toLocaleDateString()
                          : 'Never'}
                      </td>
                      <td>
                        <Link
                          to={`/accounts/${account.accountId}`}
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
    </ModernLayout>
  )
}
