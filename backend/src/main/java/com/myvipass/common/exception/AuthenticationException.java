package com.myvipass.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when authentication fails.
 * 
 * <p>Used for invalid credentials, locked accounts, or expired tokens.</p>
 */
public class AuthenticationException extends ViPassException {

    public AuthenticationException(String message) {
        super(message, HttpStatus.UNAUTHORIZED);
    }

    public AuthenticationException(String message, Throwable cause) {
        super(message, HttpStatus.UNAUTHORIZED);
        initCause(cause);
    }
}
