package com.myvipass.auth.controller;

import com.myvipass.common.dto.ApiResponse;
import com.myvipass.common.security.DomainContext;
import com.myvipass.common.security.DomainContextHolder;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Debug controller to check authentication and authorization.
 */
@Slf4j
@RestController
@RequestMapping("/debug")
@RequiredArgsConstructor
public class DebugController {

    @GetMapping("/auth")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAuthInfo() {
        Map<String, Object> info = new HashMap<>();
        
        // Get Spring Security authentication
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null) {
            info.put("principal", authentication.getPrincipal());
            info.put("authorities", authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .collect(Collectors.toList()));
            info.put("authenticated", authentication.isAuthenticated());
        } else {
            info.put("authentication", "null");
        }
        
        // Get domain context
        DomainContext context = DomainContextHolder.getContext();
        if (context != null) {
            info.put("domainContext", Map.of(
                    "accountId", context.getAccountId(),
                    "email", context.getEmail(),
                    "domainId", context.getDomainId(),
                    "membershipId", context.getMembershipId(),
                    "roles", context.getRoles()
            ));
        } else {
            info.put("domainContext", "null");
        }
        
        log.info("Auth debug info: {}", info);
        
        return ResponseEntity.ok(ApiResponse.success(info));
    }
}
