package com.myvipass.account.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Change password request DTO.
 * 
 * <p>Used by authenticated users to change their own password.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChangePasswordRequest {

    /**
     * Current password (for verification)
     */
    @NotBlank(message = "Current password is required")
    private String currentPassword;

    /**
     * New password (must meet complexity requirements)
     */
    @NotBlank(message = "New password is required")
    private String newPassword;

    /**
     * New password confirmation
     */
    @NotBlank(message = "Password confirmation is required")
    private String confirmPassword;

    /**
     * Password strength score (0-100) calculated by zxcvbn
     */
    private Integer passwordStrengthScore;
}
