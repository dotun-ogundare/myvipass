package com.myvipass.app.util

import com.myvipass.app.data.model.ApiError
import com.myvipass.app.data.model.ApiResponse
import kotlinx.serialization.json.Json
import retrofit2.Response

/**
 * Sealed class representing operation results.
 */
sealed class Result<out T> {
    data class Success<T>(val data: T) : Result<T>()
    data class Error(val message: String, val code: Int? = null) : Result<Nothing>()
    data object Loading : Result<Nothing>()
    
    val isSuccess: Boolean get() = this is Success
    val isError: Boolean get() = this is Error
    val isLoading: Boolean get() = this is Loading
    
    /**
     * Get data or null.
     */
    fun getOrNull(): T? = (this as? Success)?.data
    
    /**
     * Get data or throw.
     */
    fun getOrThrow(): T = (this as Success).data
    
    /**
     * Map success value.
     */
    fun <R> map(transform: (T) -> R): Result<R> = when (this) {
        is Success -> Success(transform(data))
        is Error -> this
        is Loading -> Loading
    }
    
    /**
     * Execute action on success.
     */
    inline fun onSuccess(action: (T) -> Unit): Result<T> {
        if (this is Success) action(data)
        return this
    }
    
    /**
     * Execute action on error.
     */
    inline fun onError(action: (String) -> Unit): Result<T> {
        if (this is Error) action(message)
        return this
    }
}

/**
 * JSON parser for error responses.
 */
private val json = Json { ignoreUnknownKeys = true }

/**
 * Safe API call wrapper that handles exceptions and error responses.
 */
suspend fun <T> safeApiCall(
    apiCall: suspend () -> Response<ApiResponse<T>>
): Result<T> {
    return try {
        val response = apiCall()
        
        if (response.isSuccessful) {
            val body = response.body()
            if (body != null && body.success && body.data != null) {
                Result.Success(body.data)
            } else {
                Result.Error(body?.message ?: "Unknown error", response.code())
            }
        } else {
            // Try to parse error body
            val errorMessage = try {
                val errorBody = response.errorBody()?.string()
                if (errorBody != null) {
                    val apiError = json.decodeFromString<ApiError>(errorBody)
                    apiError.message
                } else {
                    "Error: ${response.code()}"
                }
            } catch (e: Exception) {
                "Error: ${response.code()} - ${response.message()}"
            }
            Result.Error(errorMessage, response.code())
        }
    } catch (e: Exception) {
        Result.Error(e.message ?: "Network error occurred")
    }
}

/**
 * Safe API call for Unit responses.
 */
suspend fun safeApiCallUnit(
    apiCall: suspend () -> Response<ApiResponse<Unit>>
): Result<Unit> {
    return try {
        val response = apiCall()
        
        if (response.isSuccessful) {
            Result.Success(Unit)
        } else {
            val errorMessage = try {
                val errorBody = response.errorBody()?.string()
                if (errorBody != null) {
                    val apiError = json.decodeFromString<ApiError>(errorBody)
                    apiError.message
                } else {
                    "Error: ${response.code()}"
                }
            } catch (e: Exception) {
                "Error: ${response.code()} - ${response.message()}"
            }
            Result.Error(errorMessage, response.code())
        }
    } catch (e: Exception) {
        Result.Error(e.message ?: "Network error occurred")
    }
}
