package com.myvipass.common.aspect;

import com.myvipass.common.enums.DomainStatus;
import com.myvipass.common.exception.DomainSuspendedException;
import com.myvipass.domain.entity.Domain;
import com.myvipass.domain.repository.DomainRepository;
import com.myvipass.membership.entity.DomainMembership;
import com.myvipass.membership.repository.DomainMembershipRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.springframework.stereotype.Component;

/**
 * Aspect to check domain suspension status before operations.
 * 
 * <p>Intercepts methods that operate on domains and validates
 * that the domain is not suspended.</p>
 */
@Slf4j
@Aspect
@Component
@RequiredArgsConstructor
public class DomainStatusAspect {

    private final DomainRepository domainRepository;
    private final DomainMembershipRepository membershipRepository;

    /**
     * Check domain status before membership operations.
     */
    @Before("execution(* com.myvipass.membership.service.MembershipService.addMember*(..)) || " +
            "execution(* com.myvipass.membership.service.MembershipService.updateMember*(..)) || " +
            "execution(* com.myvipass.membership.service.MembershipService.suspendMembership(..)) || " +
            "execution(* com.myvipass.membership.service.MembershipService.activateMembership(..)) || " +
            "execution(* com.myvipass.membership.service.MembershipService.revokeMembership(..)) || " +
            "execution(* com.myvipass.membership.service.MembershipService.removeMember(..))")
    public void checkDomainStatusBeforeMembershipOperation(JoinPoint joinPoint) {
        Object[] args = joinPoint.getArgs();
        
        // Extract domain ID from arguments
        Long domainId = extractDomainId(joinPoint, args);
        
        if (domainId != null) {
            validateDomainNotSuspended(domainId);
        }
    }

    /**
     * Check domain status before domain update operations.
     */
    @Before("execution(* com.myvipass.domain.service.DomainService.updateDomain(..)) || " +
            "execution(* com.myvipass.domain.service.DomainService.updateDomainWithLogo(..))")
    public void checkDomainStatusBeforeDomainUpdate(JoinPoint joinPoint) {
        Object[] args = joinPoint.getArgs();
        
        if (args.length > 0 && args[0] instanceof Long) {
            Long domainId = (Long) args[0];
            validateDomainNotSuspended(domainId);
        }
    }

    private Long extractDomainId(JoinPoint joinPoint, Object[] args) {
        String methodName = joinPoint.getSignature().getName();
        
        // For methods that take a request object with domainId
        if (methodName.startsWith("addMember") && args.length > 0) {
            try {
                // Try to get domainId from request object
                Object request = args[0];
                java.lang.reflect.Method getDomainId = request.getClass().getMethod("getDomainId");
                return (Long) getDomainId.invoke(request);
            } catch (Exception e) {
                log.debug("Could not extract domain ID from request", e);
            }
        }
        
        // For methods that take membershipId
        if (args.length > 0 && args[0] instanceof Long) {
            Long membershipId = (Long) args[0];
            return membershipRepository.findById(membershipId)
                    .map(m -> m.getDomain().getId())
                    .orElse(null);
        }
        
        return null;
    }

    private void validateDomainNotSuspended(Long domainId) {
        Domain domain = domainRepository.findById(domainId)
                .orElse(null);
        
        if (domain != null && domain.getDomainStatus() == DomainStatus.SUSPENDED) {
            log.warn("Attempted operation on suspended domain: {}", domainId);
            throw new DomainSuspendedException(
                "This domain has been suspended. No operations are allowed. Please contact the system administrator."
            );
        }
    }
}
