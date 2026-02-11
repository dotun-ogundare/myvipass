package com.myvipass.referral.repository;

import com.myvipass.referral.entity.Referral;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Repository for Referral entity.
 * 
 * <p>Provides data access methods for referral program management.</p>
 */
@Repository
public interface ReferralRepository extends JpaRepository<Referral, Long> {

    /**
     * Finds referral by invitee account ID.
     * 
     * @param inviteeId Invitee account ID
     * @return Optional containing referral if found
     */
    Optional<Referral> findByInviteeId(Long inviteeId);

    /**
     * Checks if a referral exists for the given invitee.
     * 
     * @param inviteeId Invitee account ID to check
     * @return true if referral exists
     */
    boolean existsByInviteeId(Long inviteeId);

    /**
     * Finds all referrals by inviter account ID with pagination.
     * 
     * @param inviterId Inviter account ID
     * @param pageable Pagination info
     * @return Page of referrals
     */
    Page<Referral> findByInviterId(Long inviterId, Pageable pageable);

    /**
     * Finds all referrals by inviter account ID.
     * 
     * @param inviterId Inviter account ID
     * @return List of referrals
     */
    List<Referral> findByInviterId(Long inviterId);

    /**
     * Counts referrals by inviter account ID.
     * 
     * @param inviterId Inviter account ID
     * @return Count of referrals made by the inviter
     */
    long countByInviterId(Long inviterId);

    /**
     * Finds referrals created within a date range.
     * 
     * @param startDate Start of date range
     * @param endDate End of date range
     * @param pageable Pagination info
     * @return Page of referrals
     */
    @Query("SELECT r FROM Referral r WHERE r.createdAt BETWEEN :startDate AND :endDate")
    Page<Referral> findByCreatedAtBetween(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            Pageable pageable);

    /**
     * Counts referrals by inviter within a date range.
     * 
     * @param inviterId Inviter account ID
     * @param startDate Start of date range
     * @param endDate End of date range
     * @return Count of referrals
     */
    @Query("SELECT COUNT(r) FROM Referral r WHERE r.inviter.id = :inviterId AND r.createdAt BETWEEN :startDate AND :endDate")
    long countByInviterIdAndCreatedAtBetween(
            @Param("inviterId") Long inviterId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);

    /**
     * Gets top inviters by referral count.
     * 
     * @param pageable Pagination info
     * @return Page of Object arrays with [inviter account, referral count]
     */
    @Query("SELECT r.inviter, COUNT(r) as referralCount FROM Referral r GROUP BY r.inviter ORDER BY referralCount DESC")
    Page<Object[]> findTopInviters(Pageable pageable);
}
