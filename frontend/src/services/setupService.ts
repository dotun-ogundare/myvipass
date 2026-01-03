import axios from '../lib/axios'

export interface CompleteSetupRequest {
  setupToken: string
  fullName: string
  password: string
  phone?: string
}

export const setupService = {
  completeSetup: async (request: CompleteSetupRequest): Promise<void> => {
    await axios.post('/auth/complete-setup', request)
  },
}
