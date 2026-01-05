package com.myvipass.auth.service;

import com.myvipass.account.entity.Account;
import com.myvipass.account.repository.AccountRepository;
import com.myvipass.auth.dto.CompleteAccountSetupRequest;
import com.myvipass.auth.entity.AccountSetupToken;
import com.myvipass.auth.repository.AccountSetupTokenRepository;
import com.myvipass.domain.entity.Domain;
import com.myvipass.domain.repository.DomainRepository;
import com.myvipass.membership.entity.DomainMembership;
import com.myvipass.membership.entity.DomainRole;
import com.myvipass.membership.repository.DomainMembershipRepository;
import com.myvipass.membership.repository.DomainRoleRepository;
import com.myvipass.common.enums.DomainStatus;
import com.myvipass.common.enums.MembershipStatus;
import com.myvipass.common.enums.Role;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
    private final PasswordEncoder passwordEncoder;

    /**
     * Complete account setup for a chief admin using the setup token.
     */
    @Transactional
    public void completeAccountSetup(CompleteAccountSetupRequest request) {
        log.info("Processing account setup completion");

        // Validate and retrieve setup token
        AccountSetupToken setupToken = setupTokenRepository.findByToken(request.getSetupToken())
                .orElseThrow(() -> new IllegalArgumentException("Invalid setup token"));

        if (setupToken.isUsed()) {
            throw new IllegalArgumentException("Setup token has already been used");
        }

        if (setupToken.isExpired()) {
            throw new IllegalArgumentException("Setup token has expired");
        }

        // Retrieve the domain
        Domain domain = domainRepository.findById(setupToken.getDomainId())
                .orElseThrow(() -> new IllegalStateException("Domain not found for setup token"));

        // Get or create account
        Account account = accountRepository.findByEmail(setupToken.getEmail())
                .orElseGet(() -> {
                    // This is for legacy domain chief admin onboarding where account doesn't exist yet
                    Account newAccount = Account.builder()
                            .email(setupToken.getEmail())
                            .fullName(request.getFullName())
                            .phone(request.getPhone())
                            .isLocked(false)
                            .build();
                    return accountRepository.save(newAccount);
                });

        // Update account with password (and optionally update fullName/phone if provided)
        account.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            account.setFullName(request.getFullName());
        }
        if (request.getPhone() != null && !request.getPhone().isBlank()) {
            account.setPhone(request.getPhone());
        }
        
        Account savedAccount = accountRepository.save(account);
        log.info("Account password set for email: {}", setupToken.getEmail());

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
