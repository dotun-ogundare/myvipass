import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCreateDomain } from '../hooks/useDomains'
import { Layout } from '../components/Layout'
import { DomainType } from '../types'

export const CreateDomainPage: React.FC = () => {
  const [formData, setFormData] = useState({
    domainName: '',
    domainType: '' as DomainType,
    address: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
    contactEmail: '',
    contactPhone: '',
    timezone: 'UTC',
    businessHours: '',
  })
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const createDomain = useCreateDomain()

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      await createDomain.mutateAsync({
        ...formData,
        domainType: formData.domainType as DomainType,
        zipCode: formData.zipCode || undefined,
        contactPhone: formData.contactPhone || undefined,
        businessHours: formData.businessHours || undefined,
      })
      navigate('/domains')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create domain.')
    }
  }

  return (
    <Layout>
      <div className="page-header">
        <h1 className="page-title">Create Domain</h1>
      </div>

      <div className="card" style={{ maxWidth: '800px' }}>
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2">
            <div className="form-group">
              <label className="form-label" htmlFor="domainName">
                Domain Name *
              </label>
              <input
                id="domainName"
                name="domainName"
                type="text"
                className="form-input"
                value={formData.domainName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="domainType">
                Domain Type *
              </label>
              <select
                id="domainType"
                name="domainType"
                className="form-select"
                value={formData.domainType}
                onChange={handleChange}
                required
              >
                <option value="">Select type...</option>
                {Object.values(DomainType).map((type) => (
                  <option key={type} value={type}>
                    {type.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="address">
              Address *
            </label>
            <input
              id="address"
              name="address"
              type="text"
              className="form-input"
              value={formData.address}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid grid-cols-3">
            <div className="form-group">
              <label className="form-label" htmlFor="city">
                City *
              </label>
              <input
                id="city"
                name="city"
                type="text"
                className="form-input"
                value={formData.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="state">
                State *
              </label>
              <input
                id="state"
                name="state"
                type="text"
                className="form-input"
                value={formData.state}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="zipCode">
                Zip Code
              </label>
              <input
                id="zipCode"
                name="zipCode"
                type="text"
                className="form-input"
                value={formData.zipCode}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="country">
              Country *
            </label>
            <input
              id="country"
              name="country"
              type="text"
              className="form-input"
              value={formData.country}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid grid-cols-2">
            <div className="form-group">
              <label className="form-label" htmlFor="contactEmail">
                Contact Email *
              </label>
              <input
                id="contactEmail"
                name="contactEmail"
                type="email"
                className="form-input"
                value={formData.contactEmail}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="contactPhone">
                Contact Phone
              </label>
              <input
                id="contactPhone"
                name="contactPhone"
                type="tel"
                className="form-input"
                value={formData.contactPhone}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-2">
            <div className="form-group">
              <label className="form-label" htmlFor="timezone">
                Timezone *
              </label>
              <input
                id="timezone"
                name="timezone"
                type="text"
                className="form-input"
                value={formData.timezone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="businessHours">
                Business Hours
              </label>
              <input
                id="businessHours"
                name="businessHours"
                type="text"
                className="form-input"
                placeholder="e.g., Mon-Fri 9AM-5PM"
                value={formData.businessHours}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={createDomain.isPending}
            >
              {createDomain.isPending ? 'Creating...' : 'Create Domain'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/domains')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </Layout>
  )
}
