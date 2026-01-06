package com.myvipass.membership.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Update membership details request DTO.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateMembershipRequest {
    
    /**
     * Position/title within the domain
     */
    private String membershipPosition;
    
    /**
     * Unit/department within the domain
     */
    private String membershipUnit;
}
