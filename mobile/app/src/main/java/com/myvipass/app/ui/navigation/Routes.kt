package com.myvipass.app.ui.navigation

/**
 * Navigation routes for the app.
 */
object Routes {
    // Auth routes
    const val LOGIN = "login"
    const val REGISTER = "register"
    const val SELECT_DOMAIN = "select_domain"
    
    // Main app routes
    const val HOME = "home"
    const val APPOINTMENTS = "appointments"
    const val CREATE_APPOINTMENT = "create_appointment"
    const val APPOINTMENT_DETAIL = "appointment_detail/{appointmentId}"
    const val EDIT_APPOINTMENT = "edit_appointment/{appointmentId}"
    
    // Security routes
    const val SECURITY_DASHBOARD = "security_dashboard"
    const val QR_SCANNER = "qr_scanner"
    const val CHECK_IN_RESULT = "check_in_result"
    
    // Helper functions for routes with arguments
    fun appointmentDetail(appointmentId: String) = "appointment_detail/$appointmentId"
    fun editAppointment(appointmentId: String) = "edit_appointment/$appointmentId"
}

/**
 * Navigation argument keys.
 */
object NavArgs {
    const val APPOINTMENT_ID = "appointmentId"
    const val CHECK_IN_MODE = "checkInMode" // "check_in" or "check_out"
}
