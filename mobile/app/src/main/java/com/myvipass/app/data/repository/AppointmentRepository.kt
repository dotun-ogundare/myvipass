package com.myvipass.app.data.repository

import com.myvipass.app.data.api.AppointmentApi
import com.myvipass.app.data.model.*
import com.myvipass.app.util.Result
import com.myvipass.app.util.safeApiCall
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Repository for appointment operations.
 */
@Singleton
class AppointmentRepository @Inject constructor(
    private val appointmentApi: AppointmentApi
) {
    /**
     * Create a new appointment.
     */
    suspend fun createAppointment(request: CreateAppointmentRequest): Result<Appointment> {
        return safeApiCall { appointmentApi.createAppointment(request) }
    }
    
    /**
     * Update an existing appointment.
     */
    suspend fun updateAppointment(appointmentId: String, request: UpdateAppointmentRequest): Result<Appointment> {
        return safeApiCall { appointmentApi.updateAppointment(appointmentId, request) }
    }
    
    /**
     * Cancel an appointment.
     */
    suspend fun cancelAppointment(appointmentId: String): Result<Unit> {
        return safeApiCall { appointmentApi.cancelAppointment(appointmentId) }
    }
    
    /**
     * Get appointment by ID.
     */
    suspend fun getAppointment(appointmentId: String): Result<Appointment> {
        return safeApiCall { appointmentApi.getAppointment(appointmentId) }
    }
    
    /**
     * Get all appointments (admin/security).
     */
    suspend fun getAllAppointments(page: Int = 0, size: Int = 20): Result<PageResponse<Appointment>> {
        return safeApiCall { appointmentApi.getAllAppointments(page, size) }
    }
    
    /**
     * Get appointments created by current user.
     */
    suspend fun getMyAppointments(page: Int = 0, size: Int = 20): Result<PageResponse<Appointment>> {
        return safeApiCall { appointmentApi.getMyAppointments(page, size) }
    }
    
    /**
     * Get appointments by status.
     */
    suspend fun getAppointmentsByStatus(
        status: AppointmentStatus,
        page: Int = 0,
        size: Int = 20
    ): Result<PageResponse<Appointment>> {
        return safeApiCall { appointmentApi.getAppointmentsByStatus(status.name, page, size) }
    }
    
    /**
     * Get appointment history.
     */
    suspend fun getAppointmentHistory(appointmentId: String): Result<List<AppointmentEvent>> {
        return safeApiCall { appointmentApi.getAppointmentHistory(appointmentId) }
    }
    
    /**
     * Validate QR or SMS code.
     */
    suspend fun validateCode(request: CheckInRequest): Result<CheckInResponse> {
        return safeApiCall { appointmentApi.validateCode(request) }
    }
    
    /**
     * Check in a visitor.
     */
    suspend fun checkIn(request: CheckInRequest): Result<CheckInResponse> {
        return safeApiCall { appointmentApi.checkIn(request) }
    }
    
    /**
     * Check out a visitor.
     */
    suspend fun checkOut(request: CheckInRequest): Result<CheckInResponse> {
        return safeApiCall { appointmentApi.checkOut(request) }
    }
    
    /**
     * Get invitations received by user.
     */
    suspend fun getMyInvitations(page: Int = 0, size: Int = 20): Result<PageResponse<Appointment>> {
        return safeApiCall { appointmentApi.getMyInvitations(page, size) }
    }
}
