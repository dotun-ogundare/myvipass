package com.myvipass.auth.service;

import com.myvipass.account.entity.Account;
import com.myvipass.account.repository.AccountRepository;
import com.myvipass.auth.entity.EmailVerificationToken;
import com.myvipass.auth.repository.EmailVerificationTokenRepository;
import com.myvipass.common.exception.ValidationException;
import com.myvipass.messaging.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Service for email verification during user registration.
 * 
 * <p>Handles the verification workflow:</p>
 * <ol>
 *   <li>Generate verification token when user registers</li>
 *   <li>Send verification email with link</li>
 *   <li>Verify email when user clicks link</li>
 *   <li>Activate account upon successful verification</li>
 * </ol>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EmailVerificationService {

    private final AccountRepository accountRepository;
    private final EmailVerificationTokenRepository tokenRepository;
    private final EmailService emailService;

    @Value("${app.email-verification.token-validity-hours:24}")
    private int tokenValidityHours;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    /**
     * Generate and send email verification token for a newly registered account.
     * 
     * @param account the account to verify
     */
    @Transactional
    public void sendVerificationEmail(Account account) {
        log.info("Generating email verification token for account: {}", account.getEmail());

        // Delete any existing tokens for this account
        tokenRepository.deleteByAccount_Id(account.getId());

        // Generate unique token
        String token = UUID.randomUUID().toString();

        // Calculate expiration
        LocalDateTime expiresAt = LocalDateTime.now().plusHours(tokenValidityHours);

        // Create and save token
        EmailVerificationToken verificationToken = EmailVerificationToken.builder()
                .account(account)
                .token(token)
                .expiresAt(expiresAt)
                .used(false)
                .build();

        tokenRepository.save(verificationToken);

        // Build verification URL
        String verificationUrl = String.format("%s/verify-email?token=%s", frontendUrl, token);

        // Send email
        log.info("Sending verification email to: {}", account.getEmail());
        emailService.sendEmailVerificationEmail(
                account.getEmail(),
                account.getFullName(),
                verificationUrl,
                String.valueOf(tokenValidityHours)
        );

        log.info("Verification email sent successfully to: {}", account.getEmail());
    }

    /**
     * Verify email with the provided token.
     * 
     * @param token the verification token
     * @return the verified account
     * @throws ValidationException if token is invalid or expired
     */
    @Transactional
    public Account verifyEmail(String token) {
        log.info("Processing email verification with token");

        // Find token
        EmailVerificationToken verificationToken = tokenRepository.findByToken(token)
                .orElseThrow(() -> new ValidationException("Invalid or expired verification link"));

        // Validate token
        if (!verificationToken.isValid()) {
            log.warn("Attempted to use invalid/expired verification token");
            throw new ValidationException("Invalid or expired verification link. Please register again.");
        }

        // Get account
        Account account = verificationToken.getAccount();

        // Check if already verified
        if (account.getEmailVerified()) {
            log.info("Account {} is already verified", account.getEmail());
            return account;
        }

        // Mark email as verified
        account.setEmailVerified(true);
        accountRepository.save(account);

        // Mark token as used
        verificationToken.setUsed(true);
        tokenRepository.save(verificationToken);

        log.info("Email verified successfully for account: {}", account.getEmail());

        // If account has a referral code, send the welcome email with the code
        if (account.getReferralCode() != null && !account.getReferralCode().isEmpty()) {
            log.info("Sending referral welcome email with code to: {}", account.getEmail());
            emailService.sendReferralWelcomeEmail(
                    account.getEmail(),
                    account.getFullName(),
                    account.getReferralCode()
            );
        }

        return account;
    }

    /**
     * Resend verification email for an account.
     * 
     * @param email the email address
     * @throws ValidationException if account not found or already verified
     */
    @Transactional
    public void resendVerificationEmail(String email) {
        log.info("Resending verification email request for: {}", email);

        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new ValidationException("No account found with this email address"));

        if (account.getEmailVerified()) {
            throw new ValidationException("This email is already verified. You can log in.");
        }

        sendVerificationEmail(account);
    }

    /**
     * Generate and send email verification token for a referral program registration.
     * Uses a referral-specific email template.
     * 
     * @param account the account to verify
     */
    @Transactional
    public void sendReferralVerificationEmail(Account account) {
        log.info("Generating referral email verification token for account: {}", account.getEmail());

        // Delete any existing tokens for this account
        tokenRepository.deleteByAccount_Id(account.getId());

        // Generate unique token
        String token = UUID.randomUUID().toString();

        // Calculate expiration
        LocalDateTime expiresAt = LocalDateTime.now().plusHours(tokenValidityHours);

        // Create and save token
        EmailVerificationToken verificationToken = EmailVerificationToken.builder()
                .account(account)
                .token(token)
                .expiresAt(expiresAt)
                .used(false)
                .build();

        tokenRepository.save(verificationToken);

        // Build verification URL
        String verificationUrl = String.format("%s/verify-email?token=%s", frontendUrl, token);

        // Send referral-specific email
        log.info("Sending referral verification email to: {}", account.getEmail());
        emailService.sendReferralVerificationEmail(
                account.getEmail(),
                account.getFullName(),
                verificationUrl,
                String.valueOf(tokenValidityHours)
        );

        log.info("Referral verification email sent successfully to: {}", account.getEmail());
    }
}
