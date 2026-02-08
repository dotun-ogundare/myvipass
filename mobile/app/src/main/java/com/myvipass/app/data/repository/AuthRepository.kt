package com.myvipass.app.data.repository

import com.myvipass.app.data.api.AuthApi
import com.myvipass.app.data.local.SessionManager
import com.myvipass.app.data.model.*
import com.myvipass.app.util.Result
import com.myvipass.app.util.safeApiCall
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Repository for authentication operations.
 */
@Singleton
class AuthRepository @Inject constructor(
    private val authApi: AuthApi,
    private val sessionManager: SessionManager
) {
    /**
     * Observe current user session.
     */
    val userSession = sessionManager.userSession
    
    /**
     * Observe login state.
     */
    val isLoggedIn = sessionManager.isLoggedIn
    
    /**
     * Login with email and password.
     */
    suspend fun login(email: String, password: String): Result<LoginResponse> {
        val result = safeApiCall {
            authApi.login(LoginRequest(email, password))
        }
        
        // Save session on successful login
        if (result is Result.Success) {
            val response = result.data
            sessionManager.saveLoginSession(
                accountId = response.accountId,
                email = response.email,
                displayName = response.getDisplayName(),
                token = response.getJwtToken()
            )
        }
        
        return result
    }
    
    /**
     * Register a new user.
     */
    suspend fun register(
        fullName: String,
        email: String,
        phone: String?,
        password: String
    ): Result<Long> {
        return safeApiCall {
            authApi.register(RegisterRequest(fullName, email, phone, password))
        }
    }
    
    /**
     * Select domain after login.
     */
    suspend fun selectDomain(accountId: Long, domainId: Long): Result<SelectDomainResponse> {
        val result = safeApiCall {
            authApi.selectDomain(SelectDomainRequest(accountId, domainId))
        }
        
        // Save domain selection on success
        if (result is Result.Success) {
            val response = result.data
            sessionManager.saveDomainSelection(
                domainId = response.domainId,
                domainName = response.domainName,
                roles = response.roles.split(",").map { it.trim() },
                token = response.token
            )
        }
        
        return result
    }
    
    /**
     * Logout and clear session.
     */
    suspend fun logout(): Result<Unit> {
        // Try to call logout API (ignore failures)
        try {
            authApi.logout()
        } catch (e: Exception) {
            // Ignore - we'll clear local session anyway
        }
        
        // Clear local session
        sessionManager.clearSession()
        
        return Result.Success(Unit)
    }
    
    /**
     * Get current session.
     */
    suspend fun getCurrentSession(): UserSession? {
        return sessionManager.getCurrentSession()
    }
    
    /**
     * Check if user has domain selected.
     */
    suspend fun hasDomainSelected(): Boolean {
        return sessionManager.hasDomainSelected()
    }
}
