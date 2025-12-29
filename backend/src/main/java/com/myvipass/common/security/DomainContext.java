package com.myvipass.common.security;

import com.myvipass.common.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Set;

/**
 * Domain context information for authenticated user.
 * 
 * <p>Contains all necessary information about the user's active domain session.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DomainContext {

    /**
     * Account ID of authenticated user
     */
    private Long accountId;

    /**
     * Email of authenticated user
     */
    private String email;

    /**
     * Active domain ID
     */
    private Long domainId;

    /**
     * Active membership ID (for this account in this domain)
     */
    private Long membershipId;

    /**
     * Roles in the active domain
     */
    private Set<Role> roles;

    /**
     * Checks if user has a specific role in active domain
     */
    public boolean hasRole(Role role) {
        return roles != null && roles.contains(role);
    }

    /**
     * Checks if user has any of the specified roles
     */
    public boolean hasAnyRole(Role... roles) {
        if (this.roles == null) {
            return false;
        }
        for (Role role : roles) {
            if (this.roles.contains(role)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Checks if user is Super Admin
     */
    public boolean isSuperAdmin() {
        return hasRole(Role.SUPER_ADMIN);
    }

    /**
     * Checks if user is Domain Chief Admin
     */
    public boolean isDomainChiefAdmin() {
        return hasRole(Role.DOMAIN_CHIEF_ADMIN);
    }

    /**
     * Checks if user is Domain Admin (includes Chief Admin)
     */
    public boolean isDomainAdmin() {
        return hasAnyRole(Role.DOMAIN_ADMIN, Role.DOMAIN_CHIEF_ADMIN);
    }

    /**
     * Checks if user is Security Control
     */
    public boolean isSecurityControl() {
        return hasRole(Role.DOMAIN_SECURITY_CONTROL);
    }
}
