package com.myvipass.auth.dto;

import com.myvipass.common.enums.DomainType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Domain option DTO for domain selection.
 * 
 * <p>Returned after successful login, showing all domains the user can access.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DomainOption {

    /**
     * Domain ID
     */
    private Long domainId;

    /**
     * Domain name
     */
    private String domainName;

    /**
     * Domain type (ESTATE, ORGANIZATION, EVENT)
     */
    private DomainType domainType;

    /**
     * Membership ID for this account in this domain
     */
    private Long membershipId;

    /**
     * User's roles in this domain (comma-separated)
     */
    private String roles;
}
