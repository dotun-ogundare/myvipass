import api from '@/config/api'

export interface SetupPasswordRequest {
  token: string
  password: string
  fullName: string
}

export interface TokenVerificationResponse {
  valid: boolean
  email: string
  domainName: string
  message: string
}

const passwordSetupService = {
  /**
   * Verify a password setup token
   */
  async verifyToken(token: string): Promise<TokenVerificationResponse> {
    const response = await api.get<TokenVerificationResponse>(
      `/auth/verify-token/${token}`
    )
    return response.data
  },

  /**
   * Setup password using token
   */
  async setupPassword(request: SetupPasswordRequest) {
    const response = await api.post('/auth/setup-password', request)
    return response.data.data
  },
}

export default passwordSetupService
