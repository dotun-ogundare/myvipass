package com.myvipass.common.exception;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;

/**
 * Standardized error response structure for all API errors.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ErrorResponse {

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    /**
     * Timestamp when error occurred
     */
    private String timestamp;

    /**
     * HTTP status code
     */
    private int status;

    /**
     * HTTP status reason phrase
     */
    private String error;

    /**
     * Human-readable error message
     */
    private String message;

    /**
     * Application-specific error code
     */
    private String errorCode;

    /**
     * Field-level validation errors (optional)
     */
    private Map<String, String> validationErrors;

    /**
     * Helper method to format LocalDateTime as String
     */
    public static String formatTimestamp(LocalDateTime dateTime) {
        return dateTime.format(FORMATTER);
    }
}
