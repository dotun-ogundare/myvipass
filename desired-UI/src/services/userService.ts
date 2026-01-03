import api from '@/config/api'
import { User } from '@/types'

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

const userService = {
  /**
   * Get users by domain ID (for super admin)
   */
  async getUsersByDomainId(domainId: string): Promise<User[]> {
    const response = await api.get<ApiResponse<User[]>>(
      `/users/domain/${domainId}`
    )
    return response.data.data
  },

  /**
   * Get users by organization ID (alias for getUsersByDomainId)
   */
  async getUsersByOrganizationId(domainId: string): Promise<User[]> {
    return this.getUsersByDomainId(domainId)
  },
}

export default userService
