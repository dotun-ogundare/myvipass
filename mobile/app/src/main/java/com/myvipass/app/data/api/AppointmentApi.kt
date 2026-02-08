package com.myvipass.app.data.api

import com.myvipass.app.data.model.*
import retrofit2.Response
import retrofit2.http.*

/**
 * Appointment management API endpoints.
 */
interface AppointmentApi {
    
    /**
     * Create a new appointment.
     */
    @POST("appointments")
    suspend fun createAppointment(@Body request: CreateAppointmentRequest): Response<ApiResponse<Appointment>>
    
    /**
     * Update an existing appointment.
     */
    @PUT("appointments/{appointmentId}")
    suspend fun updateAppointment(
        @Path("appointmentId") appointmentId: String,
        @Body request: UpdateAppointmentRequest
    ): Response<ApiResponse<Appointment>>
    
    /**
     * Cancel an appointment.
     */
    @DELETE("appointments/{appointmentId}")
    suspend fun cancelAppointment(@Path("appointmentId") appointmentId: String): Response<ApiResponse<Unit>>
    
    /**
     * Get appointment by ID.
     */
    @GET("appointments/{appointmentId}")
    suspend fun getAppointment(@Path("appointmentId") appointmentId: String): Response<ApiResponse<Appointment>>
    
    /**
     * Get all appointments in domain (paginated).
     * Admin/Security only.
     */
    @GET("appointments")
    suspend fun getAllAppointments(
        @Query("page") page: Int = 0,
        @Query("size") size: Int = 20,
        @Query("sort") sort: String = "appointmentStart,desc"
    ): Response<ApiResponse<PageResponse<Appointment>>>
    
    /**
     * Get appointments created by current user.
     */
    @GET("appointments/my-appointments")
    suspend fun getMyAppointments(
        @Query("page") page: Int = 0,
        @Query("size") size: Int = 20,
        @Query("sort") sort: String = "appointmentStart,desc"
    ): Response<ApiResponse<PageResponse<Appointment>>>
    
    /**
     * Get appointments by status.
     */
    @GET("appointments/status/{status}")
    suspend fun getAppointmentsByStatus(
        @Path("status") status: String,
        @Query("page") page: Int = 0,
        @Query("size") size: Int = 20,
        @Query("sort") sort: String = "appointmentStart,desc"
    ): Response<ApiResponse<PageResponse<Appointment>>>
    
    /**
     * Get appointment history (events).
     */
    @GET("appointments/{appointmentId}/history")
    suspend fun getAppointmentHistory(@Path("appointmentId") appointmentId: String): Response<ApiResponse<List<AppointmentEvent>>>
    
    /**
     * Validate QR code or SMS code without checking in.
     */
    @POST("appointments/validate")
    suspend fun validateCode(@Body request: CheckInRequest): Response<ApiResponse<CheckInResponse>>
    
    /**
     * Check in a visitor.
     */
    @POST("appointments/check-in")
    suspend fun checkIn(@Body request: CheckInRequest): Response<ApiResponse<CheckInResponse>>
    
    /**
     * Check out a visitor.
     */
    @POST("appointments/check-out")
    suspend fun checkOut(@Body request: CheckInRequest): Response<ApiResponse<CheckInResponse>>
    
    /**
     * Get invitations received by user.
     */
    @GET("appointments/my-invitations")
    suspend fun getMyInvitations(
        @Query("page") page: Int = 0,
        @Query("size") size: Int = 20,
        @Query("sort") sort: String = "appointmentStart,desc"
    ): Response<ApiResponse<PageResponse<Appointment>>>
}
