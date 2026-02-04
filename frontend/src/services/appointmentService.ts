import { apiClient } from '../lib/axios'
import type {
  ApiResponse,
  PageResponse,
  Appointment,
  CreateAppointmentRequest,
  UpdateAppointmentRequest,
  AppointmentEvent,
  AppointmentStatus,
} from '../types'

/**
 * Appointment Service
 *
 * Handles all appointment-related API calls
 */
export const appointmentService = {
  /**
   * Create a new appointment
   */
  async createAppointment(
    data: CreateAppointmentRequest
  ): Promise<Appointment> {
    const response = await apiClient.post<ApiResponse<Appointment>>(
      '/appointments',
      data
    )
    return response.data.data
  },

  /**
   * Update an existing appointment
   */
  async updateAppointment(
    appointmentId: string,
    data: UpdateAppointmentRequest
  ): Promise<Appointment> {
    const response = await apiClient.put<ApiResponse<Appointment>>(
      `/appointments/${appointmentId}`,
      data
    )
    return response.data.data
  },

  /**
   * Cancel an appointment
   */
  async cancelAppointment(appointmentId: string): Promise<void> {
    await apiClient.delete(`/appointments/${appointmentId}`)
  },

  /**
   * Get appointment by ID
   */
  async getAppointment(appointmentId: string): Promise<Appointment> {
    const response = await apiClient.get<ApiResponse<Appointment>>(
      `/appointments/${appointmentId}`
    )
    return response.data.data
  },

  /**
   * Get all appointments in domain (paginated)
   * Admin/Security only
   */
  async getAllAppointments(params?: {
    page?: number
    size?: number
    sort?: string
  }): Promise<Appointment[]> {
    const response = await apiClient.get<
      ApiResponse<PageResponse<Appointment>>
    >('/appointments', { params })
    return response.data.data.content
  },

  /**
   * Get appointments created by current user
   */
  async getMyAppointments(params?: {
    page?: number
    size?: number
    sort?: string
  }): Promise<Appointment[]> {
    const response = await apiClient.get<
      ApiResponse<PageResponse<Appointment>>
    >('/appointments/my-appointments', { params })
    return response.data.data.content
  },

  /**
   * Get appointments by status
   */
  async getAppointmentsByStatus(
    status: AppointmentStatus,
    params?: {
      page?: number
      size?: number
      sort?: string
    }
  ): Promise<Appointment[]> {
    const response = await apiClient.get<
      ApiResponse<PageResponse<Appointment>>
    >(`/appointments/status/${status}`, { params })
    return response.data.data.content
  },

  /**
   * Get appointment history (events)
   */
  async getAppointmentHistory(
    appointmentId: string
  ): Promise<AppointmentEvent[]> {
    const response = await apiClient.get<ApiResponse<AppointmentEvent[]>>(
      `/appointments/${appointmentId}/history`
    )
    return response.data.data
  },

  /**
   * Get all invitations/appointments received by the current user's email
   * This works across all domains
   */
  async getMyInvitations(params?: {
    page?: number
    size?: number
    sort?: string
  }): Promise<PageResponse<Appointment>> {
    const response = await apiClient.get<
      ApiResponse<PageResponse<Appointment>>
    >('/appointments/my-invitations', { params })
    return response.data.data
  },
}
