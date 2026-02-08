package com.myvipass.app.data.model

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Login request payload.
 */
@Serializable
data class LoginRequest(
    val email: String,
    val password: String
)

/**
 * Registration request payload.
 */
@Serializable
data class RegisterRequest(
    val fullName: String,
    val email: String,
    val phone: String? = null,
    val password: String
)

/**
 * Login response from the backend.
 */
@Serializable
data class LoginResponse(
    val token: String? = null,
    val accessToken: String? = null,
    val refreshToken: String? = null,
    val tokenType: String? = null,
    val expiresIn: Long? = null,
    val accountId: Long,
    val username: String? = null,
    val email: String,
    val firstName: String? = null,
    val lastName: String? = null,
    val fullName: String? = null,
    val phone: String? = null,
    @SerialName("requiresDomainSelection")
    val requiresDomainSelection: Boolean = false,
    @SerialName("requireDomainSelection")
    val requireDomainSelectionAlt: Boolean = false,
    val availableDomains: List<DomainOption> = emptyList(),
    val noDomainAccess: Boolean? = null
) {
    /**
     * Get the JWT token (backend uses different field names).
     */
    fun getJwtToken(): String? = token ?: accessToken
    
    /**
     * Check if domain selection is required.
     */
    fun needsDomainSelection(): Boolean = requiresDomainSelection || requireDomainSelectionAlt
    
    /**
     * Get display name.
     */
    fun getDisplayName(): String = fullName ?: "$firstName $lastName".trim().ifEmpty { email }
}

/**
 * Domain option during login/domain selection.
 */
@Serializable
data class DomainOption(
    val domainId: Long,
    val domainName: String,
    val domainType: String? = null,
    val roles: String // Comma-separated roles
) {
    /**
     * Parse roles into a list.
     */
    fun getRoleList(): List<String> = roles.split(",").map { it.trim() }
    
    /**
     * Check if user has security role in this domain.
     */
    fun isSecurityRole(): Boolean = roles.contains("DOMAIN_SECURITY_CONTROL", ignoreCase = true)
    
    /**
     * Check if user has admin role in this domain.
     */
    fun isAdminRole(): Boolean = roles.contains("DOMAIN_ADMIN", ignoreCase = true) || 
                                  roles.contains("DOMAIN_CHIEF_ADMIN", ignoreCase = true)
}

/**
 * Domain selection request.
 */
@Serializable
data class SelectDomainRequest(
    val accountId: Long,
    val domainId: Long
)

/**
 * Domain selection response with JWT token.
 */
@Serializable
data class SelectDomainResponse(
    val token: String,
    val tokenType: String? = null,
    val expiresIn: Long? = null,
    val domainId: Long,
    val domainName: String,
    val roles: String,
    val permissions: String? = null
)

/**
 * User session data stored locally.
 */
data class UserSession(
    val accountId: Long,
    val email: String,
    val displayName: String,
    val token: String,
    val domainId: Long? = null,
    val domainName: String? = null,
    val roles: List<String> = emptyList()
) {
    /**
     * Check if user has security role.
     */
    fun isSecurityUser(): Boolean = roles.any { 
        it.equals("DOMAIN_SECURITY_CONTROL", ignoreCase = true) 
    }
    
    /**
     * Check if user can create appointments.
     */
    fun canCreateAppointments(): Boolean = roles.any { role ->
        role.equals("DOMAIN_USER", ignoreCase = true) ||
        role.equals("DOMAIN_ADMIN", ignoreCase = true) ||
        role.equals("DOMAIN_CHIEF_ADMIN", ignoreCase = true)
    }
}
