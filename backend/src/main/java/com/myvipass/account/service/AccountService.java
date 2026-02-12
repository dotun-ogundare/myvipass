package com.myvipass.account.service;

import com.myvipass.account.dto.AccountResponse;
import com.myvipass.account.dto.ChangePasswordRequest;
import com.myvipass.account.dto.CreateAccountRequest;
import com.myvipass.account.dto.UpdateAccountRequest;
import com.myvipass.account.mapper.AccountMapper;
import com.myvipass.account.repository.AccountRepository;
import com.myvipass.common.exception.AuthenticationException;
import com.myvipass.common.exception.ResourceAlreadyExistsException;
import com.myvipass.common.exception.ResourceNotFoundException;
import com.myvipass.common.exception.ValidationException;
import com.myvipass.account.entity.Account;
import com.myvipass.messaging.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Account management service.
 * 
 * <p>Handles account creation, updates, and password management.</p>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accountRepository;
    private final AccountMapper accountMapper;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    /**
     * Create a new account.
     * 
     * <p>Only SUPER_ADMIN or DOMAIN_CHIEF_ADMIN can create accounts.</p>
     * 
     * @param request account details
     * @return created account
     * @throws ResourceAlreadyExistsException if email already exists
     */
    @Transactional
    public AccountResponse createAccount(CreateAccountRequest request) {
        log.info("Creating account: {}", request.getEmail());

        // Check if email already exists
        if (accountRepository.existsByEmail(request.getEmail())) {
            throw new ResourceAlreadyExistsException("Email already registered: " + request.getEmail());
        }

        // Validate password complexity
        validatePassword(request.getPassword());

        // Convert DTO to entity
        Account account = accountMapper.toEntity(request);
        
        // Encode password
        account.setPasswordHash(passwordEncoder.encode(request.getPassword()));

        // Save account
        Account savedAccount = accountRepository.save(account);
        
        log.info("Account created successfully: {} with ID {}", savedAccount.getEmail(), savedAccount.getId());
        
        return accountMapper.toResponse(savedAccount);
    }

    /**
     * Get account by ID.
     * 
     * @param accountId account ID
     * @return account details
     * @throws ResourceNotFoundException if account not found
     */
    @Transactional(readOnly = true)
    public AccountResponse getAccountById(Long accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + accountId));
        
        return accountMapper.toResponse(account);
    }

    /**
     * Get all active accounts with pagination.
     * For DOMAIN_CHIEF_ADMIN, returns only accounts in their domain.
     * For SUPER_ADMIN, returns all accounts.
     * 
     * @param pageable pagination parameters
     * @return page of accounts
     */
    @Transactional(readOnly = true)
    public Page<AccountResponse> getAllActiveAccounts(Pageable pageable) {
        // Check if current user is SUPER_ADMIN
        boolean isSuperAdmin = org.springframework.security.core.context.SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getAuthorities()
                .stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_SUPER_ADMIN"));
        
        if (isSuperAdmin) {
            // Super admin sees all accounts
            return accountRepository.findAllActive(pageable)
                    .map(accountMapper::toResponse);
        } else {
            // Domain chief admin sees only accounts in their domain
            try {
                Long domainId = com.myvipass.common.security.DomainContextHolder.getActiveDomainId();
                return accountRepository.findByDomainId(domainId, pageable)
                        .map(accountMapper::toResponse);
            } catch (Exception e) {
                log.error("Failed to get domain context for non-super-admin user", e);
                throw com.myvipass.common.exception.UnauthorizedException.domainAccessDenied();
            }
        }
    }

    /**
     * Search accounts by email pattern.
     * For DOMAIN_CHIEF_ADMIN, searches only accounts in their domain.
     * For SUPER_ADMIN, searches all accounts.
     * 
     * @param emailPattern email search pattern
     * @param pageable pagination parameters
     * @return page of matching accounts
     */
    @Transactional(readOnly = true)
    public Page<AccountResponse> searchAccountsByEmail(String emailPattern, Pageable pageable) {
        // Check if current user is SUPER_ADMIN
        boolean isSuperAdmin = org.springframework.security.core.context.SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getAuthorities()
                .stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_SUPER_ADMIN"));
        
        if (isSuperAdmin) {
            // Super admin searches all accounts
            return accountRepository.findByEmailContainingIgnoreCase(emailPattern, pageable)
                    .map(accountMapper::toResponse);
        } else {
            // Domain chief admin searches only within their domain
            try {
                Long domainId = com.myvipass.common.security.DomainContextHolder.getActiveDomainId();
                return accountRepository.findByDomainIdAndEmailContaining(domainId, emailPattern, pageable)
                        .map(accountMapper::toResponse);
            } catch (Exception e) {
                log.error("Failed to get domain context for non-super-admin user", e);
                throw com.myvipass.common.exception.UnauthorizedException.domainAccessDenied();
            }
        }
    }

    /**
     * Change user's password.
     * 
     * <p>Users can change their own password by providing current password.</p>
     * 
     * @param accountId account ID
     * @param request password change details
     * @throws AuthenticationException if current password is incorrect
     * @throws ValidationException if new password doesn't match confirmation
     */
    @Transactional
    public void changePassword(Long accountId, ChangePasswordRequest request) {
        log.info("Password change requested for account: {}", accountId);

        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + accountId));

        // Verify current password
        if (!passwordEncoder.matches(request.getCurrentPassword(), account.getPasswordHash())) {
            log.warn("Invalid current password for account: {}", accountId);
            throw new AuthenticationException("Current password is incorrect");
        }

        // Verify new password matches confirmation
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new ValidationException("New password and confirmation do not match");
        }

        // Validate new password complexity
        validatePassword(request.getNewPassword());

        // Update password
        account.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        
        // Update password strength score if provided
        if (request.getPasswordStrengthScore() != null) {
            account.setPasswordStrengthScore(request.getPasswordStrengthScore());
        }
        
        accountRepository.save(account);

        // Send email notification
        emailService.sendPasswordChangeNotification(account.getEmail(), account.getFullName());

        log.info("Password changed successfully for account: {}", accountId);
    }

    /**
     * Lock an account (SUPER_ADMIN only).
     * 
     * @param accountId account ID to lock
     */
    @Transactional
    public void lockAccount(Long accountId) {
        log.info("Locking account: {}", accountId);

        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + accountId));

        account.lock();
        accountRepository.save(account);

        log.info("Account locked successfully: {}", accountId);
    }

    /**
     * Unlock an account (SUPER_ADMIN only).
     * 
     * @param accountId account ID to unlock
     */
    @Transactional
    public void unlockAccount(Long accountId) {
        log.info("Unlocking account: {}", accountId);

        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + accountId));

        account.unlock();
        accountRepository.save(account);

        log.info("Account unlocked successfully: {}", accountId);
    }

    /**
     * Deactivate an account (SUPER_ADMIN only).
     * 
     * @param accountId account ID to deactivate
     */
    @Transactional
    public void deactivateAccount(Long accountId) {
        log.info("Deactivating account: {}", accountId);

        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + accountId));

        account.deactivate();
        accountRepository.save(account);

        log.info("Account deactivated successfully: {}", accountId);
    }

    /**
     * Activate an account (SUPER_ADMIN only).
     * 
     * @param accountId account ID to activate
     */
    @Transactional
    public void activateAccount(Long accountId) {
        log.info("Activating account: {}", accountId);

        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + accountId));

        account.activate();
        accountRepository.save(account);

        log.info("Account activated successfully: {}", accountId);
    }

    /**
     * Update own account details.
     * 
     * <p>Authenticated users can update their own full name and phone number.</p>
     * 
     * @param accountId account ID (must match the authenticated user)
     * @param callerAccountId the ID of the authenticated user making the request
     * @param request update details
     * @return updated account
     * @throws ResourceNotFoundException if account not found
     * @throws com.myvipass.common.exception.UnauthorizedException if user tries to update another account
     */
    @Transactional
    public AccountResponse updateOwnAccount(Long accountId, Long callerAccountId, UpdateAccountRequest request) {
        log.info("Update account request for ID: {} by account: {}", accountId, callerAccountId);

        // Ensure user can only update their own account
        if (!accountId.equals(callerAccountId)) {
            log.warn("Account {} attempted to update account {}", callerAccountId, accountId);
            throw new com.myvipass.common.exception.UnauthorizedException("You can only update your own account");
        }

        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + accountId));

        // Update fields
        account.setFullName(request.getFullName());
        if (request.getPhone() != null) {
            account.setPhone(request.getPhone().isBlank() ? null : request.getPhone());
        }

        Account savedAccount = accountRepository.save(account);

        log.info("Account updated successfully: {}", accountId);

        return accountMapper.toResponse(savedAccount);
    }

    /**
     * Validate password complexity.
     * 
     * <p>Password must:
     * - Be at least 8 characters long
     * - Contain at least one uppercase letter
     * - Contain at least one lowercase letter
     * - Contain at least one digit
     * - Contain at least one special character
     * </p>
     * 
     * @param password password to validate
     * @throws ValidationException if password doesn't meet requirements
     */
    private void validatePassword(String password) {
        if (password == null || password.length() < 8) {
            throw new ValidationException("Password must be at least 8 characters long");
        }

        if (!password.matches(".*[A-Z].*")) {
            throw new ValidationException("Password must contain at least one uppercase letter");
        }

        if (!password.matches(".*[a-z].*")) {
            throw new ValidationException("Password must contain at least one lowercase letter");
        }

        if (!password.matches(".*\\d.*")) {
            throw new ValidationException("Password must contain at least one digit");
        }

        if (!password.matches(".*[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>/?].*")) {
            throw new ValidationException("Password must contain at least one special character");
        }
    }
}
