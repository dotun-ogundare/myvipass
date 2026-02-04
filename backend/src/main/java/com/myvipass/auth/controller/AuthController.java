package com.myvipass.auth.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.myvipass.auth.dto.CompleteAccountSetupRequest;
import com.myvipass.auth.dto.DomainSelectionRequest;
import com.myvipass.auth.dto.DomainSetupInfoResponse;
import com.myvipass.auth.dto.ForgotPasswordRequest;
import com.myvipass.auth.dto.LoginRequest;
import com.myvipass.auth.dto.LoginResponse;
import com.myvipass.auth.dto.RegisterRequest;
import com.myvipass.auth.dto.ResetPasswordRequest;
import com.myvipass.auth.dto.TokenResponse;
import com.myvipass.auth.service.AccountSetupService;
import com.myvipass.auth.service.AuthenticationService;
import com.myvipass.auth.service.PasswordResetService;
import com.myvipass.common.dto.ApiResponse;
import com.myvipass.common.security.DomainContext;
import com.myvipass.common.security.DomainContextHolder;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/**
 * Authentication REST controller.
 * 
 * <p>Handles user authentication, domain selection, and token management.</p>
 * 
 * <p><b>Public Endpoints:</b></p>
 * <ul>
 *   <li>POST /api/v1/auth/login - Email/password authentication</li>
 *   <li>POST /api/v1/auth/register - Public user registration</li>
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
    private final PasswordResetService passwordResetService;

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
     * Get domain setup information using setup token.
     * 
     * <p>This is a public endpoint that allows a chief admin to view domain
     * information before completing their account setup. This enables them
     * to review and update domain details during the setup process.</p>
     * 
     * @param token setup token from email
     * @return domain information
     */
    @GetMapping("/setup-info")
    public ResponseEntity<ApiResponse<DomainSetupInfoResponse>> getSetupInfo(
            @RequestParam("token") String token) {
        log.info("Setup info request for token");
        
        DomainSetupInfoResponse response = accountSetupService.getSetupInfo(token);
        
        return ResponseEntity.ok(ApiResponse.success(
            "Domain information retrieved successfully.",
            response
        ));
    }

    /**
     * Complete account setup for chief admin after domain onboarding.
     * 
     * <p>This is a public endpoint that allows a chief admin to complete their
     * account setup using the token sent via email. Creates the account,
     * assigns DOMAIN_CHIEF_ADMIN role, and activates the domain.</p>
     * 
     * @param requestJson account setup details with token (as JSON string)
     * @param logo optional domain logo file
     * @return success message
     */
    @PostMapping(value = "/complete-setup", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Void>> completeAccountSetup(
            @RequestPart("request") String requestJson,
            @RequestPart(value = "logo", required = false) MultipartFile logo) {
        log.info("Account setup completion request with multipart data");
        
        // Parse JSON request
        ObjectMapper objectMapper = new ObjectMapper();
        CompleteAccountSetupRequest request;
        try {
            request = objectMapper.readValue(requestJson, CompleteAccountSetupRequest.class);
        } catch (Exception e) {
            log.error("Failed to parse setup request JSON", e);
            throw new IllegalArgumentException("Invalid request format");
        }
        
        accountSetupService.completeAccountSetup(request, logo);
        
        return ResponseEntity.ok(ApiResponse.success(
            "Account setup completed successfully. You can now login."
        ));
    }

    /**
     * Request password reset.
     * 
     * <p>Public endpoint to request password reset. Sends email with reset link
     * if account exists. Always returns success to prevent email enumeration.</p>
     * 
     * @param request email address
     * @return success message
     */
    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {
        log.info("Forgot password request for email: {}", request.getEmail());
        
        passwordResetService.processForgotPassword(request);
        
        return ResponseEntity.ok(ApiResponse.success(
            "If an account exists with that email, you will receive password reset instructions."
        ));
    }

    /**
     * Reset password with token.
     * 
     * <p>Public endpoint to reset password using token from email.</p>
     * 
     * @param request reset password details
     * @return success message
     */
    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {
        log.info("Password reset request with token");
        
        passwordResetService.resetPassword(request);
        
        return ResponseEntity.ok(ApiResponse.success(
            "Password reset successfully. You can now login with your new password."
        ));
    }

    /**
     * Public user registration.
     * 
     * <p>Allows new users to create accounts without requiring admin approval.
     * The created account will not belong to any domain initially. Users can
     * view invitations sent to their email after registration.</p>
     * 
     * @param request registration details
     * @return success message with account ID
     */
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Long>> register(
            @Valid @RequestBody RegisterRequest request) {
        log.info("Registration request for email: {}", request.getEmail());
        
        Long accountId = authenticationService.register(request);
        
        return ResponseEntity.ok(ApiResponse.success(
            "Account created successfully. You can now login with your email and password.",
            accountId
        ));
    }
}
