package com.myvipass.common.enums;

/**
 * Domain membership status.
 * 
 * <p>Controls whether an account's membership in a domain is active or suspended.</p>
 */
public enum MembershipStatus {
    
    /**
     * Membership is active - user can access domain
     */
    ACTIVE,
    
    /**
     * Membership is suspended - user cannot access domain
     */
    SUSPENDED,
    
    /**
     * Membership is revoked - permanently removed
     */
    REVOKED
}
