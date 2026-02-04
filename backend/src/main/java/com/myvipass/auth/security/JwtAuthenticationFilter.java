package com.myvipass.auth.security;

import com.myvipass.common.enums.Role;
import com.myvipass.common.security.DomainContext;
import com.myvipass.common.security.DomainContextHolder;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * JWT Authentication Filter - extracts and validates JWT from requests.
 * 
 * <p><b>Responsibilities:</b></p>
 * <ol>
 *   <li>Extract JWT from Authorization header</li>
 *   <li>Validate token signature and expiration</li>
 *   <li>Extract domain context from token</li>
 *   <li>Set domain context in ThreadLocal</li>
 *   <li>Set Spring Security authentication</li>
 *   <li>Clear context after request</li>
 * </ol>
 * 
 * <p><b>Request Flow:</b></p>
 * <pre>
 * 1. Extract "Bearer {token}" from Authorization header
 * 2. Validate token
 * 3. Extract: email, accountId, domainId, membershipId, roles
 * 4. Create DomainContext and set in ThreadLocal
 * 5. Create Spring Security Authentication
 * 6. Continue filter chain
 * 7. Clear DomainContext (finally block)
 * </pre>
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenService jwtTokenService;

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {
        try {
            String jwt = extractJwtFromRequest(request);

            if (StringUtils.hasText(jwt) && jwtTokenService.validateToken(jwt)) {
                setAuthenticationAndDomainContext(jwt, request);
            }
        } catch (Exception ex) {
            log.error("Could not set user authentication in security context", ex);
        }

        try {
            filterChain.doFilter(request, response);
        } finally {
            // CRITICAL: Clear domain context after request
            DomainContextHolder.clear();
        }
    }

    /**
     * Sets Spring Security authentication and domain context
     */
    private void setAuthenticationAndDomainContext(String jwt, HttpServletRequest request) {
        String email = jwtTokenService.getEmailFromToken(jwt);
        Long accountId = jwtTokenService.getAccountIdFromToken(jwt);
        Long domainId = jwtTokenService.getDomainIdFromToken(jwt);
        Long membershipId = jwtTokenService.getMembershipIdFromToken(jwt);
        Set<Role> roles = jwtTokenService.getRolesFromToken(jwt);

        // Set domain context (domainId and membershipId can be null for no-domain users)
        DomainContext domainContext = DomainContext.builder()
            .accountId(accountId)
            .email(email)
            .domainId(domainId)
            .membershipId(membershipId)
            .roles(roles != null ? roles : Set.of())
            .build();

        DomainContextHolder.setContext(domainContext);

        // Set Spring Security authentication
        Set<GrantedAuthority> authorities = roles.stream()
            .map(role -> new SimpleGrantedAuthority("ROLE_" + role.name()))
            .collect(Collectors.toSet());

        UsernamePasswordAuthenticationToken authentication =
            new UsernamePasswordAuthenticationToken(email, null, authorities);
        authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        log.debug("Set authentication for user '{}' in domain '{}'", email, domainId);
    }

    /**
     * Extracts JWT from Authorization header
     */
    private String extractJwtFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}
