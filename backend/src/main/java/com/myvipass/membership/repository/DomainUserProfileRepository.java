package com.myvipass.membership.repository;

import com.myvipass.membership.entity.DomainUserProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for DomainUserProfile entity.
 * 
 * <p>Manages domain-specific user profile information.</p>
 */
@Repository
public interface DomainUserProfileRepository extends JpaRepository<DomainUserProfile, Long> {

    /**
     * Finds profile by membership ID.
     * 
     * @param membershipId Membership ID
     * @return Optional containing profile if found
     */
    Optional<DomainUserProfile> findByMembershipId(Long membershipId);

    /**
     * Finds all profiles in a domain with member details.
     * 
     * @param domainId Domain ID
     * @return List of profiles with memberships
     */
    @Query("SELECT p FROM DomainUserProfile p " +
           "JOIN FETCH p.membership m " +
           "WHERE m.domain.id = :domainId")
    List<DomainUserProfile> findByDomainIdWithMembership(@Param("domainId") Long domainId);

    /**
     * Searches profiles by division within a domain.
     * 
     * @param domainId Domain ID
     * @param division Division name
     * @return List of matching profiles
     */
    @Query("SELECT p FROM DomainUserProfile p " +
           "JOIN p.membership m " +
           "WHERE m.domain.id = :domainId " +
           "AND LOWER(p.division) LIKE LOWER(CONCAT('%', :division, '%'))")
    List<DomainUserProfile> searchByDivision(
        @Param("domainId") Long domainId,
        @Param("division") String division
    );

    /**
     * Finds profiles by premises number (for estates).
     * 
     * @param domainId Domain ID
     * @param premisesNumber Premises number
     * @return List of profiles with matching premises number
     */
    @Query("SELECT p FROM DomainUserProfile p " +
           "JOIN p.membership m " +
           "WHERE m.domain.id = :domainId " +
           "AND p.premisesNumber = :premisesNumber")
    List<DomainUserProfile> findByPremisesNumber(
        @Param("domainId") Long domainId,
        @Param("premisesNumber") String premisesNumber
    );

    /**
     * Checks if profile exists for membership.
     * 
     * @param membershipId Membership ID
     * @return true if profile exists
     */
    boolean existsByMembershipId(Long membershipId);

    /**
     * Deletes profile by membership ID.
     * 
     * @param membershipId Membership ID
     */
    void deleteByMembershipId(Long membershipId);
}
