package com.myvipass.membership.controller;

import com.myvipass.common.dto.ApiResponse;
import com.myvipass.common.dto.PageResponse;
import com.myvipass.membership.dto.*;
import com.myvipass.membership.service.MembershipService;
import com.myvipass.common.security.SecurityAnnotations.RequiresDomainAdmin;
import com.myvipass.common.security.SecurityAnnotations.RequiresDomainChiefAdmin;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Membership management REST controller.
 * 
 * <p>Handles adding users to domains, role assignment, and profile management.</p>
 * 
 * <p><b>Protected Endpoints:</b></p>
 * <ul>
 *   <li>POST /api/v1/memberships - Add member to domain (DOMAIN_CHIEF_ADMIN or above)</li>
 *   <li>GET /api/v1/memberships/{id} - Get membership details (DOMAIN_CHIEF_ADMIN or above)</li>
 *   <li>GET /api/v1/memberships/domain/{domainId} - List members in domain (DOMAIN_CHIEF_ADMIN or above)</li>
 *   <li>GET /api/v1/memberships/account/{accountId} - List domains for account (DOMAIN_CHIEF_ADMIN or above)</li>
 *   <li>PUT /api/v1/memberships/{id}/roles - Update member roles (DOMAIN_CHIEF_ADMIN or above)</li>
 *   <li>POST /api/v1/memberships/{id}/suspend - Suspend membership (DOMAIN_CHIEF_ADMIN or above)</li>
 *   <li>POST /api/v1/memberships/{id}/activate - Activate membership (DOMAIN_CHIEF_ADMIN or above)</li>
 *   <li>POST /api/v1/memberships/{id}/revoke - Revoke membership (DOMAIN_CHIEF_ADMIN or above)</li>
 *   <li>DELETE /api/v1/memberships/{id} - Remove member from domain (DOMAIN_CHIEF_ADMIN or above)</li>
 *   <li>PUT /api/v1/memberships/{id}/profile - Create/update profile (DOMAIN_CHIEF_ADMIN or above)</li>
 *   <li>GET /api/v1/memberships/{id}/profile - Get profile (DOMAIN_CHIEF_ADMIN or above)</li>
 * </ul>
 */
@Slf4j
@RestController
@RequestMapping("/memberships")
@RequiredArgsConstructor
public class MembershipController {

    private final MembershipService membershipService;

    /**
     * Add a member with account creation and setup email.
     * 
     * <p>DOMAIN_CHIEF_ADMIN, DOMAIN_ADMIN, or SUPER_ADMIN can add members with this endpoint.
     * Creates account if doesn't exist, adds to domain, and sends setup email.</p>
     * 
     * @param request member details with role
     * @return created membership
     */
    @RequiresDomainAdmin
    @PostMapping("/add-with-setup")
    public ResponseEntity<ApiResponse<MembershipResponse>> addMemberWithSetup(
            @Valid @RequestBody AddMemberWithSetupRequest request) {
        log.info("Add member with setup request: email={}, domainId={}, role={}", 
                request.getEmail(), request.getDomainId(), request.getRole());
        
        MembershipResponse response = membershipService.addMemberWithSetup(request);
        
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Member added successfully. Setup email sent.", response));
    }

    /**
     * Bulk add members with account creation and setup emails.
     * 
     * <p>DOMAIN_CHIEF_ADMIN, DOMAIN_ADMIN, or SUPER_ADMIN can bulk add members.
     * Creates accounts for emails if they don't exist, adds to domain, 
     * and sends individual setup emails to each new member.</p>
     * 
     * @param request bulk member details including list of emails and common role
     * @return response with successful and failed additions
     */
    @RequiresDomainAdmin
    @PostMapping("/bulk-add-with-setup")
    public ResponseEntity<ApiResponse<BulkAddMembersResponse>> bulkAddMembersWithSetup(
            @Valid @RequestBody BulkAddMembersRequest request) {
        log.info("Bulk add members request: emailCount={}, domainId={}, role={}", 
                request.getEmails().size(), request.getDomainId(), request.getRole());
        
        BulkAddMembersResponse response = membershipService.bulkAddMembersWithSetup(request);
        
        String message = String.format(
                "Bulk add completed: %d successful, %d failed", 
                response.getSuccessCount(), response.getFailedCount()
        );
        
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success(message, response));
    }

    /**
     * Add a member to a domain.
     * 
     * <p>DOMAIN_CHIEF_ADMIN, DOMAIN_ADMIN, or SUPER_ADMIN can add members.</p>
     * 
     * @param request member addition details
     * @return created membership
     */
    @RequiresDomainAdmin
    @PostMapping
    public ResponseEntity<ApiResponse<MembershipResponse>> addMember(
            @Valid @RequestBody AddMemberRequest request) {
        log.info("Add member request: accountId={}, domainId={}", 
                request.getAccountId(), request.getDomainId());
        
        MembershipResponse response = membershipService.addMember(request);
        
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Member added successfully.", response));
    }

    /**
     * Get membership by ID.
     * 
     * <p>DOMAIN_CHIEF_ADMIN or SUPER_ADMIN can view memberships.</p>
     * 
     * @param membershipId membership ID
     * @return membership details
     */
    @RequiresDomainChiefAdmin
    @GetMapping("/{membershipId}")
    public ResponseEntity<ApiResponse<MembershipResponse>> getMembershipById(
            @PathVariable Long membershipId) {
        log.info("Get membership request for ID: {}", membershipId);
        
        MembershipResponse response = membershipService.getMembershipById(membershipId);
        
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    /**
     * Get all members in a domain with pagination.
     * 
     * <p>DOMAIN_CHIEF_ADMIN or SUPER_ADMIN can list members.</p>
     * 
     * @param domainId domain ID
     * @param pageable pagination parameters
     * @return page of memberships
     */
    @RequiresDomainAdmin
    @GetMapping("/domain/{domainId}")
    public ResponseEntity<ApiResponse<PageResponse<MembershipResponse>>> getMembersByDomain(
            @PathVariable Long domainId,
            @PageableDefault(size = 20) Pageable pageable) {
        log.info("Get members by domain request for domainId: {}", domainId);
        
        Page<MembershipResponse> page = membershipService.getMembersByDomain(domainId, pageable);
        
        return ResponseEntity.ok(ApiResponse.success(PageResponse.from(page)));
    }

    /**
     * Get all domains for an account with pagination.
     * 
     * <p>DOMAIN_CHIEF_ADMIN or SUPER_ADMIN can list domains for accounts.</p>
     * 
     * @param accountId account ID
     * @param pageable pagination parameters
     * @return page of memberships
     */
    @RequiresDomainChiefAdmin
    @GetMapping("/account/{accountId}")
    public ResponseEntity<ApiResponse<PageResponse<MembershipResponse>>> getDomainsByAccount(
            @PathVariable Long accountId,
            @PageableDefault(size = 20) Pageable pageable) {
        log.info("Get domains by account request for accountId: {}", accountId);
        
        Page<MembershipResponse> page = membershipService.getDomainsByAccount(accountId, pageable);
        
        return ResponseEntity.ok(ApiResponse.success(PageResponse.from(page)));
    }

    /**
     * Update member's roles in a domain.
     * 
     * <p>DOMAIN_CHIEF_ADMIN or SUPER_ADMIN can update roles.</p>
     * 
     * @param membershipId membership ID
     * @param request role update details
     * @return updated membership
     */
    @RequiresDomainChiefAdmin
    @PutMapping("/{membershipId}/roles")
    public ResponseEntity<ApiResponse<MembershipResponse>> updateMemberRoles(
            @PathVariable Long membershipId,
            @Valid @RequestBody UpdateMemberRolesRequest request) {
        log.info("Update member roles request for membershipId: {}", membershipId);
        
        // Ensure membershipId in path matches request
        request.setMembershipId(membershipId);
        
        MembershipResponse response = membershipService.updateMemberRoles(request);
        
        return ResponseEntity.ok(ApiResponse.success("Member roles updated successfully.", response));
    }

    /**
     * Update membership details (position and unit).
     * 
     * <p>DOMAIN_ADMIN, DOMAIN_CHIEF_ADMIN, or SUPER_ADMIN can update membership details.</p>
     * <p>DOMAIN_ADMIN can only update DOMAIN_USER members.</p>
     * 
     * @param membershipId membership ID
     * @param request update request
     * @return updated membership
     */
    @RequiresDomainAdmin
    @PutMapping("/{membershipId}")
    public ResponseEntity<ApiResponse<MembershipResponse>> updateMembershipDetails(
            @PathVariable Long membershipId,
            @Valid @RequestBody com.myvipass.membership.dto.UpdateMembershipRequest request) {
        log.info("Update membership details request for membershipId: {}", membershipId);
        
        MembershipResponse response = membershipService.updateMembershipDetails(membershipId, request);
        
        return ResponseEntity.ok(ApiResponse.success("Membership details updated successfully.", response));
    }

    /**
     * Suspend a membership.
     * 
     * <p>DOMAIN_ADMIN, DOMAIN_CHIEF_ADMIN, or SUPER_ADMIN can suspend memberships.</p>
     * <p>DOMAIN_ADMIN can only suspend DOMAIN_USER members.</p>
     * 
     * @param membershipId membership ID
     * @return success message
     */
    @RequiresDomainAdmin
    @PostMapping("/{membershipId}/suspend")
    public ResponseEntity<ApiResponse<Void>> suspendMembership(@PathVariable Long membershipId) {
        log.info("Suspend membership request for ID: {}", membershipId);
        
        membershipService.suspendMembership(membershipId);
        
        return ResponseEntity.ok(ApiResponse.success("Membership suspended successfully."));
    }

    /**
     * Activate a membership.
     * 
     * <p>DOMAIN_ADMIN, DOMAIN_CHIEF_ADMIN, or SUPER_ADMIN can activate memberships.</p>
     * <p>DOMAIN_ADMIN can only activate DOMAIN_USER members.</p>
     * 
     * @param membershipId membership ID
     * @return success message
     */
    @RequiresDomainAdmin
    @PostMapping("/{membershipId}/activate")
    public ResponseEntity<ApiResponse<Void>> activateMembership(@PathVariable Long membershipId) {
        log.info("Activate membership request for ID: {}", membershipId);
        
        membershipService.activateMembership(membershipId);
        
        return ResponseEntity.ok(ApiResponse.success("Membership activated successfully."));
    }

    /**
     * Revoke a membership.
     * 
     * <p>DOMAIN_ADMIN, DOMAIN_CHIEF_ADMIN, or SUPER_ADMIN can revoke memberships.</p>
     * <p>DOMAIN_ADMIN can only revoke DOMAIN_USER members.</p>
     * 
     * @param membershipId membership ID
     * @return success message
     */
    @RequiresDomainAdmin
    @PostMapping("/{membershipId}/revoke")
    public ResponseEntity<ApiResponse<Void>> revokeMembership(@PathVariable Long membershipId) {
        log.info("Revoke membership request for ID: {}", membershipId);
        
        membershipService.revokeMembership(membershipId);
        
        return ResponseEntity.ok(ApiResponse.success("Membership revoked successfully."));
    }

    /**
     * Remove a member from a domain completely.
     * 
     * <p>DOMAIN_ADMIN, DOMAIN_CHIEF_ADMIN, or SUPER_ADMIN can remove members.</p>
     * <p>DOMAIN_ADMIN can only remove DOMAIN_USER members.</p>
     * <p>This action permanently deletes the membership and notifies the member.</p>
     * 
     * @param membershipId membership ID
     * @return success message
     */
    @RequiresDomainAdmin
    @DeleteMapping("/{membershipId}")
    public ResponseEntity<ApiResponse<Void>> removeMember(@PathVariable Long membershipId) {
        log.info("Remove member request for ID: {}", membershipId);
        
        membershipService.removeMember(membershipId);
        
        return ResponseEntity.ok(ApiResponse.success("Member removed successfully and has been notified."));
    }

    /**
     * Create or update user profile for a membership.
     * 
     * <p>DOMAIN_ADMIN, DOMAIN_CHIEF_ADMIN, or SUPER_ADMIN can manage profiles.</p>
     * <p>DOMAIN_ADMIN can only manage DOMAIN_USER profiles.</p>
     * 
     * @param membershipId membership ID
     * @param request profile details
     * @return created/updated profile
     */
    @RequiresDomainAdmin
    @PutMapping("/{membershipId}/profile")
    public ResponseEntity<ApiResponse<DomainUserProfileResponse>> createOrUpdateProfile(
            @PathVariable Long membershipId,
            @Valid @RequestBody DomainUserProfileRequest request) {
        log.info("Create/update profile request for membershipId: {}", membershipId);
        
        DomainUserProfileResponse response = membershipService.createOrUpdateProfile(membershipId, request);
        
        return ResponseEntity.ok(ApiResponse.success("Profile saved successfully.", response));
    }

    /**
     * Get user profile for a membership.
     * 
     * <p>DOMAIN_ADMIN, DOMAIN_CHIEF_ADMIN, or SUPER_ADMIN can view profiles.</p>
     * <p>DOMAIN_ADMIN can only view DOMAIN_USER profiles.</p>
     * 
     * @param membershipId membership ID
     * @return profile details
     */
    @RequiresDomainAdmin
    @GetMapping("/{membershipId}/profile")
    public ResponseEntity<ApiResponse<DomainUserProfileResponse>> getProfile(
            @PathVariable Long membershipId) {
        log.info("Get profile request for membershipId: {}", membershipId);
        
        DomainUserProfileResponse response = membershipService.getProfile(membershipId);
        
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
