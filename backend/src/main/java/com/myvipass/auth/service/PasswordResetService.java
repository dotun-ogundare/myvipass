package com.myvipass.auth.service;

import com.myvipass.account.entity.Account;
import com.myvipass.account.repository.AccountRepository;
import com.myvipass.auth.dto.ForgotPasswordRequest;
import com.myvipass.auth.dto.ResetPasswordRequest;
import com.myvipass.auth.entity.PasswordResetToken;
import com.myvipass.auth.repository.PasswordResetTokenRepository;
import com.myvipass.common.exception.ResourceNotFoundException;
import com.myvipass.common.exception.ValidationException;
import com.myvipass.messaging.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Password reset service.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PasswordResetService {

    private final AccountRepository accountRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.password-reset.token-validity-hours:24}")
    private int tokenValidityHours;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    /**
     * Process forgot password request.
     * Generates token and sends email.
     */
    @Transactional
    public void processForgotPassword(ForgotPasswordRequest request) {
        log.info("Processing forgot password request for email: {}", request.getEmail());

        // Find account by email - don't reveal if account exists for security
        Account account = accountRepository.findByEmail(request.getEmail())
                .orElse(null);

        if (account == null) {
            // Don't reveal that account doesn't exist, but log it
            log.warn("Forgot password request for non-existent email: {}", request.getEmail());
            // Still return success to prevent email enumeration
            return;
        }

        // Check if account is active (not locked)
        if (account.getIsLocked()) {
            log.warn("Forgot password request for locked account: {}", request.getEmail());
            // Still return success to prevent account status enumeration
            return;
        }

        // Generate unique token
        String token = UUID.randomUUID().toString();

        // Calculate expiration
        LocalDateTime expiresAt = LocalDateTime.now().plusHours(tokenValidityHours);

        // Create and save token
        PasswordResetToken resetToken = PasswordResetToken.builder()
                .account(account)
                .token(token)
                .expiresAt(expiresAt)
                .used(false)
                .build();

        tokenRepository.save(resetToken);

        // Build reset URL
        String resetUrl = String.format("%s/reset-password?token=%s", frontendUrl, token);

        // Send email - let exceptions propagate for debugging
        log.info("Attempting to send password reset email to: {}", account.getEmail());
        log.info("Reset URL: {}", resetUrl);
        
        emailService.sendPasswordResetEmail(
                account.getEmail(),
                account.getFullName(),
                resetUrl,
                String.valueOf(tokenValidityHours)
        );
        
        log.info("Password reset email sent successfully to: {}", account.getEmail());
    }

    /**
     * Reset password with token.
     */
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        log.info("Processing password reset with token");

        // Validate passwords match
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new ValidationException("New password and confirmation do not match");
        }

        // Validate password strength
        validatePasswordStrength(request.getNewPassword());

        // Find token
        PasswordResetToken resetToken = tokenRepository.findByToken(request.getToken())
                .orElseThrow(() -> new ValidationException("Invalid or expired reset token"));

        // Validate token
        if (!resetToken.isValid()) {
            throw new ValidationException("Invalid or expired reset token");
        }

        // Get account
        Account account = resetToken.getAccount();

        // Check if account is locked
        if (account.getIsLocked()) {
            throw new ValidationException("This account is locked. Please contact support.");
        }

        // Update password
        account.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        
        // Update password strength score if provided
        if (request.getPasswordStrengthScore() != null) {
            account.setPasswordStrengthScore(request.getPasswordStrengthScore());
        }
        
        accountRepository.save(account);

        // Mark token as used
        resetToken.setUsed(true);
        tokenRepository.save(resetToken);

        // Send confirmation email
        try {
            emailService.sendPasswordChangeNotification(account.getEmail(), account.getFullName());
        } catch (Exception e) {
            log.error("Failed to send password change notification to: {}", account.getEmail(), e);
            // Don't fail the password reset if email fails
        }

        log.info("Password reset successfully for account: {}", account.getEmail());
    }

    /**
     * Validate password strength.
     */
    private void validatePasswordStrength(String password) {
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
            throw new ValidationException("Password must contain at least one number");
        }
    }

    /**
     * Clean up expired tokens (scheduled task can call this).
     */
    @Transactional
    public void cleanupExpiredTokens() {
        log.info("Cleaning up expired password reset tokens");
        tokenRepository.deleteByExpiresAtBefore(LocalDateTime.now());
    }
}
