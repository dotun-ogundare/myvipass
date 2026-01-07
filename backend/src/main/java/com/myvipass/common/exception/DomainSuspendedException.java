package com.myvipass.common.exception;

/**
 * Exception thrown when attempting to perform operations on a suspended domain.
 */
public class DomainSuspendedException extends RuntimeException {
    
    public DomainSuspendedException(String message) {
        super(message);
    }
    
    public DomainSuspendedException(String message, Throwable cause) {
        super(message, cause);
    }
}
