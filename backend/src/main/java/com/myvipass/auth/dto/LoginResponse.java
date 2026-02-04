package com.myvipass.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Login response DTO.
 * 
 * <p>Returned after successful email/password authentication.</p>
 * <p>If user belongs to multiple domains, they must select one before
 * receiving the final JWT token.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {

    /**
     * Account ID
     */
    private Long accountId;

    /**
     * User's email
     */
    private String email;

    /**
     * User's full name
     */
    private String fullName;

    /**
     * User's phone number
     */
    private String phone;

    /**
     * Available domains for selection
     */
    private List<DomainOption> availableDomains;

    /**
     * Whether user needs to select a domain
     * (true if multiple domains, false if only one)
     */
    private boolean requiresDomainSelection;

    /**
     * JWT token (only if user has single domain, otherwise null)
     */
    private String token;

    /**
     * True if user has no domain memberships (global account only)
     */
    private boolean noDomainAccess;
}
