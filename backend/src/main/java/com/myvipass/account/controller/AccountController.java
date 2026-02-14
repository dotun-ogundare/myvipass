package com.myvipass.account.controller;

import com.myvipass.account.dto.AccountResponse;
import com.myvipass.account.dto.ChangePasswordRequest;
import com.myvipass.account.dto.CreateAccountRequest;
import com.myvipass.account.dto.UpdateAccountRequest;
import com.myvipass.account.service.AccountService;
import com.myvipass.common.dto.ApiResponse;
import com.myvipass.common.dto.PageResponse;
import com.myvipass.common.security.DomainContext;
import com.myvipass.common.security.DomainContextHolder;
import com.myvipass.common.security.SecurityAnnotations.RequiresSuperAdmin;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Account management REST controller.
 * 
 * <p>Handles account creation, updates, and password management.</p>
 * 
 * <p><b>Protected Endpoints:</b></p>
 * <ul>
 *   <li>POST /api/v1/accounts - Create account (SUPER_ADMIN only)</li>
 *   <li>GET /api/v1/accounts - List accounts (SUPER_ADMIN only)</li>
 *   <li>GET /api/v1/accounts/{id} - Get account details (SUPER_ADMIN only)</li>
 *   <li>POST /api/v1/accounts/change-password - Change own password (authenticated user)</li>
 *   <li>POST /api/v1/accounts/{id}/lock - Lock account (SUPER_ADMIN only)</li>
 *   <li>POST /api/v1/accounts/{id}/unlock - Unlock account (SUPER_ADMIN only)</li>
 *   <li>POST /api/v1/accounts/{id}/deactivate - Deactivate account (SUPER_ADMIN only)</li>
 *   <li>POST /api/v1/accounts/{id}/activate - Activate account (SUPER_ADMIN only)</li>
 * </ul>
 */
@Slf4j
@RestController
@RequestMapping("/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    /**
     * Create a new account.
     * 
     * <p>Only SUPER_ADMIN can create accounts.</p>
     * 
     * @param request account details
     * @return created account
     */
    @RequiresSuperAdmin
    @PostMapping
    public ResponseEntity<ApiResponse<AccountResponse>> createAccount(
            @Valid @RequestBody CreateAccountRequest request) {
        log.info("Create account request for email: {}", request.getEmail());
        
        AccountResponse response = accountService.createAccount(request);
        
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Account created successfully.", response));
    }

    /**
     * Get account by ID.
     * 
     * <p>SUPER_ADMIN can view all accounts. DOMAIN_CHIEF_ADMIN can view accounts in their domain.</p>
     * 
     * @param accountId account ID
     * @return account details
     */
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'DOMAIN_CHIEF_ADMIN')")
    @GetMapping("/{accountId}")
    public ResponseEntity<ApiResponse<AccountResponse>> getAccountById(@PathVariable Long accountId) {
        log.info("Get account request for ID: {}", accountId);
        
        AccountResponse response = accountService.getAccountById(accountId);
        
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    /**
     * Update own account details.
     * 
     * <p>Authenticated users can update their own full name and phone number.
     * The accountId in the path must match the authenticated user's account.</p>
     * 
     * @param accountId account ID to update
     * @param request update details
     * @return updated account
     */
    @PreAuthorize("isAuthenticated()")
    @PutMapping("/{accountId}")
    public ResponseEntity<ApiResponse<AccountResponse>> updateOwnAccount(
            @PathVariable Long accountId,
            @Valid @RequestBody UpdateAccountRequest request) {
        DomainContext context = DomainContextHolder.getContext();
        Long callerAccountId = context.getAccountId();
        
        log.info("Update own account request for ID: {} by account: {}", accountId, callerAccountId);
        
        AccountResponse response = accountService.updateOwnAccount(accountId, callerAccountId, request);
        
        return ResponseEntity.ok(ApiResponse.success("Account updated successfully.", response));
    }

    /**
     * Get all active accounts with pagination.
     * 
     * <p>SUPER_ADMIN can list all accounts. DOMAIN_CHIEF_ADMIN can only list accounts in their domain.</p>
     * 
     * @param pageable pagination parameters
     * @return page of accounts
     */
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'DOMAIN_CHIEF_ADMIN')")
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<AccountResponse>>> getAllActiveAccounts(
            @PageableDefault(size = 20) Pageable pageable) {
        log.info("Get all active accounts request");
        
        Page<AccountResponse> page = accountService.getAllActiveAccounts(pageable);
        
        return ResponseEntity.ok(ApiResponse.success(PageResponse.from(page)));
    }

    /**
     * Search accounts by email pattern.
     * 
     * <p>SUPER_ADMIN can search all accounts. DOMAIN_CHIEF_ADMIN can only search accounts in their domain.</p>
     * 
     * @param email email search pattern
     * @param pageable pagination parameters
     * @return page of matching accounts
     */
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'DOMAIN_CHIEF_ADMIN')")
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<PageResponse<AccountResponse>>> searchAccountsByEmail(
            @RequestParam String email,
            @PageableDefault(size = 20) Pageable pageable) {
        log.info("Search accounts by email: {}", email);
        
        Page<AccountResponse> page = accountService.searchAccountsByEmail(email, pageable);
        
        return ResponseEntity.ok(ApiResponse.success(PageResponse.from(page)));
    }

    /**
     * Change own password.
     * 
     * <p>Authenticated users can change their own password.</p>
     * 
     * @param request password change details
     * @return success message
     */
    @PreAuthorize("isAuthenticated()")
    @PostMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request) {
        DomainContext context = DomainContextHolder.getContext();
        Long accountId = context.getAccountId();
        
        log.info("Change password request for account: {}", accountId);
        
        accountService.changePassword(accountId, request);
        
        return ResponseEntity.ok(ApiResponse.success("Password changed successfully."));
    }

    /**
     * Lock an account.
     * 
     * <p>Only SUPER_ADMIN can lock accounts.</p>
     * 
     * @param accountId account ID
     * @return success message
     */
    @RequiresSuperAdmin
    @PostMapping("/{accountId}/lock")
    public ResponseEntity<ApiResponse<Void>> lockAccount(@PathVariable Long accountId) {
        log.info("Lock account request for ID: {}", accountId);
        
        accountService.lockAccount(accountId);
        
        return ResponseEntity.ok(ApiResponse.success("Account locked successfully."));
    }

    /**
     * Unlock an account.
     * 
     * <p>Only SUPER_ADMIN can unlock accounts.</p>
     * 
     * @param accountId account ID
     * @return success message
     */
    @RequiresSuperAdmin
    @PostMapping("/{accountId}/unlock")
    public ResponseEntity<ApiResponse<Void>> unlockAccount(@PathVariable Long accountId) {
        log.info("Unlock account request for ID: {}", accountId);
        
        accountService.unlockAccount(accountId);
        
        return ResponseEntity.ok(ApiResponse.success("Account unlocked successfully."));
    }

    /**
     * Deactivate an account.
     * 
     * <p>Only SUPER_ADMIN can deactivate accounts.</p>
     * 
     * @param accountId account ID
     * @return success message
     */
    @RequiresSuperAdmin
    @PostMapping("/{accountId}/deactivate")
    public ResponseEntity<ApiResponse<Void>> deactivateAccount(@PathVariable Long accountId) {
        log.info("Deactivate account request for ID: {}", accountId);
        
        accountService.deactivateAccount(accountId);
        
        return ResponseEntity.ok(ApiResponse.success("Account deactivated successfully."));
    }

    /**
     * Activate an account.
     * 
     * <p>Only SUPER_ADMIN can activate accounts.</p>
     * 
     * @param accountId account ID
     * @return success message
     */
    @RequiresSuperAdmin
    @PostMapping("/{accountId}/activate")
    public ResponseEntity<ApiResponse<Void>> activateAccount(@PathVariable Long accountId) {
        log.info("Activate account request for ID: {}", accountId);
        
        accountService.activateAccount(accountId);
        
        return ResponseEntity.ok(ApiResponse.success("Account activated successfully."));
    }

    /**
     * Get referral status for the authenticated user.
     * 
     * <p>Returns the user's referral code if they have subscribed to the referral program,
     * or null if they haven't.</p>
     * 
     * @return referral code or null
     */
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/me/referral")
    public ResponseEntity<ApiResponse<String>> getReferralStatus() {
        DomainContext context = DomainContextHolder.getContext();
        Long accountId = context.getAccountId();
        
        log.info("Get referral status for account: {}", accountId);
        
        String referralCode = accountService.getReferralCode(accountId);
        
        log.info("Referral code for account {}: '{}' (isNull={}, isEmpty={})", 
                accountId, referralCode, referralCode == null, 
                referralCode != null && referralCode.isEmpty());
        
        // Use the two-parameter method to ensure referralCode goes to data field
        return ResponseEntity.ok(ApiResponse.success("Referral code retrieved", referralCode));
    }

    /**
     * Subscribe to the referral program.
     * 
     * <p>Generates a unique referral code for the authenticated user.</p>
     * 
     * @return the generated referral code
     */
    @PreAuthorize("isAuthenticated()")
    @PostMapping("/me/referral/subscribe")
    public ResponseEntity<ApiResponse<String>> subscribeToReferralProgram() {
        DomainContext context = DomainContextHolder.getContext();
        Long accountId = context.getAccountId();
        
        log.info("Subscribe to referral program request for account: {}", accountId);
        
        String referralCode = accountService.subscribeToReferralProgram(accountId);
        
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Successfully subscribed to referral program.", referralCode));
    }
}
