package com.myvipass.common.enums;

/**
 * Domain types supported by the ViPass system.
 * 
 * <p>Each domain represents exactly one tenant and can be one of four types:</p>
 * <ul>
 *   <li><b>GLOBAL:</b> System-level domain for SUPER_ADMIN (not a tenant)</li>
 *   <li><b>ESTATE:</b> Residential or commercial property with multiple units</li>
 *   <li><b>ORGANIZATION:</b> Corporate entity or institution</li>
 *   <li><b>EVENT:</b> Time-bound gathering or conference</li>
 * </ul>
 * 
 * <p>Domain type influences certain business rules, such as:</p>
 * <ul>
 *   <li>GLOBAL domains are for system administrators only</li>
 *   <li>EVENT domains have start_date and end_date</li>
 *   <li>EVENT domains may require payment for appointments</li>
 *   <li>ESTATE domains typically have premises_number in user profiles</li>
 * </ul>
 */
public enum DomainType {
    
    /**
     * Global system domain for SUPER_ADMIN
     */
    GLOBAL,
    
    /**
     * Residential or commercial estate
     */
    ESTATE,
    
    /**
     * Corporate organization or institution
     */
    ORGANIZATION,
    
    /**
     * Time-bound event or conference
     */
    EVENT
}
