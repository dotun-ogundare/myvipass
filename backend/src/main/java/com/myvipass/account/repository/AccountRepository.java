package com.myvipass.account.repository;

import com.myvipass.account.entity.Account;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository for Account entity.
 * 
 * <p>Provides data access methods for user account management.</p>
 * 
 * <p><b>Important:</b> Account is global (not domain-scoped), so queries do not
 * filter by domain_id.</p>
 */
@Repository
public interface AccountRepository extends JpaRepository<Account, Long> {

    /**
     * Finds account by email address.
     * 
     * @param email Email address (case-sensitive)
     * @return Optional containing account if found
     */
    Optional<Account> findByEmail(String email);

    /**
     * Checks if an account exists with given email.
     * 
     * @param email Email address to check
     * @return true if account exists
     */
    boolean existsByEmail(String email);

    /**
     * Finds account by email ignoring case.
     * 
     * @param email Email address (case-insensitive)
     * @return Optional containing account if found
     */
    Optional<Account> findByEmailIgnoreCase(String email);

    /**
     * Finds all active (non-locked) accounts with pagination.
     * 
     * @param pageable Pagination parameters
     * @return Page of active accounts
     */
    @Query("SELECT a FROM Account a WHERE a.isLocked = false")
    Page<Account> findAllActive(Pageable pageable);

    /**
     * Search accounts by email pattern with pagination.
     * 
     * @param email Email pattern to search
     * @param pageable Pagination parameters
     * @return Page of matching accounts
     */
    Page<Account> findByEmailContainingIgnoreCase(String email, Pageable pageable);

    /**
     * Finds account by ID and checks if it's locked.
     * 
     * @param id Account ID
     * @return Optional containing account if found and not locked
     */
    @Query("SELECT a FROM Account a WHERE a.id = :id AND a.isLocked = false")
    Optional<Account> findByIdAndNotLocked(@Param("id") Long id);

    /**
     * Finds all accounts that are members of a specific domain with pagination.
     * Used by DOMAIN_CHIEF_ADMIN to see only accounts in their domain.
     * 
     * @param domainId Domain ID
     * @param pageable Pagination parameters
     * @return Page of accounts in the domain
     */
    @Query("SELECT DISTINCT a FROM Account a " +
           "JOIN DomainMembership m ON m.account.id = a.id " +
           "WHERE m.domain.id = :domainId AND m.membershipStatus = 'ACTIVE'")
    Page<Account> findByDomainId(@Param("domainId") Long domainId, Pageable pageable);

    /**
     * Search accounts by email pattern within a specific domain.
     * Used by DOMAIN_CHIEF_ADMIN to search only within their domain.
     * 
     * @param domainId Domain ID
     * @param email Email pattern to search
     * @param pageable Pagination parameters
     * @return Page of matching accounts in the domain
     */
    @Query("SELECT DISTINCT a FROM Account a " +
           "JOIN DomainMembership m ON m.account.id = a.id " +
           "WHERE m.domain.id = :domainId " +
           "AND m.membershipStatus = 'ACTIVE' " +
           "AND LOWER(a.email) LIKE LOWER(CONCAT('%', :email, '%'))")
    Page<Account> findByDomainIdAndEmailContaining(
        @Param("domainId") Long domainId,
        @Param("email") String email,
        Pageable pageable
    );

    /**
     * Finds account by referral code.
     * Used during registration to identify the inviter.
     * 
     * @param referralCode The referral code to look up
     * @return Optional containing account if found
     */
    Optional<Account> findByReferralCode(String referralCode);

    /**
     * Checks if a referral code already exists.
     * Used when generating unique referral codes.
     * 
     * @param referralCode The referral code to check
     * @return true if the referral code exists
     */
    boolean existsByReferralCode(String referralCode);
}
