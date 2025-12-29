package com.myvipass.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when business validation fails.
 * 
 * <p>Used for password complexity, date ranges, required fields, etc.</p>
 */
public class ValidationException extends ViPassException {

    public ValidationException(String message) {
        super(message, HttpStatus.BAD_REQUEST);
    }

    public ValidationException(String message, Throwable cause) {
        super(message, HttpStatus.BAD_REQUEST);
        initCause(cause);
    }
}
