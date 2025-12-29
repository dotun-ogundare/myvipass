package com.myvipass.common.enums;

/**
 * Domain-scoped roles in the ViPass system.
 * 
 * <p><b>CRITICAL:</b> Roles are NEVER global. An account can have different roles
 * in different domains.</p>
 * 
 * <p>Role Hierarchy (descending order of privilege):</p>
 * <ol>
 *   <li><b>SUPER_ADMIN:</b> Global system owner (can onboard domains)</li>
 *   <li><b>DOMAIN_CHIEF_ADMIN:</b> Full control over a single domain</li>
 *   <li><b>DOMAIN_ADMIN:</b> Can manage domain users</li>
 *   <li><b>DOMAIN_USER:</b> Can create visitor appointments</li>
 *   <li><b>DOMAIN_SECURITY_CONTROL:</b> Can verify visitors and manage access</li>
 * </ol>
 */
public enum Role {
    
    /**
     * Global system administrator - can onboard new domains and assign Domain Chief Admins.
     * This is the only role with cross-domain privileges.
     */
    SUPER_ADMIN,
    
    /**
     * Domain Chief Administrator - has full control over their domain including:
     * <ul>
     *   <li>Managing all users and roles</li>
     *   <li>Sending broadcast messages</li>
     *   <li>Viewing all alarms</li>
     *   <li>Blacklisting visitors</li>
     *   <li>Domain configuration</li>
     * </ul>
     */
    DOMAIN_CHIEF_ADMIN,
    
    /**
     * Domain Administrator - can:
     * <ul>
     *   <li>Add/remove domain users</li>
     *   <li>Manage user profiles within the domain</li>
     * </ul>
     */
    DOMAIN_ADMIN,
    
    /**
     * Domain User - can:
     * <ul>
     *   <li>Create visitor appointments</li>
     *   <li>Cancel their own appointments</li>
     *   <li>View their appointment history</li>
     * </ul>
     */
    DOMAIN_USER,
    
    /**
     * Domain Security Control - can:
     * <ul>
     *   <li>Verify visitor credentials (QR/SMS)</li>
     *   <li>Check in/out visitors</li>
     *   <li>Add security remarks</li>
     *   <li>Raise alarms</li>
     *   <li>View active appointments</li>
     * </ul>
     */
    DOMAIN_SECURITY_CONTROL
}
