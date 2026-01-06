import React from 'react'
import { useParams } from 'react-router-dom'
import {
  useAccount,
  useLockAccount,
  useUnlockAccount,
  useDeactivateAccount,
  useActivateAccount,
} from '../hooks/useAccounts'
import { useMembershipsByAccount } from '../hooks/useMemberships'
import { Layout } from '../components/Layout'
import { AccountStatus, MembershipStatus } from '../types'
import { formatRoles } from '../utils/roleDisplayUtils'

export const AccountDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const accountId = Number(id)

  const { data: accountData, isLoading, error } = useAccount(accountId)
  const { data: membershipsData } = useMembershipsByAccount(accountId, 0, 10)

  const lockAccount = useLockAccount()
  const unlockAccount = useUnlockAccount()
  const deactivateAccount = useDeactivateAccount()
  const activateAccount = useActivateAccount()

  const handleLock = async () => {
    if (confirm('Are you sure you want to lock this account?')) {
      await lockAccount.mutateAsync(accountId)
    }
  }

  const handleUnlock = async () => {
    await unlockAccount.mutateAsync(accountId)
  }

  const handleDeactivate = async () => {
    if (confirm('Are you sure you want to deactivate this account?')) {
      await deactivateAccount.mutateAsync(accountId)
    }
  }

  const handleActivate = async () => {
    await activateAccount.mutateAsync(accountId)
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

  if (error || !accountData) {
    return (
      <Layout>
        <div className="alert alert-error">Failed to load account details.</div>
      </Layout>
    )
  }

  const account = accountData.data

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

  const getMembershipStatusBadgeClass = (status: MembershipStatus) => {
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
        <div>
          <h1 className="page-title">
            {account.firstName} {account.lastName}
          </h1>
          <span className={`badge ${getStatusBadgeClass(account.status)}`}>
            {account.status}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {account.status === AccountStatus.ACTIVE && (
            <>
              <button
                onClick={handleLock}
                className="btn btn-warning"
                disabled={lockAccount.isPending}
              >
                Lock
              </button>
              <button
                onClick={handleDeactivate}
                className="btn btn-danger"
                disabled={deactivateAccount.isPending}
              >
                Deactivate
              </button>
            </>
          )}
          {account.status === AccountStatus.LOCKED && (
            <button
              onClick={handleUnlock}
              className="btn btn-success"
              disabled={unlockAccount.isPending}
            >
              Unlock
            </button>
          )}
          {account.status === AccountStatus.DEACTIVATED && (
            <button
              onClick={handleActivate}
              className="btn btn-success"
              disabled={activateAccount.isPending}
            >
              Activate
            </button>
          )}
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
            Account Information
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
                Username
              </p>
              <p style={{ fontWeight: '500' }}>{account.username}</p>
            </div>
            <div>
              <p
                style={{
                  fontSize: '0.75rem',
                  color: '#64748b',
                  marginBottom: '0.25rem',
                }}
              >
                Email
              </p>
              <p style={{ fontWeight: '500' }}>{account.email}</p>
              {account.isEmailVerified && (
                <span
                  className="badge badge-success"
                  style={{ marginTop: '0.25rem' }}
                >
                  Verified
                </span>
              )}
            </div>
            {account.phoneNumber && (
              <div>
                <p
                  style={{
                    fontSize: '0.75rem',
                    color: '#64748b',
                    marginBottom: '0.25rem',
                  }}
                >
                  Phone
                </p>
                <p style={{ fontWeight: '500' }}>{account.phoneNumber}</p>
                {account.isPhoneVerified && (
                  <span
                    className="badge badge-success"
                    style={{ marginTop: '0.25rem' }}
                  >
                    Verified
                  </span>
                )}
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
                Last Login
              </p>
              <p style={{ fontWeight: '500' }}>
                {account.lastLoginAt
                  ? new Date(account.lastLoginAt).toLocaleString()
                  : 'Never'}
              </p>
            </div>
            <div>
              <p
                style={{
                  fontSize: '0.75rem',
                  color: '#64748b',
                  marginBottom: '0.25rem',
                }}
              >
                Account Created
              </p>
              <p style={{ fontWeight: '500' }}>
                {new Date(account.createdAt).toLocaleDateString()}
              </p>
            </div>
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
            Domain Memberships
          </h2>
          {membershipsData && membershipsData.data.content.length > 0 ? (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {membershipsData.data.content.map((membership) => (
                <div
                  key={membership.membershipId}
                  style={{
                    padding: '0.75rem',
                    background: '#f8fafc',
                    borderRadius: '6px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.5rem',
                    }}
                  >
                    <p style={{ fontWeight: '500' }}>{membership.domainName}</p>
                    <span
                      className={`badge ${getMembershipStatusBadgeClass(
                        membership.status
                      )}`}
                    >
                      {membership.status}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    Roles: {formatRoles(membership.roles, undefined)}
                  </p>
                  {membership.profileTitle && (
                    <p style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      Title: {membership.profileTitle}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#64748b' }}>Not a member of any domains</p>
          )}
        </div>
      </div>
    </Layout>
  )
}
