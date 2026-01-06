package com.myvipass.membership.dto;

import com.myvipass.common.enums.Role;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Set;

/**
 * Update member roles request DTO.
 * 
 * <p>Used to modify a member's roles within a domain.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateMemberRolesRequest {

    /**
     * Membership ID (set from path parameter, not required in request body)
     */
    private Long membershipId;

    /**
     * New set of roles (must include at least DOMAIN_USER)
     */
    @NotNull(message = "Roles are required")
    private Set<Role> roles;
}
