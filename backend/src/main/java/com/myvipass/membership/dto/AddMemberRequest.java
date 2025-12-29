package com.myvipass.membership.dto;

import com.myvipass.common.enums.Role;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Set;

/**
 * Add member to domain request DTO.
 * 
 * <p>Used to add an existing account to a domain with specific roles.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddMemberRequest {

    /**
     * Account ID to add
     */
    @NotNull(message = "Account ID is required")
    private Long accountId;

    /**
     * Domain ID to add to
     */
    @NotNull(message = "Domain ID is required")
    private Long domainId;

    /**
     * Roles to assign (must include at least DOMAIN_USER)
     */
    @NotNull(message = "Roles are required")
    private Set<Role> roles;
}
