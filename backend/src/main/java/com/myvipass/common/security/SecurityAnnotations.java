package com.myvipass.common.security;

import org.springframework.security.access.prepost.PreAuthorize;

import java.lang.annotation.*;

/**
 * Security annotations for role-based access control.
 * 
 * <p>Use these annotations on controller methods or service methods to enforce
 * role requirements.</p>
 * 
 * <p><b>Example Usage:</b></p>
 * <pre>
 * {@code
 * @RestController
 * public class AppointmentController {
 * 
 *     @RequiresDomainUser
 *     @PostMapping("/appointments")
 *     public ApiResponse<AppointmentDto> createAppointment(...) {
 *         // Only DOMAIN_USER can access
 *     }
 * 
 *     @RequiresDomainChiefAdmin
 *     @PostMapping("/visitors/{id}/blacklist")
 *     public ApiResponse<Void> blacklistVisitor(...) {
 *         // Only DOMAIN_CHIEF_ADMIN can access
 *     }
 * }
 * }
 * </pre>
 */
public class SecurityAnnotations {

    /**
     * Requires SUPER_ADMIN role
     */
    @Target({ElementType.METHOD, ElementType.TYPE})
    @Retention(RetentionPolicy.RUNTIME)
    @Documented
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public @interface RequiresSuperAdmin {}

    /**
     * Requires DOMAIN_CHIEF_ADMIN role or SUPER_ADMIN
     */
    @Target({ElementType.METHOD, ElementType.TYPE})
    @Retention(RetentionPolicy.RUNTIME)
    @Documented
    @PreAuthorize("hasAnyRole('DOMAIN_CHIEF_ADMIN', 'SUPER_ADMIN')")
    public @interface RequiresDomainChiefAdmin {}

    /**
     * Requires DOMAIN_ADMIN, DOMAIN_CHIEF_ADMIN, or SUPER_ADMIN role
     */
    @Target({ElementType.METHOD, ElementType.TYPE})
    @Retention(RetentionPolicy.RUNTIME)
    @Documented
    @PreAuthorize("hasAnyRole('DOMAIN_ADMIN', 'DOMAIN_CHIEF_ADMIN', 'SUPER_ADMIN')")
    public @interface RequiresDomainAdmin {}

    /**
     * Requires DOMAIN_USER role
     */
    @Target({ElementType.METHOD, ElementType.TYPE})
    @Retention(RetentionPolicy.RUNTIME)
    @Documented
    @PreAuthorize("hasRole('DOMAIN_USER')")
    public @interface RequiresDomainUser {}

    /**
     * Requires DOMAIN_SECURITY_CONTROL role
     */
    @Target({ElementType.METHOD, ElementType.TYPE})
    @Retention(RetentionPolicy.RUNTIME)
    @Documented
    @PreAuthorize("hasRole('DOMAIN_SECURITY_CONTROL')")
    public @interface RequiresDomainSecurity {}

    /**
     * Requires any authenticated user with domain context
     */
    @Target({ElementType.METHOD, ElementType.TYPE})
    @Retention(RetentionPolicy.RUNTIME)
    @Documented
    @PreAuthorize("isAuthenticated()")
    public @interface RequiresAuthentication {}

    /**
     * Requires an active domain context to be set
     */
    @Target({ElementType.METHOD, ElementType.TYPE})
    @Retention(RetentionPolicy.RUNTIME)
    @Documented
    @PreAuthorize("isAuthenticated()")
    public @interface RequiresActiveDomain {}

    /**
     * Requires one or more specific roles
     */
    @Target({ElementType.METHOD, ElementType.TYPE})
    @Retention(RetentionPolicy.RUNTIME)
    @Documented
    public @interface RequiresRole {
        String[] value();
    }
}
