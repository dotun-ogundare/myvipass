package com.myvipass.account.dto;

import com.myvipass.common.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Create account request DTO.
 * 
 * <p>Used by SUPER_ADMIN or DOMAIN_CHIEF_ADMIN to create new accounts.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateAccountRequest {

    /**
     * Email address (must be unique)
     */
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    /**
     * Full name
     */
    @NotBlank(message = "Full name is required")
    private String fullName;

    /**
     * Phone number (optional)
     */
    @Pattern(regexp = "^\\+?[1-9]\\d{1,14}$", message = "Invalid phone number format")
    private String phoneNumber;

    /**
     * Initial password (must meet complexity requirements)
     */
    @NotBlank(message = "Password is required")
    private String password;

    /**
     * System role (SUPER_ADMIN or DOMAIN_USER)
     * Default: DOMAIN_USER
     */
    @NotNull(message = "System role is required")
    @Builder.Default
    private Role systemRole = Role.DOMAIN_USER;
}
