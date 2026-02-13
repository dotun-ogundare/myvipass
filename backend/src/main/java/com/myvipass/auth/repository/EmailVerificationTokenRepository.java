package com.myvipass.auth.repository;

import com.myvipass.auth.entity.EmailVerificationToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Repository for EmailVerificationToken entity.
 */
@Repository
public interface EmailVerificationTokenRepository extends JpaRepository<EmailVerificationToken, Long> {

    /**
     * Find token by token string.
     */
    Optional<EmailVerificationToken> findByToken(String token);

    /**
     * Find token by account ID.
     */
    Optional<EmailVerificationToken> findByAccount_Id(Long accountId);

    /**
     * Delete expired tokens for cleanup.
     */
    @Modifying
    @Query("DELETE FROM EmailVerificationToken t WHERE t.expiresAt < :dateTime")
    void deleteExpiredTokens(LocalDateTime dateTime);

    /**
     * Delete all tokens for an account.
     */
    @Modifying
    void deleteByAccount_Id(Long accountId);
}
