package com.myvipass.domain.repository;

import com.myvipass.common.enums.DomainStatus;
import com.myvipass.common.enums.DomainType;
import com.myvipass.domain.entity.Domain;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Repository for Domain entity.
 * 
 * <p>Provides data access methods for domain (tenant) management.</p>
 */
@Repository
public interface DomainRepository extends JpaRepository<Domain, Long> {

    /**
     * Finds all active domains.
     * 
     * @return List of active domains
     */
    @Query("SELECT d FROM Domain d WHERE d.domainStatus = 'ACTIVE'")
    List<Domain> findAllActive();

    /**
     * Finds all active domains with pagination.
     * 
     * @param pageable Pagination parameters
     * @return Page of active domains
     */
    @Query("SELECT d FROM Domain d WHERE d.domainStatus = 'ACTIVE'")
    Page<Domain> findAllActive(Pageable pageable);

    /**
     * Finds domains by type.
     * 
     * @param type Domain type (ESTATE, ORGANIZATION, EVENT)
     * @return List of domains of specified type
     */
    List<Domain> findByType(DomainType type);

    /**
     * Finds domains by status.
     * 
     * @param status Domain status
     * @return List of domains with specified status
     */
    List<Domain> findByDomainStatus(DomainStatus status);

    /**
     * Finds active domains by type with pagination.
     * 
     * @param type Domain type
     * @param pageable Pagination parameters
     * @return Page of active domains
     */
    @Query("SELECT d FROM Domain d WHERE d.type = :type AND d.domainStatus = 'ACTIVE'")
    Page<Domain> findActiveByType(@Param("type") DomainType type, Pageable pageable);

    /**
     * Finds events happening within a date range.
     * 
     * @param startDate Start date
     * @param endDate End date
     * @return List of event domains in date range
     */
    @Query("SELECT d FROM Domain d WHERE d.type = 'EVENT' " +
           "AND d.startDate <= :endDate AND d.endDate >= :startDate")
    List<Domain> findEventsByDateRange(
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );

    /**
     * Finds domain by ID if active.
     * 
     * @param id Domain ID
     * @return Optional containing domain if found and active
     */
    @Query("SELECT d FROM Domain d WHERE d.id = :id AND d.domainStatus = 'ACTIVE'")
    Optional<Domain> findByIdAndActive(@Param("id") Long id);

    /**
     * Searches domains by name (case-insensitive).
     * 
     * @param name Search term for domain name
     * @param pageable Pagination parameters
     * @return Page of matching domains
     */
    @Query("SELECT d FROM Domain d WHERE LOWER(d.name) LIKE LOWER(CONCAT('%', :name, '%'))")
    Page<Domain> searchByName(@Param("name") String name, Pageable pageable);

    /**
     * Finds domain by exact name.
     * 
     * @param name Domain name
     * @return Optional containing domain if found
     */
    Optional<Domain> findByName(String name);

    /**
     * Counts domains by type.
     * 
     * @param type Domain type
     * @return Count of domains
     */
    long countByType(DomainType type);

    /**
     * Counts domains by status.
     * 
     * @param status Domain status
     * @return Count of domains
     */
    long countByDomainStatus(DomainStatus status);
}
