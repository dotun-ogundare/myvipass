package com.myvipass.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * Request DTO for referral program registration.
 * 
 * <p>Allows new users to create accounts and join the referral program.
 * A unique referral code will be generated for the account.</p>
 */
@Data
public class RegisterReferralRequest {

    /**
     * Full name of the user
     */
    @NotBlank(message = "Full name is required")
    @Size(max = 255, message = "Full name must not exceed 255 characters")
    private String fullName;

    /**
     * Email address - must be unique globally
     */
    @NotBlank(message = "Email is required")
    @Email(message = "Must be a valid email address")
    @Size(max = 255, message = "Email must not exceed 255 characters")
    private String email;

    /**
     * Plain text password - will be hashed before storage
     */
    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;

    /**
     * Gender of the user
     */
    @NotBlank(message = "Gender is required")
    @Size(max = 50, message = "Gender must not exceed 50 characters")
    private String gender;
}
