package com.myvipass.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when a requested resource is not found.
 */
public class ResourceNotFoundException extends ViPassException {

    public ResourceNotFoundException(String message) {
        super(message, HttpStatus.NOT_FOUND, "RESOURCE_NOT_FOUND");
    }

    public static ResourceNotFoundException of(String resourceType, Long id) {
        return new ResourceNotFoundException(
            String.format("%s with ID %d not found", resourceType, id)
        );
    }

    public static ResourceNotFoundException of(String resourceType, String identifier) {
        return new ResourceNotFoundException(
            String.format("%s with identifier '%s' not found", resourceType, identifier)
        );
    }
}
