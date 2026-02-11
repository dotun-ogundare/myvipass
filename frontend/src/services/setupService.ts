import axios from '../lib/axios'

export interface CompleteSetupRequest {
  setupToken: string
  fullName: string
  password: string
  phone?: string
  domainData?: UpdateDomainData
  discoverySource?: string
  referralCodeUsed?: string
  passwordStrengthScore?: number
}

export interface UpdateDomainData {
  domainName?: string
  address?: string
  city?: string
  state?: string
  country?: string
  info?: string
  contactPhone?: string
}

export interface DomainSetupInfo {
  domainId: number
  domainName: string
  domainType: string
  address: string
  city: string
  state: string
  country: string
  info: string
  contactPhone: string
  chiefAdminEmail: string
  logoUrl?: string
  role?: string
}

export const setupService = {
  // Get domain information using setup token
  getDomainInfo: async (token: string): Promise<DomainSetupInfo> => {
    const response = await axios.get(`/auth/setup-info?token=${token}`)
    return response.data.data
  },

  completeSetup: async (
    request: CompleteSetupRequest,
    logoFile?: File,
  ): Promise<void> => {
    const formData = new FormData()

    // Add the request as a JSON blob
    formData.append(
      'request',
      new Blob([JSON.stringify(request)], { type: 'application/json' }),
    )

    // Add logo file if provided
    if (logoFile) {
      formData.append('logo', logoFile)
    }

    await axios.post('/auth/complete-setup', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
}
