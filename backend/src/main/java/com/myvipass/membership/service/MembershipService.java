package com.myvipass.membership.service;

import com.myvipass.account.repository.AccountRepository;
import com.myvipass.common.enums.MembershipStatus;
import com.myvipass.common.enums.Role;
import com.myvipass.common.exception.ResourceAlreadyExistsException;
import com.myvipass.common.exception.ResourceNotFoundException;
import com.myvipass.common.exception.ValidationException;
import com.myvipass.account.entity.Account;
import com.myvipass.domain.entity.Domain;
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
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;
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
    private final MembershipMapper membershipMapper;
    private final DomainUserProfileMapper profileMapper;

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

        // Check if membership already exists
        if (membershipRepository.findByAccountIdAndDomainId(request.getAccountId(), request.getDomainId()).isPresent()) {
            throw new ResourceAlreadyExistsException(
                "Account " + request.getAccountId() + " is already a member of domain " + request.getDomainId()
            );
        }

        // Validate roles
        validateRoles(request.getRoles());

        // Create membership
        DomainMembership membership = DomainMembership.builder()
                .account(account)
                .domain(domain)
                .membershipStatus(MembershipStatus.ACTIVE)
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

        // Delete existing roles
        roleRepository.deleteAll(membership.getRoles());

        // Create new roles
        Set<DomainRole> newRoles = request.getRoles().stream()
                .map(role -> DomainRole.builder()
                        .membership(membership)
                        .role(role)
                        .build())
                .collect(Collectors.toSet());

        roleRepository.saveAll(newRoles);
        membership.setRoles(newRoles);

        log.info("Member roles updated successfully: membershipId={}, roles={}", 
                request.getMembershipId(), request.getRoles());

        // Reload with full details
        DomainMembership updatedMembership = membershipRepository
                .findByIdWithDetails(membership.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + membership.getId()));

        return membershipMapper.toResponse(updatedMembership);
    }

    /**
     * Suspend a membership.
     * 
     * <p>SUPER_ADMIN or DOMAIN_CHIEF_ADMIN can suspend memberships.</p>
     * 
     * @param membershipId membership ID
     */
    @Transactional
    public void suspendMembership(Long membershipId) {
        log.info("Suspending membership: {}", membershipId);

        DomainMembership membership = membershipRepository.findById(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + membershipId));

        membership.suspend();
        membershipRepository.save(membership);

        log.info("Membership suspended successfully: {}", membershipId);
    }

    /**
     * Activate a membership.
     * 
     * <p>SUPER_ADMIN or DOMAIN_CHIEF_ADMIN can activate memberships.</p>
     * 
     * @param membershipId membership ID
     */
    @Transactional
    public void activateMembership(Long membershipId) {
        log.info("Activating membership: {}", membershipId);

        DomainMembership membership = membershipRepository.findById(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + membershipId));

        membership.activate();
        membershipRepository.save(membership);

        log.info("Membership activated successfully: {}", membershipId);
    }

    /**
     * Revoke a membership.
     * 
     * <p>SUPER_ADMIN or DOMAIN_CHIEF_ADMIN can revoke memberships.</p>
     * 
     * @param membershipId membership ID
     */
    @Transactional
    public void revokeMembership(Long membershipId) {
        log.info("Revoking membership: {}", membershipId);

        DomainMembership membership = membershipRepository.findById(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + membershipId));

        membership.suspend();
        membershipRepository.save(membership);

        log.info("Membership revoked successfully: {}", membershipId);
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

        DomainMembership membership = membershipRepository.findById(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found: " + membershipId));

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
     * @param membershipId membership ID
     * @return profile details
     * @throws ResourceNotFoundException if profile not found
     */
    @Transactional(readOnly = true)
    public DomainUserProfileResponse getProfile(Long membershipId) {
        DomainUserProfile profile = profileRepository.findByMembershipId(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found for membership: " + membershipId));
        
        return profileMapper.toResponse(profile);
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
}
