package com.myvipass.common.enums;

/**
 * Domain types supported by the ViPass system.
 * 
 * <p>Each domain represents exactly one tenant and can be one of three types:</p>
 * <ul>
 *   <li><b>ESTATE:</b> Residential or commercial property with multiple units</li>
 *   <li><b>ORGANIZATION:</b> Corporate entity or institution</li>
 *   <li><b>EVENT:</b> Time-bound gathering or conference</li>
 * </ul>
 * 
 * <p>Domain type influences certain business rules, such as:</p>
 * <ul>
 *   <li>EVENT domains have start_date and end_date</li>
 *   <li>EVENT domains may require payment for appointments</li>
 *   <li>ESTATE domains typically have premises_number in user profiles</li>
 * </ul>
 */
public enum DomainType {
    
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
