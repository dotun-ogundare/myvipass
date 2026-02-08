package com.myvipass.app.data.model

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Appointment status enum.
 */
@Serializable
enum class AppointmentStatus {
    ACTIVE,
    CURRENT,
    USED,
    CANCELED,
    EXPIRED
}

/**
 * Gender enum.
 */
@Serializable
enum class Gender {
    MALE,
    FEMALE,
    OTHER,
    PREFER_NOT_TO_SAY
}

/**
 * Appointment response from the API.
 */
@Serializable
data class Appointment(
    val id: String,
    val domainId: Long,
    val domainName: String? = null,
    // Host information
    val hostMembershipId: Long,
    val hostName: String,
    val hostEmail: String? = null,
    val hostPhone: String? = null,
    val hostPosition: String? = null,
    val hostLocation: String? = null,
    // Visitor information
    val visitorId: Long? = null,
    val visitorName: String,
    val visitorEmail: String? = null,
    val visitorPhone: String? = null,
    val visitorGender: Gender? = null,
    // Appointment details
    val appointmentStart: String,
    val appointmentEnd: String,
    val purpose: String? = null,
    val securityNote: String? = null,
    val visitorNote: String? = null,
    val identityMeans: String? = null,
    // Companion and vehicle details
    val permittedCompanionCount: Int = 0,
    val permitVehicle: Boolean = false,
    val expectedVehicleCount: Int = 0,
    val vehicleDescription: String? = null,
    // Payment (for events)
    val isPaidEvent: Boolean = false,
    val paymentReference: String? = null,
    // Access codes
    val useSmsCode: Boolean = false,
    val smsCode: String? = null,
    val qrUuidEncrypted: String? = null,
    // Status
    val status: AppointmentStatus = AppointmentStatus.ACTIVE,
    // Timestamps
    val createdAt: String? = null,
    val updatedAt: String? = null
)

/**
 * Request to create a new appointment.
 */
@Serializable
data class CreateAppointmentRequest(
    // Visitor information
    val visitorName: String,
    val visitorEmail: String? = null,
    val visitorPhone: String? = null,
    val visitorGender: String? = null,
    // Appointment timing
    val appointmentStart: String,
    val appointmentEnd: String,
    // Visit details
    val purpose: String? = null,
    val securityNote: String? = null,
    val visitorNote: String? = null,
    val identityMeans: String? = null,
    // Companions and vehicles
    val permittedCompanionCount: Int? = null,
    val permitVehicle: Boolean? = null,
    val expectedVehicleCount: Int? = null,
    val vehicleDescription: String? = null,
    // Payment (for paid events)
    val isPaidEvent: Boolean? = null,
    val paymentReference: String? = null,
    // Access method
    val useSmsCode: Boolean? = null,
    // Save visitor for future use
    val saveVisitor: Boolean? = null
)

/**
 * Request to update an existing appointment.
 */
@Serializable
data class UpdateAppointmentRequest(
    // Appointment timing
    val appointmentStart: String? = null,
    val appointmentEnd: String? = null,
    // Visit details
    val purpose: String? = null,
    val securityNote: String? = null,
    val visitorNote: String? = null,
    val identityMeans: String? = null,
    // Companions and vehicles
    val permittedCompanionCount: Int? = null,
    val permitVehicle: Boolean? = null,
    val expectedVehicleCount: Int? = null,
    val vehicleDescription: String? = null,
    // Payment reference
    val paymentReference: String? = null
)

/**
 * Appointment event types.
 */
@Serializable
enum class AppointmentEventType {
    CREATED,
    UPDATED,
    CHECKED_IN,
    CHECKED_OUT,
    CANCELED,
    EXPIRED
}

/**
 * Appointment history event.
 */
@Serializable
data class AppointmentEvent(
    val id: Long,
    val domainId: Long,
    val appointmentId: Long,
    val eventType: AppointmentEventType,
    val performedBy: EventPerformer? = null,
    val eventNote: String? = null,
    val createdAt: String
)

@Serializable
data class EventPerformer(
    val id: Long,
    val name: String,
    val email: String
)
