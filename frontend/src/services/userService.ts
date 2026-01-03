import apiClient from '../lib/axios'
import type { ApiResponse, User } from '../types'

export const userService = {
  /**
   * Get users by domain ID (for super admin)
   */
  async getUsersByDomainId(domainId: number): Promise<User[]> {
    try {
      const response = await apiClient.get<ApiResponse<User[]>>(
        `/users/domain/${domainId}`
      )
      return response.data.data
    } catch (error) {
      // Return empty array if endpoint doesn't exist yet
      console.warn('getUsersByDomainId not yet implemented in backend')
      return []
    }
  },

  /**
   * Get users by organization ID (alias for getUsersByDomainId)
   */
  async getUsersByOrganizationId(domainId: number): Promise<User[]> {
    return this.getUsersByDomainId(domainId)
  },
}

export default userService
