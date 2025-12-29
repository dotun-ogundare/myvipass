import apiClient from '../lib/axios'
import type {
  ApiResponse,
  PageResponse,
  Domain,
  DomainType,
  CreateDomainRequest,
  UpdateDomainRequest,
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
}
