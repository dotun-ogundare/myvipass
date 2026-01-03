package com.myvipass.auth.controller;

import com.myvipass.auth.dto.CompleteAccountSetupRequest;
import com.myvipass.auth.dto.DomainSelectionRequest;
import com.myvipass.auth.dto.LoginRequest;
import com.myvipass.auth.dto.LoginResponse;
import com.myvipass.auth.dto.TokenResponse;
import com.myvipass.auth.service.AccountSetupService;
import com.myvipass.auth.service.AuthenticationService;
import com.myvipass.common.dto.ApiResponse;
import com.myvipass.common.security.DomainContext;
import com.myvipass.common.security.DomainContextHolder;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Authentication REST controller.
 * 
 * <p>Handles user authentication, domain selection, and token management.</p>
 * 
 * <p><b>Public Endpoints:</b></p>
 * <ul>
 *   <li>POST /api/v1/auth/login - Email/password authentication</li>
 *   <li>POST /api/v1/auth/select-domain - Domain selection after login</li>
 * </ul>
 * 
 * <p><b>Protected Endpoints:</b></p>
 * <ul>
 *   <li>POST /api/v1/auth/refresh - Refresh JWT token</li>
 * </ul>
 */
@Slf4j
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationService authenticationService;
    private final AccountSetupService accountSetupService;

    /**
     * Authenticate user with email and password.
     * 
     * <p>If user has multiple domains, they must select one using /select-domain.
     * If user has only one domain, JWT token is returned immediately.</p>
     * 
     * @param request login credentials
     * @return login response with domains or token
     */
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody LoginRequest request) {
        log.info("Login request received for email: {}", request.getEmail());
        
        LoginResponse response = authenticationService.login(request);
        
        return ResponseEntity.ok(ApiResponse.success(
            response.isRequiresDomainSelection() 
                ? "Login successful. Please select a domain." 
                : "Login successful.",
            response
        ));
    }

    /**
     * Select active domain after login.
     * 
     * <p>Generates JWT token with selected domain context.</p>
     * 
     * @param request domain selection
     * @return JWT token
     */
    @PostMapping("/select-domain")
    public ResponseEntity<ApiResponse<TokenResponse>> selectDomain(
            @Valid @RequestBody DomainSelectionRequest request) {
        log.info("Domain selection request for account: {}, domain: {}", 
                request.getAccountId(), request.getDomainId());
        
        TokenResponse response = authenticationService.selectDomain(request);
        
        return ResponseEntity.ok(ApiResponse.success(
            "Domain selected successfully.",
            response
        ));
    }

    /**
     * Refresh JWT token.
     * 
     * <p>Generates new token with same domain context.
     * User must be authenticated.</p>
     * 
     * @return new JWT token
     */
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<TokenResponse>> refreshToken() {
        DomainContext context = DomainContextHolder.getContext();
        
        log.info("Token refresh request for account: {}, domain: {}", 
                context.getAccountId(), context.getDomainId());
        
        TokenResponse response = authenticationService.refreshToken(
            context.getAccountId(),
            context.getDomainId()
        );
        
        return ResponseEntity.ok(ApiResponse.success(
            "Token refreshed successfully.",
            response
        ));
    }

    /**
     * Logout (client-side token invalidation).
     * 
     * <p>Since JWT is stateless, actual logout happens on client side
     * by discarding the token. This endpoint is for logging purposes.</p>
     * 
     * @return success message
     */
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout() {
        DomainContext context = DomainContextHolder.getContext();
        
        log.info("Logout request for account: {}", context.getAccountId());
        
        return ResponseEntity.ok(ApiResponse.success(
            "Logout successful."
        ));
    }

    /**
     * Complete account setup for chief admin after domain onboarding.
     * 
     * <p>This is a public endpoint that allows a chief admin to complete their
     * account setup using the token sent via email. Creates the account,
     * assigns DOMAIN_CHIEF_ADMIN role, and activates the domain.</p>
     * 
     * @param request account setup details with token
     * @return success message
     */
    @PostMapping("/complete-setup")
    public ResponseEntity<ApiResponse<Void>> completeAccountSetup(
            @Valid @RequestBody CompleteAccountSetupRequest request) {
        log.info("Account setup completion request");
        
        accountSetupService.completeAccountSetup(request);
        
        return ResponseEntity.ok(ApiResponse.success(
            "Account setup completed successfully. You can now login."
        ));
    }
}
