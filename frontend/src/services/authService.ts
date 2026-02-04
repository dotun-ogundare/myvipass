import apiClient from '../lib/axios'
import type {
  ApiResponse,
  LoginRequest,
  LoginResponse,
  SelectDomainRequest,
  SelectDomainResponse,
  RefreshTokenRequest,
  BootstrapStatus,
  CreateAdminRequest,
  RegisterRequest,
} from '../types'

export const authService = {
  // Login
  async login(data: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    console.log('Login request data:', data)
    const response = await apiClient.post<ApiResponse<LoginResponse>>(
      '/auth/login',
      data
    )
    console.log('Login response:', response.data)
    return response.data
  },

  // Register
  async register(data: RegisterRequest): Promise<ApiResponse<number>> {
    const response = await apiClient.post<ApiResponse<number>>(
      '/auth/register',
      data
    )
    return response.data
  },

  // Select domain after login
  async selectDomain(
    data: SelectDomainRequest
  ): Promise<ApiResponse<SelectDomainResponse>> {
    const response = await apiClient.post<ApiResponse<SelectDomainResponse>>(
      '/auth/select-domain',
      data
    )
    return response.data
  },

  // Refresh token
  async refreshToken(
    data: RefreshTokenRequest
  ): Promise<ApiResponse<LoginResponse>> {
    const response = await apiClient.post<ApiResponse<LoginResponse>>(
      '/auth/refresh',
      data
    )
    return response.data
  },

  // Logout
  async logout(): Promise<ApiResponse<void>> {
    const response = await apiClient.post<ApiResponse<void>>('/auth/logout')
    return response.data
  },

  // Bootstrap - Check status
  async getBootstrapStatus(): Promise<ApiResponse<BootstrapStatus>> {
    const response = await apiClient.get<ApiResponse<BootstrapStatus>>(
      '/bootstrap/status'
    )
    return response.data
  },

  // Bootstrap - Create admin
  async createAdmin(data: CreateAdminRequest): Promise<ApiResponse<void>> {
    const response = await apiClient.post<ApiResponse<void>>(
      '/bootstrap/create-admin',
      data
    )
    return response.data
  },
}
