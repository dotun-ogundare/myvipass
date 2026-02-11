package com.myvipass.affiliate.repository;

import com.myvipass.affiliate.entity.Affiliate;
import com.myvipass.common.enums.AffiliateStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository for Affiliate entity.
 * 
 * <p>Provides data access methods for affiliate marketing program management.</p>
 */
@Repository
public interface AffiliateRepository extends JpaRepository<Affiliate, Long> {

    /**
     * Finds affiliate by account ID.
     * 
     * @param accountId Account ID
     * @return Optional containing affiliate if found
     */
    Optional<Affiliate> findByAccountId(Long accountId);

    /**
     * Checks if an affiliate exists for the given account.
     * 
     * @param accountId Account ID to check
     * @return true if affiliate exists
     */
    boolean existsByAccountId(Long accountId);

    /**
     * Finds all affiliates by status with pagination.
     * 
     * @param status Affiliate status
     * @param pageable Pagination info
     * @return Page of affiliates
     */
    Page<Affiliate> findByStatus(AffiliateStatus status, Pageable pageable);

    /**
     * Finds all active affiliates with pagination.
     * 
     * @param pageable Pagination info
     * @return Page of active affiliates
     */
    @Query("SELECT a FROM Affiliate a WHERE a.status = 'ACTIVE'")
    Page<Affiliate> findAllActive(Pageable pageable);

    /**
     * Finds affiliates with credit points greater than specified amount.
     * 
     * @param points Minimum credit points
     * @param pageable Pagination info
     * @return Page of affiliates
     */
    Page<Affiliate> findByCreditPointsGreaterThan(Integer points, Pageable pageable);

    /**
     * Counts affiliates by status.
     * 
     * @param status Affiliate status
     * @return Count of affiliates with the given status
     */
    long countByStatus(AffiliateStatus status);

    /**
     * Finds top affiliates by credit points.
     * 
     * @param pageable Pagination info with sort by creditPoints desc
     * @return Page of top affiliates
     */
    @Query("SELECT a FROM Affiliate a WHERE a.status = 'ACTIVE' ORDER BY a.creditPoints DESC")
    Page<Affiliate> findTopAffiliates(Pageable pageable);
}
