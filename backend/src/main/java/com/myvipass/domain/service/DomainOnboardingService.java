package com.myvipass.domain.service;

import com.myvipass.account.entity.Account;
import com.myvipass.account.repository.AccountRepository;
import com.myvipass.auth.entity.AccountSetupToken;
import com.myvipass.auth.repository.AccountSetupTokenRepository;
import com.myvipass.common.enums.DomainStatus;
import com.myvipass.common.enums.DomainType;
import com.myvipass.common.enums.MembershipStatus;
import com.myvipass.common.enums.Role;
import com.myvipass.common.service.FileStorageService;
import com.myvipass.domain.dto.DomainOnboardingRequest;
import com.myvipass.domain.dto.DomainOnboardingResponse;
import com.myvipass.domain.entity.Domain;
import com.myvipass.domain.repository.DomainRepository;
import com.myvipass.membership.entity.DomainMembership;
import com.myvipass.membership.entity.DomainRole;
import com.myvipass.membership.repository.DomainMembershipRepository;
import com.myvipass.membership.repository.DomainRoleRepository;
import com.myvipass.messaging.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

/**
 * Service for handling domain onboarding operations.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class DomainOnboardingService {

    private final DomainRepository domainRepository;
    private final AccountRepository accountRepository;
    private final AccountSetupTokenRepository setupTokenRepository;
    private final DomainMembershipRepository membershipRepository;
    private final DomainRoleRepository domainRoleRepository;
    private final FileStorageService fileStorageService;
    private final EmailService emailService;

    @Value("${vipass.domain.onboarding.token-validity-hours:72}")
    private int tokenValidityHours;

    @Value("${vipass.domain.onboarding.setup-url}")
    private String setupBaseUrl;

    /**
     * Onboard a new domain and send setup email to chief admin.
     */
    @Transactional
    public DomainOnboardingResponse onboardDomain(DomainOnboardingRequest request, MultipartFile logoFile) {
        log.info("Starting onboarding for domain: {}", request.getDomainName());

        // Check if domain already exists
        if (domainRepository.findByName(request.getDomainName()).isPresent()) {
            throw new IllegalArgumentException("Domain already exists: " + request.getDomainName());
        }

        // Parse domain type for validation
        DomainType domainType = DomainType.valueOf(request.getType());

        // GLOBAL domain restriction: Check if admin email belongs to a GLOBAL domain
        // Accounts in GLOBAL domains cannot belong to any other domain
        if (membershipRepository.existsByAccountEmailAndDomainType(request.getAdminEmail(), DomainType.GLOBAL)) {
            throw new IllegalArgumentException(
                "This email belongs to an account with global system access and cannot be assigned to another domain. " +
                "Please use a different email address."
            );
        }

        // GLOBAL domain restriction: If creating a GLOBAL domain, the admin email must not exist in any other domain
        // Super admins can only have one instance of existence on the system
        if (domainType == DomainType.GLOBAL && membershipRepository.existsAnyMembershipByAccountEmail(request.getAdminEmail())) {
            throw new IllegalArgumentException(
                "A super admin can only exist under one domain. Please use another email or delete the provided email from existing domain."
            );
        }

        // Check if account with this email already exists
        Optional<Account> existingAccount = accountRepository.findByEmail(request.getAdminEmail());
        boolean isExistingAccount = existingAccount.isPresent();

        // Only check for pending setup tokens if this is a NEW account (not existing)
        if (!isExistingAccount && setupTokenRepository.existsByEmail(request.getAdminEmail())) {
            throw new IllegalArgumentException("Setup email already pending for: " + request.getAdminEmail());
        }

        // Create domain
        Domain domain = Domain.builder()
                .name(request.getDomainName())
                .address(request.getAddress())
                .info(request.getInfo())
                .type(domainType)
                .phone(request.getContactPhone())
                .city(request.getCity())
                .state(request.getState())
                .country(request.getCountry())
                .domainStatus(DomainStatus.ACTIVE) // Will be set to ACTIVE after chief admin completes setup
                .build();

        Domain savedDomain = domainRepository.save(domain);
        log.info("Domain created with ID: {}", savedDomain.getId());

        // Store logo if provided
        if (logoFile != null && !logoFile.isEmpty()) {
            try {
                String logoPath = fileStorageService.storeLogo(logoFile, savedDomain.getId());
                savedDomain.setLogoUrl(logoPath);
                domainRepository.save(savedDomain);
                log.info("Logo stored for domain: {}", savedDomain.getId());
            } catch (Exception e) {
                log.error("Failed to store logo for domain: {}", savedDomain.getId(), e);
                // Continue even if logo storage fails
            }
        }

        // Handle based on whether account already exists
        if (isExistingAccount) {
            // Account exists - add them as chief admin to the new domain
            Account account = existingAccount.get();
            log.info("Existing account found for email: {}. Adding to new domain.", request.getAdminEmail());

            // Create domain membership with DOMAIN_CHIEF_ADMIN role
            DomainMembership membership = DomainMembership.builder()
                    .account(account)
                    .domain(savedDomain)
                    .membershipStatus(MembershipStatus.ACTIVE)
                    .build();

            DomainMembership savedMembership = membershipRepository.save(membership);
            log.info("Domain membership created for existing account in domain: {}", savedDomain.getName());

            // Assign DOMAIN_CHIEF_ADMIN role to the membership
            DomainRole domainRole = DomainRole.builder()
                    .membership(savedMembership)
                    .role(Role.DOMAIN_CHIEF_ADMIN)
                    .build();

            domainRoleRepository.save(domainRole);
            log.info("DOMAIN_CHIEF_ADMIN role assigned to existing account");

            // Activate domain immediately since account already exists
            savedDomain.setDomainStatus(DomainStatus.ACTIVE);
            domainRepository.save(savedDomain);
            log.info("Domain activated: {}", savedDomain.getName());

            // Send email notification about new domain assignment
            try {
                emailService.sendExistingAdminDomainNotification(
                        request.getAdminEmail(),
                        account.getFullName(),
                        savedDomain.getName(),
                        savedDomain.getType() != null ? savedDomain.getType().name() : "ORGANIZATION"
                );
                log.info("Domain assignment notification email sent to: {}", request.getAdminEmail());
            } catch (Exception e) {
                log.error("Failed to send notification email to: {}", request.getAdminEmail(), e);
                // Don't throw exception - domain is already created successfully
            }

            return DomainOnboardingResponse.builder()
                    .domainId(savedDomain.getId())
                    .domainName(savedDomain.getName())
                    .adminEmail(request.getAdminEmail())
                    .message("Domain onboarded successfully. Existing account assigned as chief admin.")
                    .build();

        } else {
            // New account - generate setup token and send setup email
            log.info("New account setup required for email: {}", request.getAdminEmail());

            // Generate setup token
            String token = UUID.randomUUID().toString();
            LocalDateTime expiryDate = LocalDateTime.now().plusHours(tokenValidityHours);

            AccountSetupToken setupToken = AccountSetupToken.builder()
                    .token(token)
                    .email(request.getAdminEmail())
                    .domainId(savedDomain.getId())
                    .role("DOMAIN_CHIEF_ADMIN")
                    .expiryDate(expiryDate)
                    .used(false)
                    .build();

            setupTokenRepository.save(setupToken);
            log.info("Setup token created with role DOMAIN_CHIEF_ADMIN for email: {}", request.getAdminEmail());

            // Send setup email to chief admin
            try {
                String setupUrl = setupBaseUrl + "?token=" + token;
                emailService.sendChiefAdminSetupEmail(
                        request.getAdminEmail(),
                        savedDomain.getName(),
                        savedDomain.getType() != null ? savedDomain.getType().name() : "ORGANIZATION",
                        setupUrl,
                        String.valueOf(tokenValidityHours)
                );
                log.info("Setup email sent to: {}", request.getAdminEmail());
            } catch (Exception e) {
                log.error("Failed to send setup email to: {}", request.getAdminEmail(), e);
                throw new RuntimeException("Failed to send setup email. Please contact support.", e);
            }

            return DomainOnboardingResponse.builder()
                    .domainId(savedDomain.getId())
                    .domainName(savedDomain.getName())
                    .adminEmail(request.getAdminEmail())
                    .message("Domain onboarded successfully. Setup email sent to chief admin.")
                    .build();
        }
    }
}
