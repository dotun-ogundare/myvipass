package com.myvipass.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * DTO for completing account setup after domain onboarding.
 */
@Data
public class CompleteAccountSetupRequest {

    @NotBlank(message = "Setup token is required")
    private String setupToken;

    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters")
    private String fullName;

    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;

    private String phone;
    
    // Optional domain data that chief admin can update during setup
    private DomainUpdateData domainData;
    
    // How the user discovered the platform (marketing analytics)
    private String discoverySource;
    
    // Referral code provided by the user (used to identify inviter, not stored on this account)
    private String referralCodeUsed;
    
    // Password strength score (0-100) as calculated by zxcvbn
    private Integer passwordStrengthScore;
}
