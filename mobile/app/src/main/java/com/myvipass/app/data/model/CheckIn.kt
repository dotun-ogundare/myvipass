package com.myvipass.app.data.model

import kotlinx.serialization.Serializable

/**
 * Check-in/Check-out request.
 */
@Serializable
data class CheckInRequest(
    val qrPayload: String? = null,
    val smsCode: String? = null,
    val appointmentId: String? = null,
    val securityNote: String? = null,
    val actualCompanions: Int? = null,
    val actualVehicles: Int? = null
)

/**
 * Check-in/Check-out response with full appointment and visitor details.
 */
@Serializable
data class CheckInResponse(
    val appointmentId: Long,
    // Visitor Information
    val visitorName: String,
    val visitorEmail: String? = null,
    val visitorPhone: String? = null,
    val visitorGender: String? = null,
    val identityVerificationType: String? = null,
    // Host Information
    val hostName: String,
    val hostPosition: String? = null,
    val hostUnit: String? = null,
    val hostDepartment: String? = null,
    val hostEmail: String? = null,
    val hostPhone: String? = null,
    // Appointment Details
    val appointmentStart: String,
    val appointmentEnd: String,
    val purpose: String? = null,
    val securityNote: String? = null,
    // Companions and Vehicles
    val permittedCompanions: Int = 0,
    val companionDetails: String? = null,
    val permittedVehicles: Int = 0,
    val vehicleDetails: String? = null,
    // Payment Info
    val isPaid: Boolean = false,
    val amountPaid: Double? = null,
    // Status
    val status: String,
    val checkedInAt: String? = null,
    // Validation
    val isValid: Boolean = true,
    val validationMessage: String? = null,
    val message: String? = null
) {
    /**
     * Get formatted status for display.
     */
    fun getDisplayStatus(): String = when (status) {
        "ACTIVE" -> "Active"
        "CURRENT" -> "Currently on premises"
        "USED" -> "Completed"
        "CANCELED" -> "Canceled"
        "EXPIRED" -> "Expired"
        else -> status
    }
    
    /**
     * Check if visitor can be checked in.
     */
    fun canCheckIn(): Boolean = isValid && status == "ACTIVE"
    
    /**
     * Check if visitor can be checked out.
     */
    fun canCheckOut(): Boolean = isValid && status == "CURRENT"
}
