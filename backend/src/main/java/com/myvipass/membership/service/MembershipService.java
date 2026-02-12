package com.myvipass.membership.service;

import com.myvipass.account.repository.AccountRepository;
import com.myvipass.auth.entity.AccountSetupToken;
import com.myvipass.auth.repository.AccountSetupTokenRepository;
import com.myvipass.common.enums.DomainType;
import com.myvipass.common.enums.MembershipStatus;
import com.myvipass.common.enums.Role;
import com.myvipass.common.exception.ResourceAlreadyExistsException;
import com.myvipass.common.exception.ResourceNotFoundException;
import com.myvipass.common.exception.ValidationException;
import com.myvipass.account.entity.Account;
import com.myvipass.domain.entity.Domain;
import com.myvipass.membership.dto.AddMemberWithSetupRequest;
import com.myvipass.membership.dto.BulkAddMembersRequest;
import com.myvipass.membership.dto.BulkAddMembersResponse;
import com.myvipass.membership.entity.DomainMembership;
import com.myvipass.membership.entity.DomainRole;
import com.myvipass.membership.entity.DomainUserProfile;
import com.myvipass.domain.repository.DomainRepository;
import com.myvipass.membership.dto.AddMemberRequest;
import com.myvipass.membership.dto.DomainUserProfileRequest;
import com.myvipass.membership.dto.DomainUserProfileResponse;
import com.myvipass.membership.dto.MembershipResponse;
import com.myvipass.membership.dto.UpdateMemberRolesRequest;
import com.myvipass.membership.mapper.DomainUserProfileMapper;
import com.myvipass.membership.mapper.MembershipMapper;
import com.myvipass.membership.repository.DomainMembershipRepository;
import com.myvipass.membership.repository.DomainRoleRepository;
import com.myvipass.membership.repository.DomainUserProfileRepository;
import com.myvipass.messaging.service.EmailService;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Membership management service.
 * 
 * <p>Handles adding users to domains, role assignment, and profile management.</p>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MembershipService {

    private final DomainMembershipRepository membershipRepository;
    private final DomainRoleRepository roleRepository;
    private final DomainUserProfileRepository profileRepository;
    private final AccountRepository accountRepository;
    private final DomainRepository domainRepository;
    private final AccountSetupTokenRepository setupTokenRepository;
    private final EmailService emailService;
    private final MembershipMapper membershipMapper;
    private final DomainUserProfileMapper profileMapper;
    private final EntityManager entityManager;

    @Value("${app.setup.base-url:http://localhost:5173/setup-password}")
    private String setupBaseUrl;

    @Value("${app.setup.token-validity-hours:48}")
    private int tokenValidityHours;

    /**
     * Add a member to a domain with specific roles.
     * 
     * <p>SUPER_ADMIN or DOMAIN_CHIEF_ADMIN can add members.</p>
     * 
     * @param request member addition details
     * @return created membership
     * @throws ResourceAlreadyExistsException if membership already exists
     */
    @Transactional
    public MembershipResponse addMember(AddMemberRequest request) {
        log.info("Adding member: accountId={}, domainId={}", 
                request.getAccountId(), request.getDomainId());

        // Verify account exists
        Account account = accountRepository.findById(request.getAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + request.getAccountId()));

        // Verify domain exists
        Domain domain = domainRepository.findById(request.getDomainId())
                .orElseThrow(() -> new ResourceNotFoundException("Domain not found: " + request.getDomainId()));

        // GLOBAL domain restriction: Check if account belongs to a GLOBAL domain
        // Accounts in GLOBAL domains cannot belong to any other domain
        if (membershipRepository.existsByAccountIdAndDomainType(request.getAccountId(), DomainType.GLOBAL)) {
            throw new ValidationException(
                "This account has global system access and cannot be added to another domain. " +
                "Super admins can only exist under one domain."
            );
        }

        // GLOBAL domain restriction: If target domain is GLOBAL, the account must not exist in any other domain
        // Super admins can only have one instance of existence on the system
        if (domain.getType() == DomainType.GLOBAL && membershipRepository.existsAnyMembershipByAccountEmail(account.getEmail())) {
            throw new ValidationException(
                "A super admin can only exist under one domain. Please use another account or remove this account from existing domain."
            );
        }

        // Check if membership already exists
        if (membershipRepository.findByAccountIdAndDomainId(request.getAccountId(), request.getDomainId()).isPresent()) {
            throw new ResourceAlreadyExistsException(
                "Account " + request.getAccountId() + " is already a member of domain " + request.getDomainId()
            );
        }

        // Validate roles
        validateRoles(request.getRoles());

        // Get current user who is adding this member
        Long currentAccountId = com.myvipass.common.security.DomainContextHolder.getAccountId();
        Account addedByAccount = accountRepository.findById(currentAccountId)
                .orElse(null);

        // Create membership
        DomainMembership membership = DomainMembership.builder()
                .account(account)
                .domain(domain)
                .membershipStatus(MembershipStatus.ACTIVE)
                .addedBy(addedByAccount)
                .build();

        DomainMembership savedMembership = membershipRepository.save(membership);

        // Create roles
        Set<DomainRole> roles = request.getRoles().stream()
                .map(role -> DomainRole.builder()
                        .membership(savedMembership)
                        .role(role)
                        .build())
                .collect(Collectors.toSet());

        roleRepository.saveAll(roles);
        savedMembership.setRoles(roles);

        log.info("Member added successfully: accountId={}, domainId={}, roles={}", 
                request.getAccountId(), request.getDomainId(), request.getRoles());

        // Reload with full details
        DomainMembership fullMembership = membershipRepository
                .findByIdWithDetails(savedMembership.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + savedMembership.getId()));

        return membershipMapper.toResponse(fullMembership);
    }

    /**
     * Get membership by ID.
     * 
     * @param membershipId membership ID
     * @return membership details
     * @throws ResourceNotFoundException if membership not found
     */
    @Transactional(readOnly = true)
    public MembershipResponse getMembershipById(Long membershipId) {
        DomainMembership membership = membershipRepository.findByIdWithDetails(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + membershipId));
        
        return membershipMapper.toResponse(membership);
    }

    /**
     * Get all members in a domain.
     * 
     * @param domainId domain ID
     * @param pageable pagination parameters
     * @return page of memberships
     */
    @Transactional(readOnly = true)
    public Page<MembershipResponse> getMembersByDomain(Long domainId, Pageable pageable) {
        return membershipRepository.findByDomainIdWithAccount(domainId, pageable)
                .map(membershipMapper::toResponse);
    }

    /**
     * Get all domains for an account.
     * 
     * @param accountId account ID
     * @return list of memberships
     */
    @Transactional(readOnly = true)
    public Page<MembershipResponse> getDomainsByAccount(Long accountId, Pageable pageable) {
        return membershipRepository.findByAccountIdWithDomainPaginated(accountId, pageable)
                .map(membershipMapper::toResponse);
    }

    /**
     * Update member's roles in a domain.
     * 
     * <p>SUPER_ADMIN or DOMAIN_CHIEF_ADMIN can update roles.</p>
     * 
     * @param request role update details
     * @return updated membership
     */
    @Transactional
    public MembershipResponse updateMemberRoles(UpdateMemberRolesRequest request) {
        log.info("Updating member roles: membershipId={}, roles={}", 
                request.getMembershipId(), request.getRoles());

        DomainMembership membership = membershipRepository.findByIdWithDetails(request.getMembershipId())
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + request.getMembershipId()));

        // Validate roles
        validateRoles(request.getRoles());

        // Get current roles
        Set<Role> currentRoles = membership.getRoles().stream()
                .map(DomainRole::getRole)
                .collect(Collectors.toSet());

        // Find roles to add (in new set but not in current)
        Set<Role> rolesToAdd = request.getRoles().stream()
                .filter(role -> !currentRoles.contains(role))
                .collect(Collectors.toSet());

        // Find roles to remove (in current but not in new set)
        Set<Role> rolesToRemove = currentRoles.stream()
                .filter(role -> !request.getRoles().contains(role))
                .collect(Collectors.toSet());

        // Remove roles that are no longer needed
        if (!rolesToRemove.isEmpty()) {
            List<DomainRole> rolesToDelete = membership.getRoles().stream()
                    .filter(domainRole -> rolesToRemove.contains(domainRole.getRole()))
                    .collect(Collectors.toList());
            roleRepository.deleteAll(rolesToDelete);
            membership.getRoles().removeAll(rolesToDelete);
        }

        // Add new roles
        if (!rolesToAdd.isEmpty()) {
            Set<DomainRole> newRoles = rolesToAdd.stream()
                    .map(role -> DomainRole.builder()
                            .membership(membership)
                            .role(role)
                            .build())
                    .collect(Collectors.toSet());
            roleRepository.saveAll(newRoles);
            membership.getRoles().addAll(newRoles);
        }

        log.info("Member roles updated successfully: membershipId={}, added={}, removed={}", 
                request.getMembershipId(), rolesToAdd, rolesToRemove);

        // Send email notification about role change
        try {
            String newRoleDisplay = formatRolesForDisplay(request.getRoles());
            String domainType = membership.getDomain().getType() != null 
                    ? membership.getDomain().getType().name() 
                    : "ORGANIZATION";
            
            emailService.sendRoleChangeNotification(
                membership.getAccount().getEmail(),
                membership.getAccount().getFullName(),
                membership.getDomain().getName(),
                domainType,
                newRoleDisplay
            );
            log.info("Role change notification sent to: {}", membership.getAccount().getEmail());
        } catch (Exception e) {
            log.error("Failed to send role change notification email", e);
            // Don't fail the role update if email fails
        }

        // Reload with full details
        DomainMembership updatedMembership = membershipRepository
                .findByIdWithDetails(membership.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + membership.getId()));

        return membershipMapper.toResponse(updatedMembership);
    }

    /**
     * Update membership details (position and unit).
     * 
     * @param membershipId membership ID
     * @param request update request
     * @return updated membership
     */
    @Transactional
    public MembershipResponse updateMembershipDetails(Long membershipId, com.myvipass.membership.dto.UpdateMembershipRequest request) {
        log.info("Updating membership details: membershipId={}", membershipId);

        DomainMembership membership = membershipRepository.findByIdWithDetails(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + membershipId));

        // Validate domain admin can only manage domain users
        validateDomainAdminCanManageMember(membership);

        // Update position and unit
        if (request.getMembershipPosition() != null) {
            membership.setMembershipPosition(request.getMembershipPosition());
        }
        if (request.getMembershipUnit() != null) {
            membership.setMembershipUnit(request.getMembershipUnit());
        }

        membershipRepository.save(membership);
        log.info("Membership details updated successfully: membershipId={}", membershipId);

        // Reload with full details
        DomainMembership updatedMembership = membershipRepository
                .findByIdWithDetails(membership.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + membership.getId()));

        return membershipMapper.toResponse(updatedMembership);
    }

    /**
     * Suspend a membership.
     * 
     * <p>DOMAIN_ADMIN, DOMAIN_CHIEF_ADMIN, or SUPER_ADMIN can suspend memberships.</p>
     * <p>DOMAIN_ADMIN can only suspend DOMAIN_USER members.</p>
     * 
     * @param membershipId membership ID
     */
    @Transactional
    public void suspendMembership(Long membershipId) {
        log.info("Suspending membership: {}", membershipId);

        DomainMembership membership = membershipRepository.findByIdWithDetails(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + membershipId));

        // Validate domain admin can only manage domain users
        validateDomainAdminCanManageMember(membership);

        membership.suspend();
        membershipRepository.save(membership);

        log.info("Membership suspended successfully: {}", membershipId);
    }

    /**
     * Activate a membership.
     * 
     * <p>DOMAIN_ADMIN, DOMAIN_CHIEF_ADMIN, or SUPER_ADMIN can activate memberships.</p>
     * <p>DOMAIN_ADMIN can only activate DOMAIN_USER members.</p>
     * 
     * @param membershipId membership ID
     */
    @Transactional
    public void activateMembership(Long membershipId) {
        log.info("Activating membership: {}", membershipId);

        DomainMembership membership = membershipRepository.findByIdWithDetails(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + membershipId));

        // Validate domain admin can only manage domain users
        validateDomainAdminCanManageMember(membership);

        membership.activate();
        membershipRepository.save(membership);

        log.info("Membership activated successfully: {}", membershipId);
    }

    /**
     * Revoke a membership.
     * 
     * <p>DOMAIN_ADMIN, DOMAIN_CHIEF_ADMIN, or SUPER_ADMIN can revoke memberships.</p>
     * <p>DOMAIN_ADMIN can only revoke DOMAIN_USER members.</p>
     * 
     * @param membershipId membership ID
     */
    @Transactional
    public void revokeMembership(Long membershipId) {
        log.info("Revoking membership: {}", membershipId);

        DomainMembership membership = membershipRepository.findByIdWithDetails(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + membershipId));

        // Validate domain admin can only manage domain users
        validateDomainAdminCanManageMember(membership);

        membership.suspend();
        membershipRepository.save(membership);

        log.info("Membership revoked successfully: {}", membershipId);
    }

    /**
     * Remove a member from a domain completely.
     * 
     * <p>DOMAIN_ADMIN, DOMAIN_CHIEF_ADMIN, or SUPER_ADMIN can remove members.</p>
     * <p>DOMAIN_ADMIN can only remove DOMAIN_USER members.</p>
     * <p>This action permanently deletes the membership and associated data,
     * and immediately notifies the member via email.</p>
     * 
     * <p><b>Important:</b> This only removes the member from THIS specific domain.
     * The account itself and any memberships the account has in other domains 
     * are NOT affected. Only the DomainMembership, DomainRoles, and DomainUserProfile 
     * for this specific membership are deleted.</p>
     * 
     * @param membershipId membership ID
     * @throws ResourceNotFoundException if membership not found
     */
    @Transactional
    public void removeMember(Long membershipId) {
        log.info("Removing member: membershipId={}", membershipId);

        // Load membership with full details to get member information for notification
        DomainMembership membership = membershipRepository.findByIdWithDetails(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + membershipId));

        // Validate domain admin can only manage domain users
        validateDomainAdminCanManageMember(membership);

        // Get member information for notification before deletion
        String memberEmail = membership.getAccount().getEmail();
        String memberFullName = membership.getAccount().getFullName() != null 
                ? membership.getAccount().getFullName() 
                : memberEmail;
        String domainName = membership.getDomain().getName();
        String domainType = membership.getDomain().getType() != null 
                ? membership.getDomain().getType().name() 
                : "ORGANIZATION";

        // Prevent removing the chief admin
        boolean isChiefAdmin = membership.getRoles().stream()
                .anyMatch(role -> role.getRole() == Role.DOMAIN_CHIEF_ADMIN);
        
        if (isChiefAdmin) {
            throw new ValidationException("Cannot remove the Chief Administrator. Please assign a new Chief Administrator first.");
        }

        // Detach the entity from persistence context to prevent Hibernate from tracking it
        entityManager.detach(membership);
        log.info("Detached membership from persistence context");

        // Delete associated data using repository methods (execute as native queries)
        // Delete user profile if exists
        profileRepository.deleteByMembershipId(membershipId);
        log.info("Deleted user profile for membership: {}", membershipId);

        // Delete all roles for this membership
        roleRepository.deleteByMembershipId(membershipId);
        log.info("Deleted roles for membership: {}", membershipId);

        // Delete the membership itself
        membershipRepository.deleteById(membershipId);
        log.info("Member removed successfully: membershipId={}, email={}", membershipId, memberEmail);

        // Send notification email to the removed member
        try {
            emailService.sendMemberRemovedNotification(
                memberEmail,
                memberFullName,
                domainName,
                domainType
            );
            log.info("Member removal notification sent to: {}", memberEmail);
        } catch (Exception e) {
            log.error("Failed to send member removal notification to: {}", memberEmail, e);
            // Don't fail the removal if email fails
        }
    }

    /**
     * Create or update user profile for a membership.
     * 
     * @param membershipId membership ID
     * @param request profile details
     * @return created/updated profile
     */
    @Transactional
    public DomainUserProfileResponse createOrUpdateProfile(Long membershipId, DomainUserProfileRequest request) {
        log.info("Creating/updating profile for membership: {}", membershipId);

        DomainMembership membership = membershipRepository.findByIdWithDetails(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + membershipId));

        // Validate domain admin can only manage domain users
        validateDomainAdminCanManageMember(membership);

        DomainUserProfile profile = profileRepository.findByMembershipId(membershipId)
                .orElse(null);

        if (profile == null) {
            // Create new profile
            profile = profileMapper.toEntity(request);
            profile.setMembership(membership);
        } else {
            // Update existing profile
            profileMapper.updateEntity(request, profile);
        }

        DomainUserProfile savedProfile = profileRepository.save(profile);
        
        log.info("Profile saved successfully for membership: {}", membershipId);
        
        return profileMapper.toResponse(savedProfile);
    }

    /**
     * Get user profile for a membership.
     * 
     * <p>DOMAIN_ADMIN can only view DOMAIN_USER profiles.</p>
     * 
     * @param membershipId membership ID
     * @return profile details
     * @throws ResourceNotFoundException if profile not found
     */
    @Transactional(readOnly = true)
    public DomainUserProfileResponse getProfile(Long membershipId) {
        DomainMembership membership = membershipRepository.findByIdWithDetails(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + membershipId));

        // Validate domain admin can only manage domain users
        validateDomainAdminCanManageMember(membership);

        DomainUserProfile profile = profileRepository.findByMembershipId(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found for membership: " + membershipId));
        
        return profileMapper.toResponse(profile);
    }

    /**
     * Add member with account creation and setup email.
     * 
     * <p>Creates account if doesn't exist, adds to domain with role, and sends setup email.</p>
     * <p>Used by DOMAIN_CHIEF_ADMIN to onboard new members to their domain.</p>
     * 
     * @param request member details with role
     * @return created membership
     */
    @Transactional
    public MembershipResponse addMemberWithSetup(AddMemberWithSetupRequest request) {
        log.info("Adding member with setup: email={}, domainId={}, role={}", 
                request.getEmail(), request.getDomainId(), request.getRole());

        // Verify domain exists
        Domain domain = domainRepository.findById(request.getDomainId())
                .orElseThrow(() -> new ResourceNotFoundException("Domain not found: " + request.getDomainId()));

        // GLOBAL domain restriction: Check if email belongs to an account in a GLOBAL domain
        // Accounts in GLOBAL domains cannot belong to any other domain
        if (membershipRepository.existsByAccountEmailAndDomainType(request.getEmail(), DomainType.GLOBAL)) {
            throw new ValidationException(
                "This email belongs to an account with global system access and cannot be added to another domain. " +
                "Super admins can only exist under one domain."
            );
        }

        // GLOBAL domain restriction: If target domain is GLOBAL, the email must not exist in any other domain
        // Super admins can only have one instance of existence on the system
        if (domain.getType() == DomainType.GLOBAL && membershipRepository.existsAnyMembershipByAccountEmail(request.getEmail())) {
            throw new ValidationException(
                "A super admin can only exist under one domain. Please use another email or delete the provided email from existing domain."
            );
        }

        // Check if account exists, create if not
        Optional<Account> existingAccount = accountRepository.findByEmailIgnoreCase(request.getEmail());
        Account account;
        boolean isNewAccount = false;
        boolean hasExistingPassword = false;

        if (existingAccount.isPresent()) {
            account = existingAccount.get();
            hasExistingPassword = !account.getPasswordHash().equals("PENDING_SETUP");
            log.info("Account already exists for email: {}, hasPassword: {}", request.getEmail(), hasExistingPassword);
            
            // Check if already a member of this domain
            if (membershipRepository.findByAccountIdAndDomainId(account.getId(), request.getDomainId()).isPresent()) {
                throw new ResourceAlreadyExistsException(
                    "This user is already a member of the domain"
                );
            }
            
            // Update account name and phone if they were not set before (PENDING_SETUP accounts)
            if (!hasExistingPassword) {
                account.setFullName(request.getFullName());
                account.setPhone(request.getPhone());
                account = accountRepository.save(account);
            }
        } else {
            // Create new account
            account = Account.builder()
                    .email(request.getEmail())
                    .fullName(request.getFullName())
                    .phone(request.getPhone())
                    .passwordHash("PENDING_SETUP") // Temporary - will be set during setup
                    .isLocked(false)
                    .build();
            account = accountRepository.save(account);
            isNewAccount = true;
            log.info("Created new account for email: {}, accountId: {}", request.getEmail(), account.getId());
        }

        // Parse and validate role
        Role memberRole;
        try {
            String roleStr = request.getRole().toUpperCase();
            // Remove ROLE_ prefix if present
            if (roleStr.startsWith("ROLE_")) {
                roleStr = roleStr.substring(5);
            }
            // Ensure DOMAIN_ prefix for domain roles
            if (!roleStr.startsWith("DOMAIN_")) {
                roleStr = "DOMAIN_" + roleStr;
            }
            memberRole = Role.valueOf(roleStr);
        } catch (IllegalArgumentException e) {
            throw new ValidationException("Invalid role: " + request.getRole());
        }

        // Validate role is a domain role
        Set<Role> roles = new HashSet<>();
        roles.add(Role.DOMAIN_USER); // Always add DOMAIN_USER
        if (memberRole != Role.DOMAIN_USER) {
            roles.add(memberRole);
        }
        validateRoles(roles);

        // Get current user who is adding this member
        Long currentAccountId = com.myvipass.common.security.DomainContextHolder.getAccountId();
        Account addedByAccount = accountRepository.findById(currentAccountId)
                .orElse(null);

        // Create membership
        DomainMembership membership = DomainMembership.builder()
                .account(account)
                .domain(domain)
                .membershipStatus(MembershipStatus.ACTIVE)
                .membershipPosition(request.getMembershipPosition())
                .membershipUnit(request.getMembershipUnit())
                .addedBy(addedByAccount)
                .build();
        DomainMembership savedMembership = membershipRepository.save(membership);

        // Create roles
        Set<DomainRole> domainRoles = roles.stream()
                .map(role -> DomainRole.builder()
                        .membership(savedMembership)
                        .role(role)
                        .build())
                .collect(Collectors.toSet());
        roleRepository.saveAll(domainRoles);
        savedMembership.setRoles(domainRoles);

        // Prepare role display string
        String roleDisplay = memberRole.name()
                .replace("ROLE_DOMAIN_", "")
                .replace("DOMAIN_", "")  // Remove "DOMAIN_" prefix from role names
                .replace("_", " ")
                .toLowerCase();
        roleDisplay = Character.toUpperCase(roleDisplay.charAt(0)) + roleDisplay.substring(1);

        // Send appropriate email based on account status
        try {
            if (hasExistingPassword) {
                // User already has an account with password - send notification email only
                emailService.sendExistingMemberDomainNotification(
                        account.getEmail(),
                        account.getFullName(),
                        domain.getName(),
                        domain.getType() != null ? domain.getType().name() : "ORGANIZATION",
                        roleDisplay
                );
                log.info("Domain notification email sent to existing user: {}", request.getEmail());
            } else {
                // New account or account pending setup - send setup email with token
                String token = UUID.randomUUID().toString();
                LocalDateTime expiryDate = LocalDateTime.now().plusHours(tokenValidityHours);
                
                AccountSetupToken setupToken = AccountSetupToken.builder()
                        .token(token)
                        .email(account.getEmail())
                        .domainId(domain.getId())
                        .role(roles.isEmpty() ? null : roles.iterator().next().name())
                        .expiryDate(expiryDate)
                        .build();
                setupTokenRepository.save(setupToken);

                String setupUrl = setupBaseUrl + "?token=" + token;
                emailService.sendMemberAddedEmail(
                        request.getEmail(),
                        account.getFullName(),
                        domain.getName(),
                        domain.getType() != null ? domain.getType().name() : "ORGANIZATION",
                        roleDisplay,
                        setupUrl,
                        tokenValidityHours
                );
                log.info("Setup email sent to: {}", request.getEmail());
            }
        } catch (Exception e) {
            log.error("Failed to send email to: {}", request.getEmail(), e);
            // Don't fail the entire operation if email fails
        }

        log.info("Member added successfully: accountId={}, domainId={}, roles={}, hasExistingPassword={}", 
                account.getId(), request.getDomainId(), roles, hasExistingPassword);

        // Reload with full details
        DomainMembership fullMembership = membershipRepository
                .findByIdWithDetails(savedMembership.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + savedMembership.getId()));

        return membershipMapper.toResponse(fullMembership);
    }

    /**
     * Bulk add members.
     * 
     * <p>Creates accounts for emails if they don't exist, adds to domain with role, 
     * and sends individual setup emails to each member.</p>
     * <p>Used by DOMAIN_CHIEF_ADMIN to onboard multiple members at once.</p>
     * 
     * @param request bulk member details including list of emails and common role
     * @return response with successful and failed additions
     */
    @Transactional
    public BulkAddMembersResponse bulkAddMembersWithSetup(BulkAddMembersRequest request) {
        log.info("Bulk adding members: emailCount={}, domainId={}, role={}", 
                request.getEmails().size(), request.getDomainId(), request.getRole());

        // Verify domain exists
        Domain domain = domainRepository.findById(request.getDomainId())
                .orElseThrow(() -> new ResourceNotFoundException("Domain not found: " + request.getDomainId()));

        // Parse and validate role once for all members
        Role memberRole;
        try {
            String roleStr = request.getRole().toUpperCase();
            if (roleStr.startsWith("ROLE_")) {
                roleStr = roleStr.substring(5);
            }
            if (!roleStr.startsWith("DOMAIN_")) {
                roleStr = "DOMAIN_" + roleStr;
            }
            memberRole = Role.valueOf(roleStr);
        } catch (IllegalArgumentException e) {
            throw new ValidationException("Invalid role: " + request.getRole());
        }

        // Prepare role set
        Set<Role> roles = new HashSet<>();
        roles.add(Role.DOMAIN_USER);
        if (memberRole != Role.DOMAIN_USER) {
            roles.add(memberRole);
        }
        validateRoles(roles);

        // Get current user who is adding these members
        Long currentAccountId = com.myvipass.common.security.DomainContextHolder.getAccountId();
        Account addedByAccount = accountRepository.findById(currentAccountId).orElse(null);

        // Prepare role display string
        String roleDisplay = memberRole.name()
                .replace("ROLE_DOMAIN_", "")
                .replace("DOMAIN_", "")
                .replace("_", " ")
                .toLowerCase();
        roleDisplay = Character.toUpperCase(roleDisplay.charAt(0)) + roleDisplay.substring(1);

        List<BulkAddMembersResponse.MemberResult> successful = new ArrayList<>();
        List<BulkAddMembersResponse.MemberResult> failed = new ArrayList<>();

        // Process each email
        for (String email : request.getEmails()) {
            String trimmedEmail = email.trim().toLowerCase();
            
            // Skip empty emails
            if (trimmedEmail.isEmpty()) {
                continue;
            }

            // Basic email validation
            if (!trimmedEmail.matches("^[A-Za-z0-9+_.-]+@(.+)$")) {
                failed.add(BulkAddMembersResponse.MemberResult.builder()
                        .email(trimmedEmail)
                        .error("Invalid email format")
                        .build());
                continue;
            }

            // GLOBAL domain restriction: Check if email belongs to an account in a GLOBAL domain
            // Accounts in GLOBAL domains cannot belong to any other domain
            if (membershipRepository.existsByAccountEmailAndDomainType(trimmedEmail, DomainType.GLOBAL)) {
                failed.add(BulkAddMembersResponse.MemberResult.builder()
                        .email(trimmedEmail)
                        .error("This email has global system access and cannot be added to another domain")
                        .build());
                continue;
            }

            // GLOBAL domain restriction: If target domain is GLOBAL, the email must not exist in any other domain
            // Super admins can only have one instance of existence on the system
            if (domain.getType() == DomainType.GLOBAL && membershipRepository.existsAnyMembershipByAccountEmail(trimmedEmail)) {
                failed.add(BulkAddMembersResponse.MemberResult.builder()
                        .email(trimmedEmail)
                        .error("A super admin can only exist under one domain. Please use another email or remove this email from existing domain.")
                        .build());
                continue;
            }

            try {
                // Check if account exists, create if not
                Optional<Account> existingAccount = accountRepository.findByEmailIgnoreCase(trimmedEmail);
                Account account;
                boolean hasExistingPassword = false;

                if (existingAccount.isPresent()) {
                    account = existingAccount.get();
                    hasExistingPassword = !account.getPasswordHash().equals("PENDING_SETUP");
                    
                    // Check if already a member of this domain
                    if (membershipRepository.findByAccountIdAndDomainId(account.getId(), request.getDomainId()).isPresent()) {
                        failed.add(BulkAddMembersResponse.MemberResult.builder()
                                .email(trimmedEmail)
                                .error("Already a member of this domain")
                                .build());
                        continue;
                    }
                } else {
                    // Create new account with email as temporary name
                    account = Account.builder()
                            .email(trimmedEmail)
                            .fullName(trimmedEmail) // User will set proper name during setup
                            .passwordHash("PENDING_SETUP")
                            .isLocked(false)
                            .build();
                    account = accountRepository.save(account);
                }

                // Create membership
                DomainMembership membership = DomainMembership.builder()
                        .account(account)
                        .domain(domain)
                        .membershipStatus(MembershipStatus.ACTIVE)
                        .membershipPosition(request.getMembershipPosition())
                        .membershipUnit(request.getMembershipUnit())
                        .addedBy(addedByAccount)
                        .build();
                DomainMembership savedMembership = membershipRepository.save(membership);

                // Create roles
                Set<DomainRole> domainRoles = roles.stream()
                        .map(role -> DomainRole.builder()
                                .membership(savedMembership)
                                .role(role)
                                .build())
                        .collect(Collectors.toSet());
                roleRepository.saveAll(domainRoles);

                // Send appropriate email
                try {
                    if (hasExistingPassword) {
                        emailService.sendExistingMemberDomainNotification(
                                account.getEmail(),
                                account.getFullName(),
                                domain.getName(),
                                domain.getType() != null ? domain.getType().name() : "ORGANIZATION",
                                roleDisplay
                        );
                    } else {
                        String token = UUID.randomUUID().toString();
                        LocalDateTime expiryDate = LocalDateTime.now().plusHours(tokenValidityHours);
                        
                        AccountSetupToken setupToken = AccountSetupToken.builder()
                                .token(token)
                                .email(account.getEmail())
                                .domainId(domain.getId())
                                .role(roles.isEmpty() ? null : roles.iterator().next().name())
                                .expiryDate(expiryDate)
                                .build();
                        setupTokenRepository.save(setupToken);

                        String setupUrl = setupBaseUrl + "?token=" + token;
                        emailService.sendMemberAddedEmail(
                                trimmedEmail,
                                account.getFullName(),
                                domain.getName(),
                                domain.getType() != null ? domain.getType().name() : "ORGANIZATION",
                                roleDisplay,
                                setupUrl,
                                tokenValidityHours
                        );
                    }
                } catch (Exception e) {
                    log.error("Failed to send email to: {}", trimmedEmail, e);
                    // Don't fail - member was added successfully
                }

                successful.add(BulkAddMembersResponse.MemberResult.builder()
                        .email(trimmedEmail)
                        .membershipId(savedMembership.getId())
                        .build());

            } catch (Exception e) {
                log.error("Failed to add member: {}", trimmedEmail, e);
                failed.add(BulkAddMembersResponse.MemberResult.builder()
                        .email(trimmedEmail)
                        .error(e.getMessage())
                        .build());
            }
        }

        log.info("Bulk add completed: successful={}, failed={}", successful.size(), failed.size());

        return BulkAddMembersResponse.builder()
                .totalProcessed(successful.size() + failed.size())
                .successCount(successful.size())
                .failedCount(failed.size())
                .successful(successful)
                .failed(failed)
                .build();
    }

    /**
     * Format roles for display in emails and UI.
     * 
     * @param roles set of roles
     * @return formatted role string
     */
    private String formatRolesForDisplay(Set<Role> roles) {
        if (roles.contains(Role.DOMAIN_ADMIN)) {
            return "Domain Administrator";
        } else if (roles.contains(Role.DOMAIN_SECURITY_CONTROL)) {
            return "Security Control Officer";
        } else if (roles.contains(Role.DOMAIN_USER)) {
            return "Domain User";
        } else {
            return "User";
        }
    }

    /**
     * Validate roles for a membership.
     * 
     * <p>Must include at least DOMAIN_USER. Cannot include SUPER_ADMIN.</p>
     * 
     * @param roles roles to validate
     * @throws ValidationException if validation fails
     */
    private void validateRoles(Set<Role> roles) {
        if (roles == null || roles.isEmpty()) {
            throw new ValidationException("At least one role is required");
        }

        if (!roles.contains(Role.DOMAIN_USER)) {
            throw new ValidationException("DOMAIN_USER role is required for all memberships");
        }

        if (roles.contains(Role.SUPER_ADMIN)) {
            throw new ValidationException("SUPER_ADMIN cannot be assigned as a domain role");
        }
    }

    /**
     * Check if the current user can manage the target membership.
     * 
     * <p>SUPER_ADMIN and DOMAIN_CHIEF_ADMIN can manage any member.</p>
     * <p>DOMAIN_ADMIN can only manage members who have only DOMAIN_USER role.</p>
     * 
     * @param membership the target membership to manage
     * @throws ValidationException if current user lacks permission
     */
    private void validateDomainAdminCanManageMember(DomainMembership membership) {
        // Check if current user is SUPER_ADMIN or DOMAIN_CHIEF_ADMIN
        boolean isSuperOrChief = SecurityContextHolder.getContext().getAuthentication()
                .getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_SUPER_ADMIN") 
                        || auth.getAuthority().equals("ROLE_DOMAIN_CHIEF_ADMIN"));
        
        // If super admin or chief admin, they can manage anyone
        if (isSuperOrChief) {
            return;
        }
        
        // At this point, the user must be DOMAIN_ADMIN (validated by @RequiresDomainAdmin)
        // Check if target member has any role other than DOMAIN_USER
        Set<Role> targetRoles = membership.getRoles().stream()
                .map(DomainRole::getRole)
                .collect(Collectors.toSet());
        
        // DOMAIN_ADMIN can only manage members with DOMAIN_USER role only
        boolean hasPrivilegedRole = targetRoles.stream()
                .anyMatch(role -> role != Role.DOMAIN_USER);
        
        if (hasPrivilegedRole) {
            String roleName = targetRoles.contains(Role.DOMAIN_CHIEF_ADMIN) ? "Chief Administrator" :
                             targetRoles.contains(Role.DOMAIN_ADMIN) ? "Administrator" :
                             targetRoles.contains(Role.DOMAIN_SECURITY_CONTROL) ? "Security Control Officer" :
                             "privileged member";
            throw new ValidationException("Domain Administrators can only manage regular Domain Users. " +
                    "This member is a " + roleName + " and requires a Chief Administrator to manage.");
        }
    }
}
