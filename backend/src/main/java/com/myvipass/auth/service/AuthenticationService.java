package com.myvipass.auth.service;

import com.myvipass.account.repository.AccountRepository;
import com.myvipass.auth.dto.*;
import com.myvipass.common.enums.Role;
import com.myvipass.common.exception.AuthenticationException;
import com.myvipass.common.exception.ResourceNotFoundException;
import com.myvipass.account.entity.Account;
import com.myvipass.membership.entity.DomainMembership;
import com.myvipass.membership.entity.DomainRole;
import com.myvipass.membership.repository.DomainMembershipRepository;
import com.myvipass.auth.security.JwtTokenService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Random;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Authentication service.
 * 
 * <p>Handles user authentication, domain selection, and JWT token generation.</p>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthenticationService {

    private final AccountRepository accountRepository;
    private final DomainMembershipRepository membershipRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService jwtTokenService;
    private final EmailVerificationService emailVerificationService;

    /**
     * Authenticate user with email and password.
     * 
     * <p>Returns available domains for selection. If user has only one domain,
     * JWT token is included in response.</p>
     * 
     * @param request login credentials
     * @return login response with domains or token
     * @throws AuthenticationException if credentials are invalid
     */
    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        log.info("Login attempt for email: {}", request.getEmail());

        // Find account by email
        Account account = accountRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AuthenticationException("Invalid email or password"));

        // Verify account is not locked
        if (account.getIsLocked()) {
            log.warn("Login attempt for locked account: {}", account.getEmail());
            throw new AuthenticationException("Account is locked. Contact administrator");
        }

        // Verify email is verified
        if (!account.getEmailVerified()) {
            log.warn("Login attempt for unverified email: {}", account.getEmail());
            throw new AuthenticationException("Please verify your email address before logging in. Check your inbox for the verification link.");
        }

        // Verify password
        if (!passwordEncoder.matches(request.getPassword(), account.getPasswordHash())) {
            log.warn("Invalid password for account: {}", account.getEmail());
            throw new AuthenticationException("Invalid email or password");
        }

        // Get active memberships
        List<DomainMembership> memberships = membershipRepository.findByAccountIdWithDomain(account.getId());
        
        // If user has no domain memberships, return LoginResponse with noDomainAccess=true
        // Generate a token so they can still access their invitations
        if (memberships.isEmpty()) {
            log.info("Account {} has no domain memberships, allowing access to view invitations", account.getEmail());
            String token = jwtTokenService.generateTokenWithoutDomain(account.getEmail(), account.getId());
            return LoginResponse.builder()
                    .accountId(account.getId())
                    .email(account.getEmail())
                    .fullName(account.getFullName())
                    .phone(account.getPhone())
                    .availableDomains(List.of())
                    .noDomainAccess(true)
                    .requiresDomainSelection(false)
                    .token(token)
                    .build();
        }

        // Convert to domain options
        List<DomainOption> domainOptions = memberships.stream()
                .map(this::toDomainOption)
                .collect(Collectors.toList());

        LoginResponse response = LoginResponse.builder()
                .accountId(account.getId())
                .email(account.getEmail())
                .fullName(account.getFullName())
                .phone(account.getPhone())
                .availableDomains(domainOptions)
                .noDomainAccess(false)
                .build();

        // If only one domain, generate token immediately
        if (memberships.size() == 1) {
            DomainMembership membership = memberships.get(0);
            Set<Role> roles = membership.getRoles().stream()
                    .map(DomainRole::getRole)
                    .collect(Collectors.toSet());
            String token = jwtTokenService.generateToken(
                    account.getEmail(),
                    account.getId(),
                    membership.getDomain().getId(),
                    membership.getId(),
                    roles
            );
            
            response.setToken(token);
            response.setRequiresDomainSelection(false);
            log.info("Login successful for {} with auto-selected domain: {}", 
                    account.getEmail(), membership.getDomain().getName());
        } else {
            response.setRequiresDomainSelection(true);
            log.info("Login successful for {} with {} domains to select", 
                    account.getEmail(), memberships.size());
        }

        return response;
    }

    /**
     * Select active domain after login.
     * 
     * <p>Generates JWT token with selected domain context.</p>
     * 
     * @param request domain selection
     * @return token response
     * @throws ResourceNotFoundException if membership not found
     */
    @Transactional(readOnly = true)
    public TokenResponse selectDomain(DomainSelectionRequest request) {
        log.info("Domain selection: accountId={}, domainId={}", 
                request.getAccountId(), request.getDomainId());

        // Verify membership exists and is active
        DomainMembership membership = membershipRepository
                .findByAccountIdAndDomainIdWithRoles(request.getAccountId(), request.getDomainId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Membership not found for account " + request.getAccountId() + 
                        " in domain " + request.getDomainId()));

        if (!membership.isActive()) {
            throw new AuthenticationException("Membership is not active");
        }

        // Generate JWT token
        Set<Role> roles = membership.getRoles().stream()
                .map(DomainRole::getRole)
                .collect(Collectors.toSet());
        String token = jwtTokenService.generateToken(
                membership.getAccount().getEmail(),
                membership.getAccount().getId(),
                membership.getDomain().getId(),
                membership.getId(),
                roles
        );

        log.info("Domain selected successfully: {} for user {}", 
                membership.getDomain().getName(), membership.getAccount().getEmail());

        return TokenResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .domainId(membership.getDomain().getId())
                .domainName(membership.getDomain().getName())
                .roles(roles.stream().map(Enum::name).collect(Collectors.joining(", ")))
                .build();
    }

    /**
     * Refresh JWT token.
     * 
     * <p>Generates new token with same domain context.</p>
     * 
     * @param accountId account ID
     * @param domainId current domain ID
     * @return new token response
     */
    @Transactional(readOnly = true)
    public TokenResponse refreshToken(Long accountId, Long domainId) {
        log.info("Token refresh: accountId={}, domainId={}", accountId, domainId);

        // Verify membership is still active
        DomainMembership membership = membershipRepository
                .findByAccountIdAndDomainIdWithRoles(accountId, domainId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Membership not found for account " + accountId + " in domain " + domainId));

        if (!membership.isActive()) {
            throw new AuthenticationException("Membership is no longer active");
        }

        // Generate new JWT token
        Set<Role> roles = membership.getRoles().stream()
                .map(DomainRole::getRole)
                .collect(Collectors.toSet());
        String token = jwtTokenService.generateToken(
                membership.getAccount().getEmail(),
                membership.getAccount().getId(),
                membership.getDomain().getId(),
                membership.getId(),
                roles
        );

        log.info("Token refreshed successfully for user {}", membership.getAccount().getEmail());

        return TokenResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .domainId(membership.getDomain().getId())
                .domainName(membership.getDomain().getName())
                .roles(roles.stream().map(Enum::name).collect(Collectors.joining(", ")))
                .build();
    }

    /**
     * Register a new user account (public - no authentication required).
     * 
     * <p>Creates a new account that is not associated with any domain.
     * The account is created with emailVerified = false and a verification
     * email is sent. The user must click the verification link before logging in.</p>
     * 
     * @param request registration details
     * @return created account ID
     * @throws AuthenticationException if email already exists
     */
    @Transactional
    public Long register(RegisterRequest request) {
        log.info("Registration attempt for email: {}", request.getEmail());

        // Check if email already exists
        if (accountRepository.findByEmail(request.getEmail()).isPresent()) {
            log.warn("Registration failed - email already exists: {}", request.getEmail());
            throw new AuthenticationException("Email already registered");
        }

        // Create new account (unverified by default)
        Account account = Account.builder()
                .email(request.getEmail())
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .passwordStrengthScore(request.getPasswordStrengthScore())
                .isLocked(false)
                .emailVerified(false)
                .build();

        Account savedAccount = accountRepository.save(account);
        log.info("Account created successfully for email: {} (pending email verification)", savedAccount.getEmail());

        // Send verification email
        emailVerificationService.sendVerificationEmail(savedAccount);

        return savedAccount.getId();
    }

    /**
     * Register a new user account for the referral program.
     * 
     * <p>Creates a new account with a unique referral code. The account is created
     * with emailVerified = false and a verification email is sent. After email
     * verification, a welcome email with the referral code is sent.</p>
     * 
     * @param request referral registration details
     * @return created account ID
     * @throws AuthenticationException if email already exists
     */
    @Transactional
    public Long registerReferral(RegisterReferralRequest request) {
        log.info("Referral program registration attempt for email: {}", request.getEmail());

        // Check if email already exists
        if (accountRepository.findByEmail(request.getEmail()).isPresent()) {
            log.warn("Registration failed - email already exists: {}", request.getEmail());
            throw new AuthenticationException("Email already registered");
        }

        // Generate unique referral code
        String referralCode = generateUniqueReferralCode();

        // Create new account (unverified by default) with referral code
        Account account = Account.builder()
                .email(request.getEmail())
                .fullName(request.getFullName())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .gender(request.getGender())
                .referralCode(referralCode)
                .isLocked(false)
                .emailVerified(false)
                .build();

        Account savedAccount = accountRepository.save(account);
        log.info("Referral account created successfully for email: {} with referral code: {} (pending email verification)", 
                savedAccount.getEmail(), referralCode);

        // Send verification email (referral-specific)
        emailVerificationService.sendReferralVerificationEmail(savedAccount);

        return savedAccount.getId();
    }

    /**
     * Generates a unique 8-character alphanumeric referral code.
     * 
     * @return unique referral code
     */
    private String generateUniqueReferralCode() {
        String characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        Random random = new Random();
        String code;
        int maxAttempts = 10;
        int attempts = 0;

        do {
            StringBuilder sb = new StringBuilder(8);
            for (int i = 0; i < 8; i++) {
                sb.append(characters.charAt(random.nextInt(characters.length())));
            }
            code = sb.toString();
            attempts++;
        } while (accountRepository.findByReferralCode(code).isPresent() && attempts < maxAttempts);

        if (attempts >= maxAttempts) {
            throw new RuntimeException("Failed to generate unique referral code after " + maxAttempts + " attempts");
        }

        return code;
    }

    /**
     * Convert DomainMembership to DomainOption DTO
     */
    private DomainOption toDomainOption(DomainMembership membership) {
        String rolesString = membership.getRoles().stream()
                .map(DomainRole::getRole)
                .map(Enum::name)
                .collect(Collectors.joining(", "));
        return DomainOption.builder()
                .domainId(membership.getDomain().getId())
                .domainName(membership.getDomain().getName())
                .domainType(membership.getDomain().getType())
                .membershipId(membership.getId())
                .roles(rolesString)
                .build();
    }
}
