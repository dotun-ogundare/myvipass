package com.myvipass.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when user does not have permission for requested operation.
 */
public class UnauthorizedException extends ViPassException {

    public UnauthorizedException(String message) {
        super(message, HttpStatus.FORBIDDEN, "UNAUTHORIZED");
    }

    public static UnauthorizedException insufficientRole(String requiredRole) {
        return new UnauthorizedException(
            String.format("Insufficient permissions. Required role: %s", requiredRole)
        );
    }

    public static UnauthorizedException domainAccessDenied() {
        return new UnauthorizedException("Access denied to this domain");
    }
}
