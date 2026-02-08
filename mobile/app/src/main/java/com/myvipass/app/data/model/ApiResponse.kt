package com.myvipass.app.data.model

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Generic API response wrapper matching the backend response structure.
 */
@Serializable
data class ApiResponse<T>(
    val success: Boolean,
    val message: String,
    val data: T?,
    val timestamp: String? = null
)

/**
 * Paginated response wrapper.
 */
@Serializable
data class PageResponse<T>(
    val content: List<T>,
    val totalElements: Long,
    val totalPages: Int,
    val size: Int,
    val number: Int,
    val first: Boolean,
    val last: Boolean
)

/**
 * API Error response.
 */
@Serializable
data class ApiError(
    val success: Boolean = false,
    val message: String,
    val errorCode: String? = null,
    val details: Map<String, String>? = null,
    val timestamp: String? = null
)
