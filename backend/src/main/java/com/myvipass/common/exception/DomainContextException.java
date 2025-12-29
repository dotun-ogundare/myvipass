package com.myvipass.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when domain context is missing or invalid.
 */
public class DomainContextException extends ViPassException {

    public DomainContextException(String message) {
        super(message, HttpStatus.BAD_REQUEST, "INVALID_DOMAIN_CONTEXT");
    }

    public static DomainContextException missingDomainContext() {
        return new DomainContextException("Domain context is required for this operation");
    }

    public static DomainContextException domainMismatch() {
        return new DomainContextException("Request domain does not match authenticated domain");
    }
}
