package com.myvipass.common.enums;

/**
 * Domain operational status.
 * 
 * <p>Controls whether a domain is operational and accessible to its members.</p>
 * 
 * <ul>
 *   <li><b>ACTIVE:</b> Domain is fully operational</li>
 *   <li><b>SUSPENDED:</b> Domain temporarily disabled (members cannot access)</li>
 *   <li><b>ARCHIVED:</b> Domain permanently closed (read-only access for historical data)</li>
 * </ul>
 */
public enum DomainStatus {
    
    /**
     * Domain is fully operational
     */
    ACTIVE,
    
    /**
     * Domain temporarily suspended
     */
    SUSPENDED,
    
    /**
     * Domain archived (read-only)
     */
    ARCHIVED
}
