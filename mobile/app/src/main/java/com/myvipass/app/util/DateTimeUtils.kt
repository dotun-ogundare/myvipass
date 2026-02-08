package com.myvipass.app.util

import java.time.LocalDateTime
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import java.time.format.DateTimeParseException

/**
 * Date/time formatting utilities.
 */
object DateTimeUtils {
    
    private val isoFormatter = DateTimeFormatter.ISO_DATE_TIME
    private val displayDateFormatter = DateTimeFormatter.ofPattern("MMM dd, yyyy")
    private val displayTimeFormatter = DateTimeFormatter.ofPattern("hh:mm a")
    private val displayDateTimeFormatter = DateTimeFormatter.ofPattern("MMM dd, yyyy 'at' hh:mm a")
    private val apiFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss")
    
    /**
     * Format ISO date string for display.
     */
    fun formatForDisplay(isoString: String?): String {
        if (isoString == null) return ""
        return try {
            val dateTime = parseDateTime(isoString)
            dateTime?.format(displayDateTimeFormatter) ?: isoString
        } catch (e: Exception) {
            isoString
        }
    }
    
    /**
     * Format date only.
     */
    fun formatDateOnly(isoString: String?): String {
        if (isoString == null) return ""
        return try {
            val dateTime = parseDateTime(isoString)
            dateTime?.format(displayDateFormatter) ?: isoString
        } catch (e: Exception) {
            isoString
        }
    }
    
    /**
     * Format time only.
     */
    fun formatTimeOnly(isoString: String?): String {
        if (isoString == null) return ""
        return try {
            val dateTime = parseDateTime(isoString)
            dateTime?.format(displayTimeFormatter) ?: isoString
        } catch (e: Exception) {
            isoString
        }
    }
    
    /**
     * Format date range for display.
     */
    fun formatDateRange(startIso: String?, endIso: String?): String {
        if (startIso == null || endIso == null) return ""
        return try {
            val start = parseDateTime(startIso)
            val end = parseDateTime(endIso)
            if (start != null && end != null) {
                val startDate = start.format(displayDateFormatter)
                val startTime = start.format(displayTimeFormatter)
                val endTime = end.format(displayTimeFormatter)
                "$startDate, $startTime - $endTime"
            } else {
                "$startIso - $endIso"
            }
        } catch (e: Exception) {
            "$startIso - $endIso"
        }
    }
    
    /**
     * Parse ISO date time string.
     */
    private fun parseDateTime(isoString: String): LocalDateTime? {
        return try {
            // Try parsing as ZonedDateTime first
            ZonedDateTime.parse(isoString).toLocalDateTime()
        } catch (e: DateTimeParseException) {
            try {
                // Try parsing as LocalDateTime
                LocalDateTime.parse(isoString, isoFormatter)
            } catch (e: DateTimeParseException) {
                try {
                    // Try without time zone info
                    LocalDateTime.parse(isoString.substringBefore('Z').substringBefore('+'))
                } catch (e: Exception) {
                    null
                }
            }
        }
    }
    
    /**
     * Format LocalDateTime for API.
     */
    fun formatForApi(dateTime: LocalDateTime): String {
        return dateTime.format(apiFormatter)
    }
    
    /**
     * Get current date time formatted for API.
     */
    fun nowForApi(): String {
        return LocalDateTime.now().format(apiFormatter)
    }
}
