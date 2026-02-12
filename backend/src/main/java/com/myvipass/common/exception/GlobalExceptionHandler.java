package com.myvipass.common.exception;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * Global exception handler for all REST controllers.
 * 
 * <p>Converts exceptions into standardized error responses.</p>
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ViPassException.class)
    public ResponseEntity<ErrorResponse> handleViPassException(ViPassException ex) {
        // Use warn level for known business exceptions (no stack trace needed)
        log.warn("ViPass exception: {} [{}]", ex.getMessage(), ex.getErrorCode());
        
        ErrorResponse response = ErrorResponse.builder()
            .timestamp(ErrorResponse.formatTimestamp(LocalDateTime.now()))
            .status(ex.getStatus().value())
            .error(ex.getStatus().getReasonPhrase())
            .message(ex.getMessage())
            .errorCode(ex.getErrorCode())
            .build();
            
        return new ResponseEntity<>(response, ex.getStatus());
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleResourceNotFoundException(ResourceNotFoundException ex) {
        log.warn("Resource not found: {}", ex.getMessage());
        
        ErrorResponse response = ErrorResponse.builder()
            .timestamp(ErrorResponse.formatTimestamp(LocalDateTime.now()))
            .status(HttpStatus.NOT_FOUND.value())
            .error("Not Found")
            .message(ex.getMessage())
            .errorCode("RESOURCE_NOT_FOUND")
            .build();
            
        return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(ResourceAlreadyExistsException.class)
    public ResponseEntity<ErrorResponse> handleResourceAlreadyExistsException(ResourceAlreadyExistsException ex) {
        log.warn("Resource already exists: {}", ex.getMessage());
        
        ErrorResponse response = ErrorResponse.builder()
            .timestamp(ErrorResponse.formatTimestamp(LocalDateTime.now()))
            .status(HttpStatus.CONFLICT.value())
            .error("Conflict")
            .message(ex.getMessage())
            .errorCode("RESOURCE_ALREADY_EXISTS")
            .build();
            
        return new ResponseEntity<>(response, HttpStatus.CONFLICT);
    }

    @ExceptionHandler(BusinessRuleException.class)
    public ResponseEntity<ErrorResponse> handleBusinessRuleException(BusinessRuleException ex) {
        log.warn("Business rule violation: {}", ex.getMessage());
        
        ErrorResponse response = ErrorResponse.builder()
            .timestamp(ErrorResponse.formatTimestamp(LocalDateTime.now()))
            .status(HttpStatus.BAD_REQUEST.value())
            .error("Bad Request")
            .message(ex.getMessage())
            .errorCode(ex.getErrorCode())
            .build();
            
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ErrorResponse> handleUnauthorizedException(UnauthorizedException ex) {
        log.warn("Unauthorized access: {}", ex.getMessage());
        
        ErrorResponse response = ErrorResponse.builder()
            .timestamp(ErrorResponse.formatTimestamp(LocalDateTime.now()))
            .status(HttpStatus.FORBIDDEN.value())
            .error("Forbidden")
            .message(ex.getMessage())
            .errorCode("UNAUTHORIZED")
            .build();
            
        return new ResponseEntity<>(response, HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(DomainContextException.class)
    public ResponseEntity<ErrorResponse> handleDomainContextException(DomainContextException ex) {
        log.error("Domain context error: {}", ex.getMessage());
        
        ErrorResponse response = ErrorResponse.builder()
            .timestamp(ErrorResponse.formatTimestamp(LocalDateTime.now()))
            .status(HttpStatus.BAD_REQUEST.value())
            .error("Bad Request")
            .message(ex.getMessage())
            .errorCode("INVALID_DOMAIN_CONTEXT")
            .build();
            
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDeniedException(AccessDeniedException ex) {
        log.warn("Access denied: {}", ex.getMessage());
        
        ErrorResponse response = ErrorResponse.builder()
            .timestamp(ErrorResponse.formatTimestamp(LocalDateTime.now()))
            .status(HttpStatus.FORBIDDEN.value())
            .error("Forbidden")
            .message("Access denied")
            .errorCode("ACCESS_DENIED")
            .build();
            
        return new ResponseEntity<>(response, HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ErrorResponse> handleBadCredentialsException(BadCredentialsException ex) {
        log.warn("Bad credentials: {}", ex.getMessage());
        
        ErrorResponse response = ErrorResponse.builder()
            .timestamp(ErrorResponse.formatTimestamp(LocalDateTime.now()))
            .status(HttpStatus.UNAUTHORIZED.value())
            .error("Unauthorized")
            .message("Invalid email or password")
            .errorCode("BAD_CREDENTIALS")
            .build();
            
        return new ResponseEntity<>(response, HttpStatus.UNAUTHORIZED);
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ErrorResponse> handleAuthenticationException(AuthenticationException ex) {
        log.warn("Authentication failed: {}", ex.getMessage());
        
        ErrorResponse response = ErrorResponse.builder()
            .timestamp(ErrorResponse.formatTimestamp(LocalDateTime.now()))
            .status(HttpStatus.UNAUTHORIZED.value())
            .error("Unauthorized")
            .message(ex.getMessage())
            .errorCode("AUTHENTICATION_FAILED")
            .build();
            
        return new ResponseEntity<>(response, HttpStatus.UNAUTHORIZED);
    }

    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<ErrorResponse> handleValidationException(ValidationException ex) {
        log.warn("Validation failed: {}", ex.getMessage());
        
        ErrorResponse response = ErrorResponse.builder()
            .timestamp(ErrorResponse.formatTimestamp(LocalDateTime.now()))
            .status(HttpStatus.BAD_REQUEST.value())
            .error("Bad Request")
            .message(ex.getMessage())
            .errorCode("VALIDATION_FAILED")
            .build();
            
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleMethodArgumentNotValidException(MethodArgumentNotValidException ex) {
        log.warn("Request validation failed: {}", ex.getMessage());
        
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach(error -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });
        
        ErrorResponse response = ErrorResponse.builder()
            .timestamp(ErrorResponse.formatTimestamp(LocalDateTime.now()))
            .status(HttpStatus.BAD_REQUEST.value())
            .error("Validation Failed")
            .message("Invalid input data")
            .errorCode("VALIDATION_ERROR")
            .validationErrors(errors)
            .build();
            
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(DomainSuspendedException.class)
    public ResponseEntity<ErrorResponse> handleDomainSuspendedException(DomainSuspendedException ex) {
        log.warn("Domain suspended: {}", ex.getMessage());
        
        ErrorResponse response = ErrorResponse.builder()
            .timestamp(ErrorResponse.formatTimestamp(LocalDateTime.now()))
            .status(HttpStatus.FORBIDDEN.value())
            .error("Domain Suspended")
            .message(ex.getMessage())
            .errorCode("DOMAIN_SUSPENDED")
            .build();
            
        return new ResponseEntity<>(response, HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<ErrorResponse> handleIllegalStateException(IllegalStateException ex) {
        log.warn("Illegal state: {}", ex.getMessage());
        
        // Special handling for already-setup accounts
        if ("ACCOUNT_ALREADY_SETUP".equals(ex.getMessage())) {
            ErrorResponse response = ErrorResponse.builder()
                .timestamp(ErrorResponse.formatTimestamp(LocalDateTime.now()))
                .status(HttpStatus.CONFLICT.value())
                .error("Account Already Set Up")
                .message("Your account has already been set up. Please proceed to the login page.")
                .errorCode("ACCOUNT_ALREADY_SETUP")
                .build();
                
            return new ResponseEntity<>(response, HttpStatus.CONFLICT);
        }
        
        // Default handling for other illegal states
        ErrorResponse response = ErrorResponse.builder()
            .timestamp(ErrorResponse.formatTimestamp(LocalDateTime.now()))
            .status(HttpStatus.BAD_REQUEST.value())
            .error("Bad Request")
            .message(ex.getMessage())
            .errorCode("ILLEGAL_STATE")
            .build();
            
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneralException(Exception ex) {
        log.error("Unexpected error occurred", ex);
        
        ErrorResponse response = ErrorResponse.builder()
            .timestamp(ErrorResponse.formatTimestamp(LocalDateTime.now()))
            .status(HttpStatus.INTERNAL_SERVER_ERROR.value())
            .error("Internal Server Error")
            .message("An unexpected error occurred")
            .errorCode("INTERNAL_ERROR")
            .build();
            
        return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
