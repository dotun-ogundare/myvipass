package com.myvipass.domain.service;

import com.myvipass.account.entity.Account;
import com.myvipass.account.repository.AccountRepository;
import com.myvipass.auth.entity.AccountSetupToken;
import com.myvipass.auth.repository.AccountSetupTokenRepository;
import com.myvipass.common.enums.DomainStatus;
import com.myvipass.common.enums.DomainType;
import com.myvipass.common.enums.MembershipStatus;
import com.myvipass.common.enums.Role;
import com.myvipass.common.exception.ResourceNotFoundException;
import com.myvipass.common.exception.ValidationException;
import com.myvipass.domain.dto.CreateDomainRequest;
import com.myvipass.domain.dto.DomainResponse;
import com.myvipass.domain.dto.UpdateDomainRequest;
import com.myvipass.domain.entity.Domain;
import com.myvipass.domain.mapper.DomainMapper;
import com.myvipass.domain.repository.DomainRepository;
import com.myvipass.membership.entity.DomainMembership;
import com.myvipass.membership.entity.DomainRole;
import com.myvipass.membership.repository.DomainMembershipRepository;
import com.myvipass.membership.repository.DomainRoleRepository;
import com.myvipass.messaging.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Domain management service.
 * 
 * <p>Handles domain CRUD operations and lifecycle management.</p>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DomainService {

    private final DomainRepository domainRepository;
    private final DomainMembershipRepository membershipRepository;
    private final DomainRoleRepository roleRepository;
    private final AccountRepository accountRepository;
    private final AccountSetupTokenRepository setupTokenRepository;
    private final EmailService emailService;
    private final DomainMapper domainMapper;
    private final com.myvipass.common.service.FileStorageService fileStorageService;

    @Value("${app.setup.base-url:http://localhost:5173/setup-password}")
    private String setupBaseUrl;

    @Value("${app.setup.token-validity-hours:48}")
    private int tokenValidityHours;

    /**
     * Create a new domain.
     * 
     * <p>Only SUPER_ADMIN can create domains.</p>
     * 
     * @param request domain details
     * @return created domain
     * @throws ValidationException if domain validation fails
     */
    @Transactional
    public DomainResponse createDomain(CreateDomainRequest request) {
        log.info("Creating domain: {} of type {}", request.getName(), request.getType());

        // Validate domain-specific fields
        validateDomainRequest(request);

        // Convert DTO to entity
        Domain domain = domainMapper.toEntity(request);

        // Save domain
        Domain savedDomain = domainRepository.save(domain);
        
        log.info("Domain created successfully: {} with ID {}", savedDomain.getName(), savedDomain.getId());
        
        DomainResponse response = domainMapper.toResponse(savedDomain);
        response.setActiveMemberCount(0L);
        
        return response;
    }

    /**
     * Get domain by ID.
     * For SUPER_ADMIN, can view any domain.
     * For DOMAIN_CHIEF_ADMIN, can only view their own domain.
     * 
     * @param domainId domain ID
     * @return domain details
     * @throws ResourceNotFoundException if domain not found
     * @throws UnauthorizedException if user tries to access another domain
     */
    @Transactional(readOnly = true)
    public DomainResponse getDomainById(Long domainId) {
        // Check if current user is SUPER_ADMIN
        boolean isSuperAdmin = SecurityContextHolder.getContext().getAuthentication()
                .getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_SUPER_ADMIN"));
        
        // If not super admin, verify they're accessing their own domain
        if (!isSuperAdmin) {
            try {
                Long userDomainId = com.myvipass.common.security.DomainContextHolder.getActiveDomainId();
                if (!userDomainId.equals(domainId)) {
                    log.warn("DOMAIN_CHIEF_ADMIN attempted to access another domain. UserDomain: {}, RequestedDomain: {}", 
                            userDomainId, domainId);
                    throw com.myvipass.common.exception.UnauthorizedException.domainAccessDenied();
                }
            } catch (com.myvipass.common.exception.DomainContextException e) {
                log.error("Failed to get domain context for non-super-admin user", e);
                throw com.myvipass.common.exception.UnauthorizedException.domainAccessDenied();
            }
        }
        
        Domain domain = domainRepository.findById(domainId)
                .orElseThrow(() -> new ResourceNotFoundException("Domain not found: " + domainId));
        
        DomainResponse response = domainMapper.toResponse(domain);
        response.setActiveMemberCount(membershipRepository.countActiveMembersByDomainId(domainId));
        enrichWithChiefAdminInfo(response, domainId);
        
        return response;
    }

    /**
     * Get all active domains with pagination.
     * Only called by SUPER_ADMIN (enforced at controller level).
     * 
     * @param pageable pagination parameters
     * @return page of domains
     */
    @Transactional(readOnly = true)
    public Page<DomainResponse> getAllActiveDomains(Pageable pageable) {
        // This method is only accessible by SUPER_ADMIN (enforced by @RequiresSuperAdmin at controller)
        Page<Domain> domainPage = domainRepository.findAll(pageable);
        
        return domainPage.map(domain -> {
            DomainResponse response = domainMapper.toResponse(domain);
            response.setActiveMemberCount(
                membershipRepository.countActiveMembersByDomainId(domain.getId())
            );
            enrichWithChiefAdminInfo(response, domain.getId());
            return response;
        });
    }

    /**
     * Get all domains (including inactive) for super admin.
     * 
     * @return list of all domains
     */
    @Transactional(readOnly = true)
    public List<DomainResponse> getAllDomains() {
        return domainRepository.findAll().stream()
                .map(domain -> {
                    DomainResponse response = domainMapper.toResponse(domain);
                    response.setActiveMemberCount(
                        membershipRepository.countActiveMembersByDomainId(domain.getId())
                    );
                    return response;
                })
                .collect(Collectors.toList());
    }

    /**
     * Get all domains with pagination (including inactive) for super admin.
     * 
     * @param pageable pagination parameters
     * @return page of all domains
     */
    @Transactional(readOnly = true)
    public Page<DomainResponse> getAllDomainsWithPagination(Pageable pageable) {
        return domainRepository.findAll(pageable)
                .map(domain -> {
                    DomainResponse response = domainMapper.toResponse(domain);
                    response.setActiveMemberCount(
                        membershipRepository.countActiveMembersByDomainId(domain.getId())
                    );
                    return response;
                });
    }

    /**
     * Get active domains by type.
     * Only called by SUPER_ADMIN (enforced at controller level).
     * 
     * @param type domain type
     * @param pageable pagination parameters
     * @return page of domains
     */
    @Transactional(readOnly = true)
    public Page<DomainResponse> getDomainsByType(DomainType type, Pageable pageable) {
        // This method is only accessible by SUPER_ADMIN (enforced by @RequiresSuperAdmin at controller)
        return domainRepository.findActiveByType(type, pageable)
                .map(domain -> {
                    DomainResponse response = domainMapper.toResponse(domain);
                    response.setActiveMemberCount(
                        membershipRepository.countActiveMembersByDomainId(domain.getId())
                    );
                    return response;
                });
    }

    /**
     * Search domains by name.
     * Only called by SUPER_ADMIN (enforced at controller level).
     * 
     * @param namePattern name search pattern
     * @param pageable pagination parameters
     * @return page of matching domains
     */
    @Transactional(readOnly = true)
    public Page<DomainResponse> searchDomainsByName(String namePattern, Pageable pageable) {
        // This method is only accessible by SUPER_ADMIN (enforced by @RequiresSuperAdmin at controller)
        return domainRepository.searchByName(namePattern, pageable)
                .map(domain -> {
                    DomainResponse response = domainMapper.toResponse(domain);
                    response.setActiveMemberCount(
                        membershipRepository.countActiveMembersByDomainId(domain.getId())
                    );
                    return response;
                });
    }

    /**
     * Get events within date range.
     * 
     * @param startDate range start date
     * @param endDate range end date
     * @return list of event domains
     */
    @Transactional(readOnly = true)
    public List<DomainResponse> getEventsInDateRange(LocalDate startDate, LocalDate endDate) {
        return domainRepository.findEventsByDateRange(startDate, endDate).stream()
                .map(domain -> {
                    DomainResponse response = domainMapper.toResponse(domain);
                    response.setActiveMemberCount(
                        membershipRepository.countActiveMembersByDomainId(domain.getId())
                    );
                    return response;
                })
                .collect(Collectors.toList());
    }

    /**
     * Update domain details.
     * 
     * <p>SUPER_ADMIN can update any domain. DOMAIN_CHIEF_ADMIN can only update their own domain.</p>
     * 
     * @param domainId domain ID
     * @param request update details
     * @return updated domain
     * @throws ResourceNotFoundException if domain not found
     * @throws UnauthorizedException if user tries to update another domain
     */
    @Transactional
    public DomainResponse updateDomain(Long domainId, UpdateDomainRequest request) {
        log.info("Updating domain: {}", domainId);

        // Check if current user is SUPER_ADMIN
        boolean isSuperAdmin = SecurityContextHolder.getContext().getAuthentication()
                .getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_SUPER_ADMIN"));
        
        // If not super admin, verify they're updating their own domain
        if (!isSuperAdmin) {
            try {
                Long userDomainId = com.myvipass.common.security.DomainContextHolder.getActiveDomainId();
                if (!userDomainId.equals(domainId)) {
                    log.warn("DOMAIN_CHIEF_ADMIN attempted to update another domain. UserDomain: {}, RequestedDomain: {}", 
                            userDomainId, domainId);
                    throw com.myvipass.common.exception.UnauthorizedException.domainAccessDenied();
                }
            } catch (com.myvipass.common.exception.DomainContextException e) {
                log.error("Failed to get domain context for non-super-admin user", e);
                throw com.myvipass.common.exception.UnauthorizedException.domainAccessDenied();
            }
        }

        Domain domain = domainRepository.findById(domainId)
                .orElseThrow(() -> new ResourceNotFoundException("Domain not found: " + domainId));

        // Validate event dates if provided
        if (domain.getType() == DomainType.EVENT) {
            validateEventDates(
                request.getEventStartDate() != null ? request.getEventStartDate() : domain.getStartDate(),
                request.getEventEndDate() != null ? request.getEventEndDate() : domain.getEndDate()
            );
        }

        // Handle chief admin email change if provided
        if (request.getChiefAdminEmail() != null && !request.getChiefAdminEmail().trim().isEmpty()) {
            handleChiefAdminChange(domain, request.getChiefAdminEmail().trim());
        }

        // Update entity
        domainMapper.updateEntity(request, domain);

        // Save changes
        Domain updatedDomain = domainRepository.save(domain);
        
        log.info("Domain updated successfully: {}", domainId);
        
        DomainResponse response = domainMapper.toResponse(updatedDomain);
        response.setActiveMemberCount(membershipRepository.countActiveMembersByDomainId(domainId));
        enrichWithChiefAdminInfo(response, domainId);
        
        return response;
    }

    /**
     * Update domain with logo upload.
     */
    public DomainResponse updateDomainWithLogo(Long domainId, UpdateDomainRequest request, org.springframework.web.multipart.MultipartFile logoFile) {
        log.info("Updating domain with logo: {}", domainId);

        Domain domain = domainRepository.findById(domainId)
                .orElseThrow(() -> new ResourceNotFoundException("Domain not found: " + domainId));

        // Validate event dates if provided
        if (domain.getType() == DomainType.EVENT) {
            validateEventDates(
                request.getEventStartDate() != null ? request.getEventStartDate() : domain.getStartDate(),
                request.getEventEndDate() != null ? request.getEventEndDate() : domain.getEndDate()
            );
        }

        // Handle chief admin email change if provided
        if (request.getChiefAdminEmail() != null && !request.getChiefAdminEmail().trim().isEmpty()) {
            handleChiefAdminChange(domain, request.getChiefAdminEmail().trim());
        }

        // Update entity
        domainMapper.updateEntity(request, domain);

        // Handle logo upload if provided
        if (logoFile != null && !logoFile.isEmpty()) {
            try {
                String logoPath = fileStorageService.storeLogo(logoFile, domain.getId());
                domain.setLogoUrl(logoPath);
                log.info("Logo uploaded successfully for domain {}: {}", domainId, logoPath);
            } catch (Exception e) {
                log.error("Failed to upload logo for domain {}", domainId, e);
                throw new RuntimeException("Failed to upload logo: " + e.getMessage());
            }
        }

        // Save changes
        Domain updatedDomain = domainRepository.save(domain);
        
        log.info("Domain updated successfully with logo: {}", domainId);
        
        DomainResponse response = domainMapper.toResponse(updatedDomain);
        response.setActiveMemberCount(membershipRepository.countActiveMembersByDomainId(domainId));
        enrichWithChiefAdminInfo(response, domainId);
        
        return response;
    }

    /**
     * Suspend a domain (SUPER_ADMIN only).
     * Cannot suspend the Global System Access domain.
     * 
     * @param domainId domain ID
     */
    @Transactional
    public void suspendDomain(Long domainId) {
        log.info("Suspending domain: {}", domainId);

        Domain domain = domainRepository.findById(domainId)
                .orElseThrow(() -> new ResourceNotFoundException("Domain not found: " + domainId));

        // Prevent suspending Global System Access domain
        if ("Global System Access".equals(domain.getName())) {
            throw new ValidationException("Cannot suspend the Global System Access domain");
        }

        domain.suspend();
        domainRepository.save(domain);

        log.info("Domain suspended successfully: {}", domainId);
    }

    /**
     * Activate a domain (SUPER_ADMIN only).
     * 
     * @param domainId domain ID
     */
    @Transactional
    public void activateDomain(Long domainId) {
        log.info("Activating domain: {}", domainId);

        Domain domain = domainRepository.findById(domainId)
                .orElseThrow(() -> new ResourceNotFoundException("Domain not found: " + domainId));

        domain.activate();
        domainRepository.save(domain);

        log.info("Domain activated successfully: {}", domainId);
    }

    /**
     * Archive a domain (SUPER_ADMIN only).
     * 
     * @param domainId domain ID
     */
    @Transactional
    public void archiveDomain(Long domainId) {
        log.info("Archiving domain: {}", domainId);

        Domain domain = domainRepository.findById(domainId)
                .orElseThrow(() -> new ResourceNotFoundException("Domain not found: " + domainId));

        domain.archive();
        domainRepository.save(domain);

        log.info("Domain archived successfully: {}", domainId);
    }

    /**
     * Get domain count by type.
     * 
     * @param type domain type
     * @return count of domains
     */
    @Transactional(readOnly = true)
    public long countDomainsByType(DomainType type) {
        return domainRepository.countByType(type);
    }

    /**
     * Validate domain-specific fields based on type.
     * 
     * @param request domain creation request
     * @throws ValidationException if validation fails
     */
    private void validateDomainRequest(CreateDomainRequest request) {
        if (request.getType() == DomainType.EVENT) {
            if (request.getEventStartDate() == null || request.getEventEndDate() == null) {
                throw new ValidationException("Event domains must have start and end dates");
            }
            
            validateEventDates(request.getEventStartDate(), request.getEventEndDate());
        }
    }

    /**
     * Validate event dates.
     * 
     * @param startDate event start date
     * @param endDate event end date
     * @throws ValidationException if dates are invalid
     */
    private void validateEventDates(LocalDate startDate, LocalDate endDate) {
        if (startDate == null || endDate == null) {
            throw new ValidationException("Event start and end dates are required");
        }
        
        if (endDate.isBefore(startDate)) {
            throw new ValidationException("Event end date cannot be before start date");
        }
    }

    /**
     * Handles changing the chief admin for a domain.
     * If the email exists, reassigns the domain to that account.
     * If the email doesn't exist, creates a new account and sends setup email.
     * 
     * @param domain the domain being updated
     * @param newChiefAdminEmail the new chief admin email
     */
    private void handleChiefAdminChange(Domain domain, String newChiefAdminEmail) {
        log.info("Handling chief admin change for domain {} to email {}", domain.getId(), newChiefAdminEmail);

        // Get current chief admin
        Optional<DomainMembership> currentChiefAdminOpt = membershipRepository.findChiefAdminByDomainId(domain.getId());
        
        // Check if email is same as current chief admin
        if (currentChiefAdminOpt.isPresent()) {
            String currentEmail = currentChiefAdminOpt.get().getAccount().getEmail();
            if (currentEmail.equalsIgnoreCase(newChiefAdminEmail)) {
                log.info("New email is same as current chief admin, no change needed");
                return; // No change needed
            }
        }

        // Check if account exists for the new email
        Optional<Account> newAdminAccountOpt = accountRepository.findByEmail(newChiefAdminEmail);
        boolean isNewAccount = newAdminAccountOpt.isEmpty();

        // Remove DOMAIN_CHIEF_ADMIN role from old chief admin if exists
        if (currentChiefAdminOpt.isPresent()) {
            DomainMembership oldChiefMembership = currentChiefAdminOpt.get();
            oldChiefMembership.getRoles().removeIf(role -> role.getRole() == Role.DOMAIN_CHIEF_ADMIN);
            
            // If no more roles, suspend membership
            if (oldChiefMembership.getRoles().isEmpty()) {
                oldChiefMembership.setMembershipStatus(MembershipStatus.SUSPENDED);
            }
            
            membershipRepository.save(oldChiefMembership);
            log.info("Removed DOMAIN_CHIEF_ADMIN role from previous admin");
        }

        // Handle based on whether account exists
        if (isNewAccount) {
            // For new accounts, just create setup token and send email
            // The account will be created during the setup process
            
            // First, mark any existing unused tokens for this domain as used/expired
            // This prevents showing "Setup Pending" after the new token is used
            setupTokenRepository.findByDomainIdAndUsed(domain.getId(), false)
                    .ifPresent(oldToken -> {
                        oldToken.setUsed(true);
                        setupTokenRepository.save(oldToken);
                        log.info("Marked old setup token as used for domain: {}", domain.getId());
                    });
            
            String token = UUID.randomUUID().toString();
            LocalDateTime expiryDate = LocalDateTime.now().plusHours(tokenValidityHours);

            log.info("Creating setup token with role=DOMAIN_CHIEF_ADMIN for: {}", newChiefAdminEmail);
            AccountSetupToken setupToken = AccountSetupToken.builder()
                    .token(token)
                    .email(newChiefAdminEmail)
                    .domainId(domain.getId())
                    .role("DOMAIN_CHIEF_ADMIN")
                    .expiryDate(expiryDate)
                    .used(false)
                    .build();

            AccountSetupToken savedToken = setupTokenRepository.save(setupToken);
            log.info("Setup token saved with ID: {}, role: {}", savedToken.getId(), savedToken.getRole());

            // Send setup email
            try {
                String setupUrl = setupBaseUrl + "?token=" + token;
                emailService.sendChiefAdminSetupEmail(
                        newChiefAdminEmail,
                        domain.getName(),
                        domain.getType() != null ? domain.getType().name() : "ORGANIZATION",
                        setupUrl,
                        String.valueOf(tokenValidityHours)
                );
                log.info("Setup email sent to new chief admin: {}", newChiefAdminEmail);
            } catch (Exception e) {
                log.error("Failed to send setup email to: {}", newChiefAdminEmail, e);
            }
        } else {
            // For existing accounts, update membership and role
            Account newAdminAccount = newAdminAccountOpt.get();
            
            // Create or update membership for existing account
            Optional<DomainMembership> newMembershipOpt = membershipRepository
                    .findByAccountIdAndDomainId(newAdminAccount.getId(), domain.getId());
            
            DomainMembership newMembership;
            if (newMembershipOpt.isPresent()) {
                newMembership = newMembershipOpt.get();
                newMembership.setMembershipStatus(MembershipStatus.ACTIVE);
            } else {
                newMembership = DomainMembership.builder()
                        .account(newAdminAccount)
                        .domain(domain)
                        .membershipStatus(MembershipStatus.ACTIVE)
                        .build();
                newMembership = membershipRepository.save(newMembership);
            }

            // Add DOMAIN_CHIEF_ADMIN role if not already present
            boolean hasChiefAdminRole = newMembership.getRoles().stream()
                    .anyMatch(role -> role.getRole() == Role.DOMAIN_CHIEF_ADMIN);
            
            if (!hasChiefAdminRole) {
                DomainRole chiefAdminRole = DomainRole.builder()
                        .membership(newMembership)
                        .role(Role.DOMAIN_CHIEF_ADMIN)
                        .build();
                roleRepository.save(chiefAdminRole);
                log.info("Added DOMAIN_CHIEF_ADMIN role to existing account");
            }

            // Send notification to existing account
            try {
                String fullName = newAdminAccount.getFullName() != null ? 
                        newAdminAccount.getFullName() : newChiefAdminEmail;
                emailService.sendExistingAdminDomainNotification(
                        newChiefAdminEmail,
                        fullName,
                        domain.getName(),
                        domain.getType() != null ? domain.getType().name() : "ORGANIZATION"
                );
                log.info("Role assignment notification sent to existing chief admin: {}", newChiefAdminEmail);
            } catch (Exception e) {
                log.error("Failed to send notification email to: {}", newChiefAdminEmail, e);
            }
        }

        log.info("Chief admin changed successfully for domain {}", domain.getId());
    }

    /**
     * Enriches a DomainResponse with chief admin information.
     * 
     * @param response the domain response to enrich
     * @param domainId the domain ID
     */
    private void enrichWithChiefAdminInfo(DomainResponse response, Long domainId) {
        log.debug("Enriching domain {} with chief admin info", domainId);
        
        // First try to find existing chief admin account
        Optional<DomainMembership> chiefAdminMembership = membershipRepository.findChiefAdminByDomainId(domainId);
        
        if (chiefAdminMembership.isPresent()) {
            // Chief admin account exists and is set up
            var account = chiefAdminMembership.get().getAccount();
            response.setChiefAdminName(account.getFullName());
            response.setChiefAdminEmail(account.getEmail());
            response.setChiefAdminPhone(account.getPhone());
            log.debug("Found chief admin account: {}", account.getEmail());
        } else {
            log.debug("No chief admin membership found, checking for pending setup token");
            // Check if there's a pending setup token for an account that doesn't exist yet
            setupTokenRepository.findByDomainIdAndUsed(domainId, false).ifPresent(setupToken -> {
                // Only show as pending if the account for this email doesn't exist yet
                if (accountRepository.findByEmail(setupToken.getEmail()).isEmpty()) {
                    response.setChiefAdminEmail(setupToken.getEmail());
                    response.setChiefAdminName("Setup Pending");
                    response.setChiefAdminPhone("N/A");
                    log.debug("Found pending setup token for: {}", setupToken.getEmail());
                } else {
                    log.debug("Account exists for {}, but no chief admin membership found", setupToken.getEmail());
                }
            });
        }
    }
}
