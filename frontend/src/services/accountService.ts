import apiClient from '../lib/axios'
import type {
  ApiResponse,
  PageResponse,
  Account,
  CreateAccountRequest,
  ChangePasswordRequest,
} from '../types'

export const accountService = {
  // Create account
  async createAccount(
    data: CreateAccountRequest,
  ): Promise<ApiResponse<Account>> {
    const response = await apiClient.post<ApiResponse<Account>>(
      '/accounts',
      data,
    )
    return response.data
  },

  // Get account by ID
  async getAccount(accountId: number): Promise<ApiResponse<Account>> {
    const response = await apiClient.get<ApiResponse<Account>>(
      `/accounts/${accountId}`,
    )
    return response.data
  },

  // Get all accounts (paginated)
  async getAccounts(
    page: number = 0,
    size: number = 20,
  ): Promise<ApiResponse<PageResponse<Account>>> {
    const response = await apiClient.get<ApiResponse<PageResponse<Account>>>(
      '/accounts',
      {
        params: { page, size },
      },
    )
    return response.data
  },

  // Search accounts
  async searchAccounts(
    query: string,
    page: number = 0,
    size: number = 20,
  ): Promise<ApiResponse<PageResponse<Account>>> {
    const response = await apiClient.get<ApiResponse<PageResponse<Account>>>(
      '/accounts/search',
      {
        params: { query, page, size },
      },
    )
    return response.data
  },

  // Change password
  async changePassword(
    data: ChangePasswordRequest,
  ): Promise<ApiResponse<void>> {
    const response = await apiClient.post<ApiResponse<void>>(
      '/accounts/change-password',
      data,
    )
    return response.data
  },

  // Lock account
  async lockAccount(accountId: number): Promise<ApiResponse<void>> {
    const response = await apiClient.post<ApiResponse<void>>(
      `/accounts/${accountId}/lock`,
    )
    return response.data
  },

  // Unlock account
  async unlockAccount(accountId: number): Promise<ApiResponse<void>> {
    const response = await apiClient.post<ApiResponse<void>>(
      `/accounts/${accountId}/unlock`,
    )
    return response.data
  },

  // Deactivate account
  async deactivateAccount(accountId: number): Promise<ApiResponse<void>> {
    const response = await apiClient.post<ApiResponse<void>>(
      `/accounts/${accountId}/deactivate`,
    )
    return response.data
  },

  // Activate account
  async activateAccount(accountId: number): Promise<ApiResponse<void>> {
    const response = await apiClient.post<ApiResponse<void>>(
      `/accounts/${accountId}/activate`,
    )
    return response.data
  },

  // Update account profile
  async updateAccount(
    accountId: number,
    data: { fullName?: string; phone?: string },
  ): Promise<ApiResponse<Account>> {
    const response = await apiClient.put<ApiResponse<Account>>(
      `/accounts/${accountId}`,
      data,
    )
    return response.data
  },

  // Get referral status (returns referral code if subscribed, null otherwise)
  async getReferralStatus(): Promise<ApiResponse<string | null>> {
    const response = await apiClient.get<ApiResponse<string | null>>(
      '/accounts/me/referral',
    )
    return response.data
  },

  // Subscribe to referral program (generates unique referral code)
  async subscribeToReferralProgram(): Promise<ApiResponse<string>> {
    const response = await apiClient.post<ApiResponse<string>>(
      '/accounts/me/referral/subscribe',
    )
    return response.data
  },
}
