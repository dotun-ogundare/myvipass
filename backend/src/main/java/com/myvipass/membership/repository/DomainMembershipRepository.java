package com.myvipass.membership.repository;

import com.myvipass.common.enums.DomainType;
import com.myvipass.common.enums.MembershipStatus;
import com.myvipass.membership.entity.DomainMembership;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for DomainMembership entity.
 * 
 * <p>Provides data access methods for account-domain membership management.</p>
 * 
 * <p><b>Key Operations:</b></p>
 * <ul>
 *   <li>Find all domains an account belongs to</li>
 *   <li>Find all members in a domain</li>
 *   <li>Check membership existence</li>
 *   <li>Retrieve membership with roles</li>
 * </ul>
 */
@Repository
public interface DomainMembershipRepository extends JpaRepository<DomainMembership, Long> {

    /**
     * Finds all memberships for an account.
     * Used for domain selection after login.
     * 
     * @param accountId Account ID
     * @return List of memberships with domains
     */
    @Query("SELECT m FROM DomainMembership m " +
           "JOIN FETCH m.domain " +
           "WHERE m.account.id = :accountId AND m.membershipStatus = 'ACTIVE'")
    List<DomainMembership> findByAccountIdWithDomain(@Param("accountId") Long accountId);

    /**
     * Finds all active members in a domain with pagination.
     * 
     * @param domainId Domain ID
     * @param pageable Pagination parameters
     * @return Page of active memberships
     */
    @Query("SELECT m FROM DomainMembership m " +
           "JOIN FETCH m.account " +
           "WHERE m.domain.id = :domainId")
    Page<DomainMembership> findByDomainIdWithAccount(@Param("domainId") Long domainId, Pageable pageable);

    /**
     * Finds all domains for an account with pagination.
     * 
     * @param accountId Account ID
     * @param pageable Pagination parameters
     * @return Page of memberships with domains
     */
    @Query("SELECT m FROM DomainMembership m " +
           "JOIN FETCH m.domain " +
           "WHERE m.account.id = :accountId AND m.membershipStatus = 'ACTIVE'")
    Page<DomainMembership> findByAccountIdWithDomainPaginated(@Param("accountId") Long accountId, Pageable pageable);

    /**
     * Finds membership for specific account and domain.
     * 
     * @param accountId Account ID
     * @param domainId Domain ID
     * @return Optional containing membership if found
     */
    @Query("SELECT m FROM DomainMembership m " +
           "WHERE m.account.id = :accountId AND m.domain.id = :domainId")
    Optional<DomainMembership> findByAccountIdAndDomainId(
        @Param("accountId") Long accountId,
        @Param("domainId") Long domainId
    );

    /**
     * Finds membership with roles loaded.
     * Essential for authentication.
     * 
     * @param accountId Account ID
     * @param domainId Domain ID
     * @return Optional containing membership with roles
     */
    @Query("SELECT m FROM DomainMembership m " +
           "LEFT JOIN FETCH m.roles " +
           "WHERE m.account.id = :accountId AND m.domain.id = :domainId")
    Optional<DomainMembership> findByAccountIdAndDomainIdWithRoles(
        @Param("accountId") Long accountId,
        @Param("domainId") Long domainId
    );

    /**
     * Checks if account is a member of domain.
     * 
     * @param accountId Account ID
     * @param domainId Domain ID
     * @return true if membership exists
     */
    @Query("SELECT COUNT(m) > 0 FROM DomainMembership m " +
           "WHERE m.account.id = :accountId AND m.domain.id = :domainId")
    boolean existsByAccountIdAndDomainId(@Param("accountId") Long accountId, @Param("domainId") Long domainId);

    /**
     * Finds active membership by ID.
     * 
     * @param id Membership ID
     * @return Optional containing membership if active
     */
    @Query("SELECT m FROM DomainMembership m " +
           "WHERE m.id = :id AND m.membershipStatus = 'ACTIVE'")
    Optional<DomainMembership> findByIdAndActive(@Param("id") Long id);

    /**
     * Finds all memberships in a domain by status.
     * 
     * @param domainId Domain ID
     * @param status Membership status
     * @return List of memberships
     */
    @Query("SELECT m FROM DomainMembership m " +
           "WHERE m.domain.id = :domainId AND m.membershipStatus = :status")
    List<DomainMembership> findByDomainIdAndStatus(
        @Param("domainId") Long domainId,
        @Param("status") MembershipStatus status
    );

    /**
     * Finds membership with full details (account, domain, roles, profile).
     * 
     * @param membershipId Membership ID
     * @return Optional containing membership with all relationships
     */
    @Query("SELECT m FROM DomainMembership m " +
           "LEFT JOIN FETCH m.account " +
           "LEFT JOIN FETCH m.domain " +
           "LEFT JOIN FETCH m.roles " +
           "LEFT JOIN FETCH m.userProfile " +
           "WHERE m.id = :membershipId")
    Optional<DomainMembership> findByIdWithDetails(@Param("membershipId") Long membershipId);

    /**
     * Counts active members in a domain.
     * 
     * @param domainId Domain ID
     * @return Count of active members
     */
    @Query("SELECT COUNT(m) FROM DomainMembership m " +
           "WHERE m.domain.id = :domainId AND m.membershipStatus = 'ACTIVE'")
    long countActiveMembersByDomainId(@Param("domainId") Long domainId);

    /**
     * Finds the chief admin membership for a domain.
     * 
     * @param domainId Domain ID
     * @return Optional containing chief admin membership with account
     */
    @Query("SELECT DISTINCT m FROM DomainMembership m " +
           "JOIN FETCH m.account a " +
           "JOIN FETCH m.roles r " +
           "WHERE m.domain.id = :domainId " +
           "AND r.role = 'DOMAIN_CHIEF_ADMIN' " +
           "AND m.membershipStatus = 'ACTIVE'")
    Optional<DomainMembership> findChiefAdminByDomainId(@Param("domainId") Long domainId);

    /**
     * Finds membership by account email and domain ID.
     * 
     * @param email Account email
     * @param domainId Domain ID
     * @return Optional containing membership
     */
    @Query("SELECT m FROM DomainMembership m " +
           "JOIN FETCH m.account a " +
           "LEFT JOIN FETCH m.userProfile " +
           "WHERE a.email = :email AND m.domain.id = :domainId " +
           "AND m.membershipStatus = 'ACTIVE'")
    Optional<DomainMembership> findByAccountEmailAndDomainId(
        @Param("email") String email, 
        @Param("domainId") Long domainId
    );

    /**
     * Checks if an account belongs to any domain of a specific type.
     * Used to enforce GLOBAL domain restrictions (super admins can only exist in one domain).
     * 
     * @param accountId Account ID
     * @param domainType Domain type to check (e.g., GLOBAL)
     * @return true if membership exists in any domain of that type
     */
    @Query("SELECT COUNT(m) > 0 FROM DomainMembership m " +
           "WHERE m.account.id = :accountId AND m.domain.type = :domainType")
    boolean existsByAccountIdAndDomainType(
        @Param("accountId") Long accountId, 
        @Param("domainType") DomainType domainType
    );

    /**
     * Checks if an email corresponds to an account that belongs to any domain of a specific type.
     * Used to enforce GLOBAL domain restrictions during onboarding.
     * 
     * @param email Account email (case-insensitive)
     * @param domainType Domain type to check (e.g., GLOBAL)
     * @return true if account exists and has membership in a domain of that type
     */
    @Query("SELECT COUNT(m) > 0 FROM DomainMembership m " +
           "JOIN m.account a " +
           "WHERE LOWER(a.email) = LOWER(:email) AND m.domain.type = :domainType")
    boolean existsByAccountEmailAndDomainType(
        @Param("email") String email, 
        @Param("domainType") DomainType domainType
    );

    /**
     * Checks if an account belongs to any domain (has any membership).
     * Used to validate that GLOBAL domain accounts cannot be created for existing users.
     * 
     * @param email Account email (case-insensitive)
     * @return true if account exists and has any membership
     */
    @Query("SELECT COUNT(m) > 0 FROM DomainMembership m " +
           "JOIN m.account a " +
           "WHERE LOWER(a.email) = LOWER(:email)")
    boolean existsAnyMembershipByAccountEmail(@Param("email") String email);
}
