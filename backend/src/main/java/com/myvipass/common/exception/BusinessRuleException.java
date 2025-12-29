package com.myvipass.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when business rule validation fails.
 */
public class BusinessRuleException extends ViPassException {

    public BusinessRuleException(String message) {
        super(message, HttpStatus.BAD_REQUEST, "BUSINESS_RULE_VIOLATION");
    }

    public BusinessRuleException(String message, String errorCode) {
        super(message, HttpStatus.BAD_REQUEST, errorCode);
    }
}
