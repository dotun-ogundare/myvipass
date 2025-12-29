package com.myvipass.common.enums;

/**
 * Target audience for domain broadcast messages.
 * 
 * <p>Domain Chief Admins can send targeted messages to specific groups within their domain.</p>
 */
public enum BroadcastAudience {
    
    /**
     * Send to security personnel only
     */
    SECURITY_ONLY,
    
    /**
     * Send to administrators only (Chief Admin + Admins)
     */
    ADMIN_ONLY,
    
    /**
     * Send to domain users only
     */
    USERS_ONLY,
    
    /**
     * Send to all members in the domain
     */
    ALL
}
