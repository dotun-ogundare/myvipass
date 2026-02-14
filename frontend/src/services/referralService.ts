import apiClient from '../lib/axios'
import type { ApiResponse, PageResponse } from '../types'

export interface ReferralResponse {
  id: number
  inviteeId: number
  inviteeName: string
  inviteeEmail: string
  referredAt: string
}

export const referralService = {
  // Get all accounts referred by the current user
  async getMyReferrals(
    page: number = 0,
    size: number = 20,
  ): Promise<ApiResponse<PageResponse<ReferralResponse>>> {
    const response = await apiClient.get<
      ApiResponse<PageResponse<ReferralResponse>>
    >('/referrals/me', {
      params: { page, size },
    })
    return response.data
  },

  // Get count of referrals made by the current user
  async getMyReferralCount(): Promise<ApiResponse<number>> {
    const response = await apiClient.get<ApiResponse<number>>(
      '/referrals/me/count',
    )
    return response.data
  },
}
