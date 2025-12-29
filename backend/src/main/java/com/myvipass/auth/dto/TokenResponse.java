package com.myvipass.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * JWT token response DTO.
 * 
 * <p>Returned after domain selection or token refresh.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TokenResponse {

    /**
     * JWT access token
     */
    private String token;

    /**
     * Token type (always "Bearer")
     */
    @Builder.Default
    private String tokenType = "Bearer";

    /**
     * Token expiration time in milliseconds
     */
    private Long expiresIn;

    /**
     * Active domain ID embedded in token
     */
    private Long domainId;

    /**
     * Active domain name
     */
    private String domainName;

    /**
     * User's roles in active domain (comma-separated)
     */
    private String roles;
}
