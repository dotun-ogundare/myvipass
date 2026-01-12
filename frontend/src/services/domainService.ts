import apiClient from '../lib/axios'
import type {
  ApiResponse,
  PageResponse,
  Domain,
  DomainType,
  CreateDomainRequest,
  UpdateDomainRequest,
  DomainOnboardingRequest,
} from '../types'

export const domainService = {
  // Create domain
  async createDomain(data: CreateDomainRequest): Promise<ApiResponse<Domain>> {
    const response = await apiClient.post<ApiResponse<Domain>>('/domains', data)
    return response.data
  },

  // Get domain by ID
  async getDomain(domainId: number): Promise<ApiResponse<Domain>> {
    const response = await apiClient.get<ApiResponse<Domain>>(
      `/domains/${domainId}`
    )
    return response.data
  },

  // Get all domains (paginated)
  async getDomains(
    page: number = 0,
    size: number = 20
  ): Promise<ApiResponse<PageResponse<Domain>>> {
    const response = await apiClient.get<ApiResponse<PageResponse<Domain>>>(
      '/domains',
      {
        params: { page, size },
      }
    )
    return response.data
  },

  // Get domains by type
  async getDomainsByType(
    type: DomainType,
    page: number = 0,
    size: number = 20
  ): Promise<ApiResponse<PageResponse<Domain>>> {
    const response = await apiClient.get<ApiResponse<PageResponse<Domain>>>(
      `/domains/type/${type}`,
      {
        params: { page, size },
      }
    )
    return response.data
  },

  // Search domains
  async searchDomains(
    query: string,
    page: number = 0,
    size: number = 20
  ): Promise<ApiResponse<PageResponse<Domain>>> {
    const response = await apiClient.get<ApiResponse<PageResponse<Domain>>>(
      '/domains/search',
      {
        params: { query, page, size },
      }
    )
    return response.data
  },

  // Get event domains (ESTATE, EVENT_CENTER, etc.)
  async getEventDomains(
    page: number = 0,
    size: number = 20
  ): Promise<ApiResponse<PageResponse<Domain>>> {
    const response = await apiClient.get<ApiResponse<PageResponse<Domain>>>(
      '/domains/events',
      {
        params: { page, size },
      }
    )
    return response.data
  },

  // Update domain
  async updateDomain(
    domainId: number,
    data: UpdateDomainRequest
  ): Promise<ApiResponse<Domain>> {
    const response = await apiClient.put<ApiResponse<Domain>>(
      `/domains/${domainId}`,
      data
    )
    return response.data
  },

  // Suspend domain
  async suspendDomain(domainId: number): Promise<ApiResponse<void>> {
    const response = await apiClient.post<ApiResponse<void>>(
      `/domains/${domainId}/suspend`
    )
    return response.data
  },

  // Activate domain
  async activateDomain(domainId: number): Promise<ApiResponse<void>> {
    const response = await apiClient.post<ApiResponse<void>>(
      `/domains/${domainId}/activate`
    )
    return response.data
  },

  // Archive domain
  async archiveDomain(domainId: number): Promise<ApiResponse<void>> {
    const response = await apiClient.post<ApiResponse<void>>(
      `/domains/${domainId}/archive`
    )
    return response.data
  },

  // Get domain count by type
  async getDomainCount(type: DomainType): Promise<ApiResponse<number>> {
    const response = await apiClient.get<ApiResponse<number>>(
      `/domains/count/${type}`
    )
    return response.data
  },

  // Get all domains without pagination (for super admin)
  async getAllDomains(): Promise<Domain[]> {
    try {
      // Try to fetch all domains without pagination
      const response = await apiClient.get<ApiResponse<Domain[]>>(
        '/domains/all'
      )
      return response.data.data
    } catch (error) {
      // Fallback to paginated endpoint with large size
      const response = await apiClient.get<ApiResponse<PageResponse<Domain>>>(
        '/domains',
        {
          params: { page: 0, size: 1000 },
        }
      )
      return response.data.data.content
    }
  },

  // Onboard a new domain (for super admin)
  async onboardDomain(
    request: DomainOnboardingRequest,
    logoFile?: File | null
  ): Promise<ApiResponse<Domain>> {
    const formData = new FormData()

    // Create the JSON data part
    const dataBlob = new Blob([JSON.stringify(request)], {
      type: 'application/json',
    })
    formData.append('data', dataBlob)

    // Add logo file if provided
    if (logoFile) {
      formData.append('logo', logoFile)
    }

    const response = await apiClient.post<ApiResponse<Domain>>(
      '/domains/onboard',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    )
    return response.data
  },

  // Update domain status (for super admin)
  async updateDomainStatus(
    domainId: number,
    status: string
  ): Promise<ApiResponse<Domain>> {
    const response = await apiClient.patch<ApiResponse<Domain>>(
      `/domains/${domainId}/status`,
      null,
      {
        params: { status },
      }
    )
    return response.data
  },

  // Update domain with form data (for super admin)
  async updateDomainWithFormData(
    domainId: number,
    request: UpdateDomainRequest,
    logoFile?: File | null
  ): Promise<ApiResponse<Domain>> {
    const formData = new FormData()

    // Create data object with all fields
    const data: any = {}
    if (request.domainName) data.domainName = request.domainName
    if (request.address) data.address = request.address
    if (request.city) data.city = request.city
    if (request.state) data.state = request.state
    if (request.country) data.country = request.country
    if (request.zipCode) data.zipCode = request.zipCode
    if (request.contactEmail) data.contactEmail = request.contactEmail
    if (request.contactPhone) data.contactPhone = request.contactPhone
    if (request.timezone) data.timezone = request.timezone
    if (request.businessHours) data.businessHours = request.businessHours

    // Append as JSON string to match @RequestPart("data")
    formData.append(
      'data',
      new Blob([JSON.stringify(data)], { type: 'application/json' })
    )

    if (logoFile) formData.append('logo', logoFile)

    const response = await apiClient.put<ApiResponse<Domain>>(
      `/domains/${domainId}/with-logo`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    )
    return response.data
  },
}
