package com.myvipass.common.enums;

/**
 * Affiliate status for the affiliate marketing program.
 * 
 * <p>Controls the state of an account's participation in the affiliate program.</p>
 */
public enum AffiliateStatus {
    
    /**
     * Affiliate application is awaiting approval
     */
    PENDING,
    
    /**
     * Affiliate is approved and active
     */
    ACTIVE,
    
    /**
     * Affiliate is temporarily suspended
     */
    SUSPENDED
}
