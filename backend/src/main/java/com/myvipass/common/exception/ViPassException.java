package com.myvipass.common.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/**
 * Base exception class for all ViPass application exceptions.
 * 
 * <p>Provides consistent error handling with HTTP status codes and error messages.</p>
 */
@Getter
public class ViPassException extends RuntimeException {

    private final HttpStatus status;
    private final String errorCode;

    public ViPassException(String message, HttpStatus status, String errorCode) {
        super(message);
        this.status = status;
        this.errorCode = errorCode;
    }

    public ViPassException(String message, HttpStatus status) {
        this(message, status, status.name());
    }
}
