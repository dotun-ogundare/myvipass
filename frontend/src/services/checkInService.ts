import axiosInstance from '../lib/axios'

export interface CheckInRequest {
  qrPayload?: string
  smsCode?: string
  securityNote?: string
  actualCompanions?: number
  actualVehicles?: number
}

export interface CheckInResponse {
  appointmentId: number
  // Visitor Information
  visitorName: string
  visitorEmail: string
  visitorPhone: string
  visitorGender: string
  identityVerificationType: string
  // Host Information
  hostName: string
  hostPosition: string
  hostUnit: string
  hostDepartment: string
  hostEmail: string
  hostPhone: string
  // Appointment Details
  appointmentStart: string
  appointmentEnd: string
  purpose: string
  securityNote?: string
  // Companions and Vehicles
  permittedCompanions: number
  companionDetails?: string
  permittedVehicles: number
  vehicleDetails?: string
  // Payment Info
  isPaid: boolean
  amountPaid?: number
  // Status
  status: string
  checkedInAt?: string
  // Validation
  isValid: boolean
  validationMessage: string
}

export const checkInService = {
  /**
   * Check in a visitor using QR code or SMS code
   */
  async checkIn(request: CheckInRequest): Promise<CheckInResponse> {
    const response = await axiosInstance.post<{
      success: boolean
      data: CheckInResponse
    }>('/appointments/check-in', request)
    return response.data.data
  },
}
