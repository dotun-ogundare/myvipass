import api from '@/config/api'
import { LoginRequest, AuthResponse, ApiResponse } from '@/types'

export const authService = {
  /**
   * Login user
   */
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>(
      '/auth/login',
      credentials
    )
    return response.data.data!
  },

  /**
   * Logout user
   */
  logout: async (): Promise<void> => {
    // Clear local storage
    localStorage.removeItem('vipass_token')
    localStorage.removeItem('vipass_user')
    localStorage.removeItem('vipass_refresh_token')
  },

  /**
   * Get current user
   */
  getCurrentUser: () => {
    const userStr = localStorage.getItem('vipass_user')
    if (userStr) {
      try {
        return JSON.parse(userStr)
      } catch {
        return null
      }
    }
    return null
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('vipass_token')
  },
}
