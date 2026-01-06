import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import '../styles/global.css'

export const SelectDomainPage: React.FC = () => {
  const [selectedDomainId, setSelectedDomainId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { availableDomains, selectDomain, isSuperAdmin } = useAuth()
  const navigate = useNavigate()

  // Format roles to show only the highest role
  const formatRoles = (rolesString: string): string => {
    if (!rolesString) return 'User'

    const roleHierarchy: Record<string, number> = {
      DOMAIN_CHIEF_ADMIN: 4,
      CHIEF_ADMIN: 4,
      DOMAIN_ADMIN: 3,
      ADMIN: 3,
      DOMAIN_SECURITY_CONTROL: 2,
      SECURITY_CONTROL: 2,
      DOMAIN_USER: 1,
      USER: 1,
    }

    const roles = rolesString.split(',').map((r) => r.trim())

    // Find the highest role
    let highestRole = roles[0]
    let highestPriority = 0

    roles.forEach((role) => {
      const cleaned = role.replace('ROLE_', '').replace('DOMAIN_', '')
      const priority = roleHierarchy[cleaned] || 0
      if (priority > highestPriority) {
        highestPriority = priority
        highestRole = role
      }
    })

    // Format the highest role for display
    const cleaned = highestRole.replace('ROLE_', '').replace('DOMAIN_', '')
    return cleaned
      .split('_')
      .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ')
  }

  // Redirect super admins to dashboard
  useEffect(() => {
    if (isSuperAdmin) {
      navigate('/', { replace: true })
    }
  }, [isSuperAdmin, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedDomainId) {
      setError('Please select a domain')
      return
    }

    setError('')
    setIsLoading(true)

    try {
      await selectDomain(selectedDomainId)
      navigate('/')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to select domain.')
    } finally {
      setIsLoading(false)
    }
  }

  if (availableDomains.length === 0) {
    return (
      <div style={containerStyle}>
        <div className="card" style={cardStyle}>
          <h1 style={titleStyle}>No Domains Available</h1>
          <p style={subtitleStyle}>
            You are not a member of any domains. Please contact your
            administrator.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div style={containerStyle}>
      <div className="card" style={cardStyle}>
        <h1 style={titleStyle}>Select Domain</h1>
        <p style={subtitleStyle}>Choose a domain to continue</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="domain">
              Domain
            </label>
            <select
              id="domain"
              className="form-select"
              value={selectedDomainId || ''}
              onChange={(e) => setSelectedDomainId(Number(e.target.value))}
              required
            >
              <option value="">Select a domain...</option>
              {availableDomains.map((domain) => (
                <option key={domain.domainId} value={domain.domainId}>
                  {domain.domainName} ({domain.domainType})
                </option>
              ))}
            </select>
          </div>

          {selectedDomainId &&
            (() => {
              const selectedDomain = availableDomains.find(
                (d) => d.domainId === selectedDomainId
              )
              const roleDisplay = selectedDomain?.roles
                ? formatRoles(selectedDomain.roles)
                : 'User'
              return (
                <div style={rolesContainerStyle}>
                  <p style={rolesLabelStyle}>Your role:</p>
                  <div style={rolesListStyle}>
                    <span className="badge badge-info">{roleDisplay}</span>
                  </div>
                </div>
              )
            })()}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isLoading}
            style={{ width: '100%', marginTop: '1rem' }}
          >
            {isLoading ? 'Connecting...' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  )
}

const containerStyle: React.CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  padding: '1rem',
}

const cardStyle: React.CSSProperties = {
  maxWidth: '500px',
  width: '100%',
}

const titleStyle: React.CSSProperties = {
  fontSize: '1.875rem',
  fontWeight: '700',
  color: '#1e293b',
  marginBottom: '0.5rem',
  textAlign: 'center',
}

const subtitleStyle: React.CSSProperties = {
  color: '#64748b',
  marginBottom: '2rem',
  textAlign: 'center',
}

const rolesContainerStyle: React.CSSProperties = {
  marginTop: '1rem',
  padding: '1rem',
  background: '#f8fafc',
  borderRadius: '6px',
}

const rolesLabelStyle: React.CSSProperties = {
  fontSize: '0.875rem',
  fontWeight: '500',
  marginBottom: '0.5rem',
  color: '#64748b',
}

const rolesListStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '0.5rem',
}
