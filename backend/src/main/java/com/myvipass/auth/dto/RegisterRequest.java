package com.myvipass.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * Request DTO for public user registration.
 * 
 * <p>Allows new users to create accounts without requiring admin approval.
 * The account created will not belong to any domain initially.</p>
 */
@Data
public class RegisterRequest {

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
     * Contact phone number (optional)
     */
    @Size(max = 50, message = "Phone number must not exceed 50 characters")
    private String phone;

    /**
     * Plain text password - will be hashed before storage
     */
    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;

    /**
     * Password strength score (0-100) as calculated by zxcvbn.
     */
    private Integer passwordStrengthScore;
}
