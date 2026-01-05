package com.myvipass.membership.dto;

import com.myvipass.common.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Add member with account creation and setup email request DTO.
 * 
 * <p>Used by domain chief admin to add a new member to their domain.
 * Creates account if doesn't exist, adds to domain, and sends setup email.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddMemberWithSetupRequest {

    /**
     * Member's full name
     */
    @NotBlank(message = "Full name is required")
    private String fullName;

    /**
     * Member's email address
     */
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    /**
     * Member's phone number (optional)
     */
    private String phone;

    /**
     * Domain ID to add member to
     */
    @NotNull(message = "Domain ID is required")
    private Long domainId;

    /**
     * Role to assign (DOMAIN_USER, DOMAIN_ADMIN, or DOMAIN_SECURITY_CONTROL)
     */
    @NotBlank(message = "Role is required")
    private String role;

    /**
     * Job title/position within the domain (optional)
     */
    private String membershipPosition;

    /**
     * Department/unit within the domain (optional)
     */
    private String membershipUnit;
}
