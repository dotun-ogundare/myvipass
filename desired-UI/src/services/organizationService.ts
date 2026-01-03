import api from '@/config/api'

export interface DomainOnboardingRequest {
  domainName: string
  domainAddress?: string
  domainInfo?: string
  type?: string
  subType?: string
  contactPhone?: string
  adminEmail: string
  logoUrl?: string
}

export interface DomainOnboardingResponse {
  domainId: string
  domainName: string
  adminUserId: string
  adminEmail: string
  message: string
}

export interface Domain {
  id: string
  name: string
  address?: string
  phone?: string
  type?: string
  subType?: string
  sector?: string
  info?: string
  logoUrl?: string
  status: string
  startDate?: string
  endDate?: string
  subscriptionEnd?: string
  createdAt: string
  updatedAt: string
}

const domainService = {
  /**
   * Onboard a new domain
   */
  async onboardDomain(
    request: DomainOnboardingRequest,
    logoFile?: File | null
  ): Promise<DomainOnboardingResponse> {
    const formData = new FormData()
    formData.append('domainName', request.domainName)
    formData.append('adminEmail', request.adminEmail)

    if (request.domainAddress)
      formData.append('domainAddress', request.domainAddress)
    if (request.domainInfo) formData.append('domainInfo', request.domainInfo)
    if (request.type) formData.append('type', request.type)
    if (request.subType) formData.append('subType', request.subType)
    if (request.contactPhone)
      formData.append('contactPhone', request.contactPhone)
    if (logoFile) formData.append('logo', logoFile)

    const response = await api.post<DomainOnboardingResponse>(
      '/domain/onboard',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    )
    return response.data
  },

  /**
   * Get all domains
   */
  async getAllDomains(): Promise<Domain[]> {
    const response = await api.get<Domain[]>('/domain')
    return response.data
  },

  /**
   * Get domains by status
   */
  async getDomainsByStatus(status: string): Promise<Domain[]> {
    const response = await api.get<Domain[]>(`/domain/status/${status}`)
    return response.data
  },

  /**
   * Get domain count by status
   */
  async getDomainCount(status: string): Promise<number> {
    const response = await api.get<number>(`/domain/count/${status}`)
    return response.data
  },

  /**
   * Update domain status
   */
  async updateDomainStatus(domainId: string, status: string): Promise<Domain> {
    const response = await api.patch<Domain>(
      `/domain/${domainId}/status`,
      null,
      {
        params: { status },
      }
    )
    return response.data
  },

  /**
   * Update domain details
   */
  async updateDomain(
    domainId: string,
    request: DomainOnboardingRequest,
    logoFile?: File | null
  ): Promise<Domain> {
    const formData = new FormData()
    formData.append('domainName', request.domainName)

    if (request.domainAddress)
      formData.append('domainAddress', request.domainAddress)
    if (request.domainInfo) formData.append('domainInfo', request.domainInfo)
    if (request.type) formData.append('type', request.type)
    if (request.subType) formData.append('subType', request.subType)
    if (request.contactPhone)
      formData.append('contactPhone', request.contactPhone)
    if (logoFile) formData.append('logo', logoFile)

    const response = await api.put<Domain>(`/domain/${domainId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  /**
   * Get all organizations (alias for getAllDomains)
   */
  async getAllOrganizations(): Promise<Domain[]> {
    return this.getAllDomains()
  },

  /**
   * Update organization (alias for updateDomain)
   */
  async updateOrganization(
    domainId: string,
    request: DomainOnboardingRequest,
    logoFile?: File | null
  ): Promise<Domain> {
    return this.updateDomain(domainId, request, logoFile)
  },

  /**
   * Update organization status (alias for updateDomainStatus)
   */
  async updateOrganizationStatus(
    domainId: string,
    status: string
  ): Promise<Domain> {
    return this.updateDomainStatus(domainId, status)
  },
}

export default domainService
