package com.myvipass.referral.controller;

import com.myvipass.common.dto.ApiResponse;
import com.myvipass.common.dto.PageResponse;
import com.myvipass.common.security.DomainContext;
import com.myvipass.common.security.DomainContextHolder;
import com.myvipass.referral.dto.ReferralResponse;
import com.myvipass.referral.service.ReferralService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Referral program REST controller.
 * 
 * <p>Handles referral program queries and statistics.</p>
 * 
 * <p><b>Protected Endpoints:</b></p>
 * <ul>
 *   <li>GET /api/v1/referrals/me - Get current user's referrals (authenticated user)</li>
 * </ul>
 */
@Slf4j
@RestController
@RequestMapping("/referrals")
@RequiredArgsConstructor
public class ReferralController {

    private final ReferralService referralService;

    /**
     * Get all accounts referred by the authenticated user.
     * 
     * <p>Returns a paginated list of accounts that signed up using the current user's referral code.</p>
     * 
     * @param pageable pagination parameters
     * @return page of referred accounts
     */
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<PageResponse<ReferralResponse>>> getMyReferrals(
            @PageableDefault(size = 20) Pageable pageable) {
        DomainContext context = DomainContextHolder.getContext();
        Long accountId = context.getAccountId();
        
        log.info("Get referrals for account: {}", accountId);
        
        Page<ReferralResponse> referrals = referralService.getReferralsByInviter(accountId, pageable);
        
        return ResponseEntity.ok(ApiResponse.success(PageResponse.from(referrals)));
    }

    /**
     * Get count of referrals made by the authenticated user.
     * 
     * @return referral count
     */
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/me/count")
    public ResponseEntity<ApiResponse<Long>> getMyReferralCount() {
        DomainContext context = DomainContextHolder.getContext();
        Long accountId = context.getAccountId();
        
        log.info("Get referral count for account: {}", accountId);
        
        long count = referralService.countReferralsByInviter(accountId);
        
        return ResponseEntity.ok(ApiResponse.success(count));
    }
}
