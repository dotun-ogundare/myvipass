package com.myvipass.visitor.repository;

import com.myvipass.visitor.entity.Visitor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository for Visitor entity.
 */
@Repository
public interface VisitorRepository extends JpaRepository<Visitor, Long> {

    /**
     * Find visitor by ID and domain.
     */
    Optional<Visitor> findByIdAndDomainId(Long id, Long domainId);

    /**
     * Find visitor by email in a domain.
     */
    Optional<Visitor> findByEmailAndDomainId(String email, Long domainId);

    /**
     * Find visitor by phone in a domain.
     */
    Optional<Visitor> findByPhoneAndDomainId(String phone, Long domainId);

    /**
     * Find all visitors in a domain.
     */
    @Query("SELECT v FROM Visitor v " +
           "WHERE v.domainId = :domainId " +
           "ORDER BY v.fullName ASC")
    Page<Visitor> findByDomainId(
        @Param("domainId") Long domainId,
        Pageable pageable
    );

    /**
     * Search visitors by name, email, or phone.
     */
    @Query("SELECT v FROM Visitor v " +
           "WHERE v.domainId = :domainId " +
           "AND (LOWER(v.fullName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(v.email) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR v.phone LIKE CONCAT('%', :search, '%')) " +
           "ORDER BY v.fullName ASC")
    Page<Visitor> searchVisitors(
        @Param("domainId") Long domainId,
        @Param("search") String search,
        Pageable pageable
    );

    /**
     * Find blacklisted visitors.
     */
    @Query("SELECT v FROM Visitor v " +
           "WHERE v.domainId = :domainId " +
           "AND v.isBlacklisted = true " +
           "ORDER BY v.fullName ASC")
    Page<Visitor> findBlacklistedVisitors(
        @Param("domainId") Long domainId,
        Pageable pageable
    );
}
