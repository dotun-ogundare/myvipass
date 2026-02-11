package com.myvipass.membership.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Bulk add members with account creation and setup email request DTO.
 * 
 * <p>Used by domain chief admin to add multiple members to their domain at once.
 * Creates accounts if they don't exist, adds to domain, and sends individual setup emails.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BulkAddMembersRequest {

    /**
     * List of email addresses to add as members.
     * Each email will receive an individual setup email.
     */
    @NotEmpty(message = "At least one email is required")
    private List<String> emails;

    /**
     * Domain ID to add members to
     */
    @NotNull(message = "Domain ID is required")
    private Long domainId;

    /**
     * Role to assign to all members (DOMAIN_USER, DOMAIN_ADMIN, or DOMAIN_SECURITY_CONTROL)
     */
    @NotNull(message = "Role is required")
    private String role;

    /**
     * Job title/position within the domain (optional, applied to all members)
     */
    private String membershipPosition;

    /**
     * Department/unit within the domain (optional, applied to all members)
     */
    private String membershipUnit;
}
