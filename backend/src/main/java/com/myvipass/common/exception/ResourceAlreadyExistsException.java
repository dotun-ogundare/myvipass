package com.myvipass.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when attempting to create a resource that already exists.
 * 
 * <p>Used for duplicate emails, domain names, etc.</p>
 */
public class ResourceAlreadyExistsException extends ViPassException {

    public ResourceAlreadyExistsException(String message) {
        super(message, HttpStatus.CONFLICT);
    }

    public ResourceAlreadyExistsException(String message, Throwable cause) {
        super(message, HttpStatus.CONFLICT);
        initCause(cause);
    }
}
