package com.myvipass.membership.dto;

import com.myvipass.common.enums.MembershipStatus;
import com.myvipass.common.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Set;

/**
 * Membership response DTO.
 * 
 * <p>Includes account, domain, and role information.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MembershipResponse {

    /**
     * Membership ID
     */
    private Long id;

    /**
     * Account ID
     */
    private Long accountId;

    /**
     * Account email
     */
    private String accountEmail;

    /**
     * Account full name
     */
    private String accountFullName;

    /**
     * Domain ID
     */
    private Long domainId;

    /**
     * Domain name
     */
    private String domainName;

    /**
     * Membership status (ACTIVE, SUSPENDED, REVOKED)
     */
    private MembershipStatus status;

    /**
     * Job title/position within the domain
     */
    private String membershipPosition;

    /**
     * Department/unit within the domain
     */
    private String membershipUnit;

    /**
     * Full name of the account that added this member
     */
    private String addedByName;

    /**
     * User's roles in this domain
     */
    private Set<Role> roles;

    /**
     * User profile details (if exists)
     */
    private DomainUserProfileResponse profile;

    /**
     * Membership creation timestamp
     */
    private LocalDateTime createdAt;
}
