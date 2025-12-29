package com.myvipass.common.security;

import com.myvipass.common.exception.DomainContextException;
import lombok.extern.slf4j.Slf4j;

/**
 * Thread-local storage for domain context.
 * 
 * <p><b>CRITICAL:</b> This is the cornerstone of multi-tenant isolation in ViPass.
 * The domain context is set during authentication and must be present for ALL
 * domain-scoped operations.</p>
 * 
 * <p><b>Lifecycle:</b></p>
 * <ol>
 *   <li>User authenticates and selects active domain</li>
 *   <li>JWT contains domain_id and membership_id</li>
 *   <li>JwtAuthenticationFilter extracts and sets domain context</li>
 *   <li>Context available throughout request processing</li>
 *   <li>Context cleared after request completes</li>
 * </ol>
 * 
 * <p><b>Usage in Repositories:</b></p>
 * <pre>
 * {@code
 * @Query("SELECT a FROM Appointment a WHERE a.domainId = :domainId")
 * List<Appointment> findByDomainId(@Param("domainId") Long domainId);
 * 
 * // In service layer:
 * Long domainId = DomainContextHolder.getActiveDomainId();
 * appointments = appointmentRepository.findByDomainId(domainId);
 * }
 * </pre>
 * 
 * <p><b>Thread Safety:</b></p>
 * Uses {@link ThreadLocal} to ensure domain context is isolated per request thread.
 */
@Slf4j
public class DomainContextHolder {

    private static final ThreadLocal<DomainContext> contextHolder = new ThreadLocal<>();

    /**
     * Sets the domain context for the current thread
     */
    public static void setContext(DomainContext context) {
        log.debug("Setting domain context: domainId={}, membershipId={}", 
            context.getDomainId(), context.getMembershipId());
        contextHolder.set(context);
    }

    /**
     * Gets the domain context for the current thread
     */
    public static DomainContext getContext() {
        DomainContext context = contextHolder.get();
        if (context == null) {
            throw DomainContextException.missingDomainContext();
        }
        return context;
    }

    /**
     * Gets the active domain ID for the current thread
     */
    public static Long getActiveDomainId() {
        return getContext().getDomainId();
    }

    /**
     * Gets the active membership ID for the current thread
     */
    public static Long getActiveMembershipId() {
        return getContext().getMembershipId();
    }

    /**
     * Gets the account ID for the current thread
     */
    public static Long getAccountId() {
        return getContext().getAccountId();
    }

    /**
     * Checks if domain context exists
     */
    public static boolean hasContext() {
        return contextHolder.get() != null;
    }

    /**
     * Clears the domain context for the current thread
     * MUST be called after request processing
     */
    public static void clear() {
        log.debug("Clearing domain context");
        contextHolder.remove();
    }

    /**
     * Validates that request domain matches authenticated domain
     */
    public static void validateDomain(Long requestDomainId) {
        Long activeDomainId = getActiveDomainId();
        if (!activeDomainId.equals(requestDomainId)) {
            log.warn("Domain mismatch: request={}, authenticated={}", 
                requestDomainId, activeDomainId);
            throw DomainContextException.domainMismatch();
        }
    }
}
