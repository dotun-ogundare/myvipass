package com.myvipass.membership.repository;

import com.myvipass.common.enums.Role;
import com.myvipass.membership.entity.DomainRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.Set;

/**
 * Repository for DomainRole entity.
 * 
 * <p>Manages role assignments within domain memberships.</p>
 */
@Repository
public interface DomainRoleRepository extends JpaRepository<DomainRole, Long> {

    /**
     * Finds all roles for a membership.
     * 
     * @param membershipId Membership ID
     * @return List of roles
     */
    List<DomainRole> findByMembershipId(Long membershipId);

    /**
     * Finds specific role assignment.
     * 
     * @param membershipId Membership ID
     * @param role Role to find
     * @return Optional containing role if found
     */
    Optional<DomainRole> findByMembershipIdAndRole(Long membershipId, Role role);

    /**
     * Checks if membership has specific role.
     * 
     * @param membershipId Membership ID
     * @param role Role to check
     * @return true if role is assigned
     */
    boolean existsByMembershipIdAndRole(Long membershipId, Role role);

    /**
     * Finds all members with specific role in a domain.
     * 
     * @param domainId Domain ID
     * @param role Role to filter by
     * @return List of role assignments
     */
    @Query("SELECT r FROM DomainRole r " +
           "JOIN FETCH r.membership m " +
           "WHERE m.domain.id = :domainId AND r.role = :role " +
           "AND m.membershipStatus = 'ACTIVE'")
    List<DomainRole> findByDomainIdAndRole(
        @Param("domainId") Long domainId,
        @Param("role") Role role
    );

    /**
     * Gets all roles as Set for a membership (useful for JWT).
     * 
     * @param membershipId Membership ID
     * @return Set of roles
     */
    @Query("SELECT r.role FROM DomainRole r WHERE r.membership.id = :membershipId")
    Set<Role> findRolesByMembershipId(@Param("membershipId") Long membershipId);

    /**
     * Deletes all roles for a membership.
     * Used when removing user from domain.
     * 
     * @param membershipId Membership ID
     */
    @Modifying
    @Query("DELETE FROM DomainRole r WHERE r.membership.id = :membershipId")
    void deleteByMembershipId(@Param("membershipId") Long membershipId);

    /**
     * Counts members with specific role in a domain.
     * 
     * @param domainId Domain ID
     * @param role Role to count
     * @return Count of members with role
     */
    @Query("SELECT COUNT(r) FROM DomainRole r " +
           "JOIN r.membership m " +
           "WHERE m.domain.id = :domainId AND r.role = :role " +
           "AND m.membershipStatus = 'ACTIVE'")
    long countByDomainIdAndRole(
        @Param("domainId") Long domainId,
        @Param("role") Role role
    );
}
