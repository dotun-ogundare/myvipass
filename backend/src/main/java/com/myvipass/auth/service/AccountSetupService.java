package com.myvipass.auth.service;

import com.myvipass.account.entity.Account;
import com.myvipass.account.repository.AccountRepository;
import com.myvipass.auth.dto.CompleteAccountSetupRequest;
import com.myvipass.auth.dto.DomainSetupInfoResponse;
import com.myvipass.auth.dto.DomainUpdateData;
import com.myvipass.auth.entity.AccountSetupToken;
import com.myvipass.auth.repository.AccountSetupTokenRepository;
import com.myvipass.common.service.FileStorageService;
import com.myvipass.domain.entity.Domain;
import com.myvipass.domain.repository.DomainRepository;
import com.myvipass.membership.entity.DomainMembership;
import com.myvipass.membership.entity.DomainRole;
import com.myvipass.membership.repository.DomainMembershipRepository;
import com.myvipass.membership.repository.DomainRoleRepository;
import com.myvipass.referral.entity.Referral;
import com.myvipass.referral.repository.ReferralRepository;
import com.myvipass.common.enums.DomainStatus;
import com.myvipass.common.enums.MembershipStatus;
import com.myvipass.common.enums.Role;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

/**
 * Service for handling account setup operations.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AccountSetupService {

    private final AccountSetupTokenRepository setupTokenRepository;
    private final AccountRepository accountRepository;
    private final DomainRepository domainRepository;
    private final DomainMembershipRepository membershipRepository;
    private final DomainRoleRepository domainRoleRepository;
    private final ReferralRepository referralRepository;
    private final PasswordEncoder passwordEncoder;
    private final FileStorageService fileStorageService;

    /**
     * Get domain setup information for chief admin using setup token.
     * This allows the chief admin to review domain details before completing setup.
     */
    @Transactional(readOnly = true)
    public DomainSetupInfoResponse getSetupInfo(String token) {
        log.info("Retrieving setup info for token");

        // Validate and retrieve setup token
        AccountSetupToken setupToken = setupTokenRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Invalid setup token"));

        if (setupToken.isUsed()) {
            log.info("Setup token has already been used - account already set up");
            throw new IllegalStateException("ACCOUNT_ALREADY_SETUP");
        }

        if (setupToken.isExpired()) {
            throw new IllegalArgumentException("Setup token has expired");
        }

        // Retrieve the domain
        Domain domain = domainRepository.findById(setupToken.getDomainId())
                .orElseThrow(() -> new IllegalStateException("Domain not found for setup token"));

        // Build and return domain setup info
        log.info("Setup token role from DB: {}", setupToken.getRole());
        DomainSetupInfoResponse response = DomainSetupInfoResponse.builder()
                .domainId(domain.getId())
                .domainName(domain.getName())
                .domainType(domain.getType() != null ? domain.getType().name() : null)
                .address(domain.getAddress())
                .city(domain.getCity())
                .state(domain.getState())
                .country(domain.getCountry())
                .info(domain.getInfo())
                .contactPhone(domain.getPhone())
                .chiefAdminEmail(setupToken.getEmail())
                .logoUrl(domain.getLogoUrl())
                .role(setupToken.getRole())
                .build();
        log.info("Returning setup info with role: {}", response.getRole());
        return response;
    }

    /**
     * Complete account setup for a chief admin using the setup token.
     */
    @Transactional
    public void completeAccountSetup(CompleteAccountSetupRequest request, MultipartFile logo) {
        log.info("Processing account setup completion");

        // Validate and retrieve setup token
        AccountSetupToken setupToken = setupTokenRepository.findByToken(request.getSetupToken())
                .orElseThrow(() -> new IllegalArgumentException("Invalid setup token"));

        if (setupToken.isUsed()) {
            log.info("Setup token has already been used - account already set up");
            throw new IllegalStateException("ACCOUNT_ALREADY_SETUP");
        }

        if (setupToken.isExpired()) {
            throw new IllegalArgumentException("Setup token has expired");
        }

        // Retrieve the domain
        Domain domain = domainRepository.findById(setupToken.getDomainId())
                .orElseThrow(() -> new IllegalStateException("Domain not found for setup token"));

        // Update domain information if provided
        if (request.getDomainData() != null) {
            DomainUpdateData domainData = request.getDomainData();
            
            if (domainData.getDomainName() != null && !domainData.getDomainName().isBlank()) {
                domain.setName(domainData.getDomainName().trim());
            }
            if (domainData.getAddress() != null) {
                domain.setAddress(domainData.getAddress().trim());
            }
            if (domainData.getCity() != null) {
                domain.setCity(domainData.getCity().trim());
            }
            if (domainData.getState() != null) {
                domain.setState(domainData.getState().trim());
            }
            if (domainData.getCountry() != null) {
                domain.setCountry(domainData.getCountry().trim());
            }
            if (domainData.getInfo() != null) {
                domain.setInfo(domainData.getInfo().trim());
            }
            if (domainData.getContactPhone() != null) {
                domain.setPhone(domainData.getContactPhone().trim());
            }
            
            domainRepository.save(domain);
            log.info("Domain information updated during setup: {}", domain.getName());
        }

        // Handle logo upload
        if (logo != null && !logo.isEmpty()) {
            try {
                String logoUrl = fileStorageService.storeLogo(logo, domain.getId());
                domain.setLogoUrl(logoUrl);
                domainRepository.save(domain);
                log.info("Logo uploaded for domain: {}", domain.getName());
            } catch (Exception e) {
                log.error("Failed to upload logo for domain: {}", domain.getName(), e);
                throw new IllegalArgumentException("Failed to upload logo: " + e.getMessage());
            }
        }

        // Get or create account
        Account account = accountRepository.findByEmail(setupToken.getEmail())
                .orElseGet(() -> {
                    // This is for legacy domain chief admin onboarding where account doesn't exist yet
                    // emailVerified=true because they received the setup invitation email
                    Account newAccount = Account.builder()
                            .email(setupToken.getEmail())
                            .fullName(request.getFullName())
                            .phone(request.getPhone())
                            .passwordHash(passwordEncoder.encode(request.getPassword()))
                            .discoverySource(request.getDiscoverySource())
                            .passwordStrengthScore(request.getPasswordStrengthScore())
                            .emailVerified(true)
                            .isLocked(false)
                            .build();
                    return accountRepository.save(newAccount);
                });

        // Update account with password (and optionally update fullName/phone if provided)
        // Only update if account already existed
        if (account.getPasswordHash() == null || "PENDING_SETUP".equals(account.getPasswordHash())) {
            account.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        }
        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            account.setFullName(request.getFullName());
        }
        if (request.getPhone() != null && !request.getPhone().isBlank()) {
            account.setPhone(request.getPhone());
        }
        // Set discovery source if provided
        if (request.getDiscoverySource() != null && !request.getDiscoverySource().isBlank()) {
            account.setDiscoverySource(request.getDiscoverySource());
        }
        // Set password strength score if provided
        if (request.getPasswordStrengthScore() != null) {
            account.setPasswordStrengthScore(request.getPasswordStrengthScore());
        }
        
        // Mark email as verified - accounts set up via super admin onboarding
        // don't need additional email verification since they received the
        // setup invitation email and clicked the link to complete setup
        account.setEmailVerified(true);
        
        Account savedAccount = accountRepository.save(account);
        log.info("Account password set for email: {}", setupToken.getEmail());

        // Handle referral code if provided - create referral relationship
        if (request.getReferralCodeUsed() != null && !request.getReferralCodeUsed().isBlank()) {
            accountRepository.findByReferralCode(request.getReferralCodeUsed())
                    .ifPresentOrElse(
                            inviter -> {
                                // Check if the invitee already has a referral record
                                if (!referralRepository.existsByInviteeId(savedAccount.getId())) {
                                    Referral referral = Referral.builder()
                                            .inviter(inviter)
                                            .invitee(savedAccount)
                                            .build();
                                    referralRepository.save(referral);
                                    log.info("Referral created: inviter={}, invitee={}", 
                                            inviter.getEmail(), savedAccount.getEmail());
                                } else {
                                    log.info("Invitee {} already has a referral record, skipping", 
                                            savedAccount.getEmail());
                                }
                            },
                            () -> log.warn("Invalid referral code provided: {}", request.getReferralCodeUsed())
                    );
        }

        // Check if membership already exists (from addMemberWithSetup)
        boolean membershipExists = membershipRepository.findByAccountIdAndDomainId(
                savedAccount.getId(), domain.getId()).isPresent();

        if (!membershipExists) {
            // Create domain membership with DOMAIN_CHIEF_ADMIN role (legacy flow)
            DomainMembership membership = DomainMembership.builder()
                    .account(savedAccount)
                    .domain(domain)
                    .membershipStatus(MembershipStatus.ACTIVE)
                    .build();

            DomainMembership savedMembership = membershipRepository.save(membership);
            log.info("Domain membership created for domain: {}", domain.getName());

            // Assign DOMAIN_CHIEF_ADMIN role to the membership
            DomainRole domainRole = DomainRole.builder()
                    .membership(savedMembership)
                    .role(Role.DOMAIN_CHIEF_ADMIN)
                    .build();

            domainRoleRepository.save(domainRole);
            
            // Add role to membership's roles collection to maintain bidirectional relationship
            savedMembership.getRoles().add(domainRole);
            membershipRepository.save(savedMembership);
            
            log.info("DOMAIN_CHIEF_ADMIN role assigned to membership");

            // Activate domain now that chief admin is set up
            domain.setDomainStatus(DomainStatus.ACTIVE);
            domainRepository.save(domain);
            log.info("Domain activated: {}", domain.getName());
        } else {
            log.info("Membership already exists for account and domain");
        }

        // Mark token as used
        setupToken.setUsed(true);
        setupTokenRepository.save(setupToken);
        log.info("Setup token marked as used");
    }
}
