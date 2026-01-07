package com.myvipass.auth.repository;

import com.myvipass.auth.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Repository for password reset tokens.
 */
@Repository
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    /**
     * Find valid token by token string.
     */
    Optional<PasswordResetToken> findByToken(String token);

    /**
     * Find all tokens for an account.
     */
    Optional<PasswordResetToken> findByAccount_Id(Long accountId);

    /**
     * Delete expired tokens.
     */
    @Transactional
    @Modifying
    void deleteByExpiresAtBefore(LocalDateTime dateTime);
}
