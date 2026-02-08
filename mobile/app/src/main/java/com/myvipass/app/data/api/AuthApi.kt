package com.myvipass.app.data.api

import com.myvipass.app.data.model.*
import retrofit2.Response
import retrofit2.http.*

/**
 * Authentication API endpoints.
 */
interface AuthApi {
    
    /**
     * Login with email and password.
     */
    @POST("auth/login")
    suspend fun login(@Body request: LoginRequest): Response<ApiResponse<LoginResponse>>
    
    /**
     * Register a new user account.
     */
    @POST("auth/register")
    suspend fun register(@Body request: RegisterRequest): Response<ApiResponse<Long>>
    
    /**
     * Select domain after login.
     */
    @POST("auth/select-domain")
    suspend fun selectDomain(@Body request: SelectDomainRequest): Response<ApiResponse<SelectDomainResponse>>
    
    /**
     * Logout current session.
     */
    @POST("auth/logout")
    suspend fun logout(): Response<ApiResponse<Unit>>
}
