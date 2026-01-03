package com.myvipass.domain.service;

import com.myvipass.common.enums.DomainStatus;
import com.myvipass.common.enums.DomainType;
import com.myvipass.common.exception.ResourceNotFoundException;
import com.myvipass.common.exception.ValidationException;
import com.myvipass.domain.dto.CreateDomainRequest;
import com.myvipass.domain.dto.DomainResponse;
import com.myvipass.domain.dto.UpdateDomainRequest;
import com.myvipass.domain.entity.Domain;
import com.myvipass.domain.mapper.DomainMapper;
import com.myvipass.domain.repository.DomainRepository;
import com.myvipass.membership.repository.DomainMembershipRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Domain management service.
 * 
 * <p>Handles domain CRUD operations and lifecycle management.</p>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DomainService {

    private final DomainRepository domainRepository;
    private final DomainMembershipRepository membershipRepository;
    private final DomainMapper domainMapper;

    /**
     * Create a new domain.
     * 
     * <p>Only SUPER_ADMIN can create domains.</p>
     * 
     * @param request domain details
     * @return created domain
     * @throws ValidationException if domain validation fails
     */
    @Transactional
    public DomainResponse createDomain(CreateDomainRequest request) {
        log.info("Creating domain: {} of type {}", request.getName(), request.getType());

        // Validate domain-specific fields
        validateDomainRequest(request);

        // Convert DTO to entity
        Domain domain = domainMapper.toEntity(request);

        // Save domain
        Domain savedDomain = domainRepository.save(domain);
        
        log.info("Domain created successfully: {} with ID {}", savedDomain.getName(), savedDomain.getId());
        
        DomainResponse response = domainMapper.toResponse(savedDomain);
        response.setActiveMemberCount(0L);
        
        return response;
    }

    /**
     * Get domain by ID.
     * 
     * @param domainId domain ID
     * @return domain details
     * @throws ResourceNotFoundException if domain not found
     */
    @Transactional(readOnly = true)
    public DomainResponse getDomainById(Long domainId) {
        Domain domain = domainRepository.findById(domainId)
                .orElseThrow(() -> new ResourceNotFoundException("Domain not found: " + domainId));
        
        DomainResponse response = domainMapper.toResponse(domain);
        response.setActiveMemberCount(membershipRepository.countActiveMembersByDomainId(domainId));
        
        return response;
    }

    /**
     * Get all active domains with pagination.
     * For SUPER_ADMIN, returns all domains regardless of status.
     * For other users, returns only active domains.
     * 
     * @param pageable pagination parameters
     * @return page of domains
     */
    @Transactional(readOnly = true)
    public Page<DomainResponse> getAllActiveDomains(Pageable pageable) {
        // Check if current user is SUPER_ADMIN
        boolean isSuperAdmin = SecurityContextHolder.getContext().getAuthentication()
                .getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_SUPER_ADMIN"));
        
        Page<Domain> domainPage;
        if (isSuperAdmin) {
            // Super admin sees all domains including suspended/archived
            domainPage = domainRepository.findAll(pageable);
        } else {
            // Regular users only see active domains
            domainPage = domainRepository.findAllActive(pageable);
        }
        
        return domainPage.map(domain -> {
            DomainResponse response = domainMapper.toResponse(domain);
            response.setActiveMemberCount(
                membershipRepository.countActiveMembersByDomainId(domain.getId())
            );
            return response;
        });
    }

    /**
     * Get all domains (including inactive) for super admin.
     * 
     * @return list of all domains
     */
    @Transactional(readOnly = true)
    public List<DomainResponse> getAllDomains() {
        return domainRepository.findAll().stream()
                .map(domain -> {
                    DomainResponse response = domainMapper.toResponse(domain);
                    response.setActiveMemberCount(
                        membershipRepository.countActiveMembersByDomainId(domain.getId())
                    );
                    return response;
                })
                .collect(Collectors.toList());
    }

    /**
     * Get all domains with pagination (including inactive) for super admin.
     * 
     * @param pageable pagination parameters
     * @return page of all domains
     */
    @Transactional(readOnly = true)
    public Page<DomainResponse> getAllDomainsWithPagination(Pageable pageable) {
        return domainRepository.findAll(pageable)
                .map(domain -> {
                    DomainResponse response = domainMapper.toResponse(domain);
                    response.setActiveMemberCount(
                        membershipRepository.countActiveMembersByDomainId(domain.getId())
                    );
                    return response;
                });
    }

    /**
     * Get active domains by type.
     * 
     * @param type domain type
     * @param pageable pagination parameters
     * @return page of domains
     */
    @Transactional(readOnly = true)
    public Page<DomainResponse> getDomainsByType(DomainType type, Pageable pageable) {
        return domainRepository.findActiveByType(type, pageable)
                .map(domain -> {
                    DomainResponse response = domainMapper.toResponse(domain);
                    response.setActiveMemberCount(
                        membershipRepository.countActiveMembersByDomainId(domain.getId())
                    );
                    return response;
                });
    }

    /**
     * Search domains by name.
     * 
     * @param namePattern name search pattern
     * @param pageable pagination parameters
     * @return page of matching domains
     */
    @Transactional(readOnly = true)
    public Page<DomainResponse> searchDomainsByName(String namePattern, Pageable pageable) {
        return domainRepository.searchByName(namePattern, pageable)
                .map(domain -> {
                    DomainResponse response = domainMapper.toResponse(domain);
                    response.setActiveMemberCount(
                        membershipRepository.countActiveMembersByDomainId(domain.getId())
                    );
                    return response;
                });
    }

    /**
     * Get events within date range.
     * 
     * @param startDate range start date
     * @param endDate range end date
     * @return list of event domains
     */
    @Transactional(readOnly = true)
    public List<DomainResponse> getEventsInDateRange(LocalDate startDate, LocalDate endDate) {
        return domainRepository.findEventsByDateRange(startDate, endDate).stream()
                .map(domain -> {
                    DomainResponse response = domainMapper.toResponse(domain);
                    response.setActiveMemberCount(
                        membershipRepository.countActiveMembersByDomainId(domain.getId())
                    );
                    return response;
                })
                .collect(Collectors.toList());
    }

    /**
     * Update domain details.
     * 
     * <p>SUPER_ADMIN or DOMAIN_CHIEF_ADMIN can update domains.</p>
     * 
     * @param domainId domain ID
     * @param request update details
     * @return updated domain
     * @throws ResourceNotFoundException if domain not found
     */
    @Transactional
    public DomainResponse updateDomain(Long domainId, UpdateDomainRequest request) {
        log.info("Updating domain: {}", domainId);

        Domain domain = domainRepository.findById(domainId)
                .orElseThrow(() -> new ResourceNotFoundException("Domain not found: " + domainId));

        // Validate event dates if provided
        if (domain.getType() == DomainType.EVENT) {
            validateEventDates(
                request.getEventStartDate() != null ? request.getEventStartDate() : domain.getStartDate(),
                request.getEventEndDate() != null ? request.getEventEndDate() : domain.getEndDate()
            );
        }

        // Update entity
        domainMapper.updateEntity(request, domain);

        // Save changes
        Domain updatedDomain = domainRepository.save(domain);
        
        log.info("Domain updated successfully: {}", domainId);
        
        DomainResponse response = domainMapper.toResponse(updatedDomain);
        response.setActiveMemberCount(membershipRepository.countActiveMembersByDomainId(domainId));
        
        return response;
    }

    /**
     * Suspend a domain (SUPER_ADMIN only).
     * Cannot suspend the Global System Access domain.
     * 
     * @param domainId domain ID
     */
    @Transactional
    public void suspendDomain(Long domainId) {
        log.info("Suspending domain: {}", domainId);

        Domain domain = domainRepository.findById(domainId)
                .orElseThrow(() -> new ResourceNotFoundException("Domain not found: " + domainId));

        // Prevent suspending Global System Access domain
        if ("Global System Access".equals(domain.getName())) {
            throw new ValidationException("Cannot suspend the Global System Access domain");
        }

        domain.suspend();
        domainRepository.save(domain);

        log.info("Domain suspended successfully: {}", domainId);
    }

    /**
     * Activate a domain (SUPER_ADMIN only).
     * 
     * @param domainId domain ID
     */
    @Transactional
    public void activateDomain(Long domainId) {
        log.info("Activating domain: {}", domainId);

        Domain domain = domainRepository.findById(domainId)
                .orElseThrow(() -> new ResourceNotFoundException("Domain not found: " + domainId));

        domain.activate();
        domainRepository.save(domain);

        log.info("Domain activated successfully: {}", domainId);
    }

    /**
     * Archive a domain (SUPER_ADMIN only).
     * 
     * @param domainId domain ID
     */
    @Transactional
    public void archiveDomain(Long domainId) {
        log.info("Archiving domain: {}", domainId);

        Domain domain = domainRepository.findById(domainId)
                .orElseThrow(() -> new ResourceNotFoundException("Domain not found: " + domainId));

        domain.archive();
        domainRepository.save(domain);

        log.info("Domain archived successfully: {}", domainId);
    }

    /**
     * Get domain count by type.
     * 
     * @param type domain type
     * @return count of domains
     */
    @Transactional(readOnly = true)
    public long countDomainsByType(DomainType type) {
        return domainRepository.countByType(type);
    }

    /**
     * Validate domain-specific fields based on type.
     * 
     * @param request domain creation request
     * @throws ValidationException if validation fails
     */
    private void validateDomainRequest(CreateDomainRequest request) {
        if (request.getType() == DomainType.EVENT) {
            if (request.getEventStartDate() == null || request.getEventEndDate() == null) {
                throw new ValidationException("Event domains must have start and end dates");
            }
            
            validateEventDates(request.getEventStartDate(), request.getEventEndDate());
        }
    }

    /**
     * Validate event dates.
     * 
     * @param startDate event start date
     * @param endDate event end date
     * @throws ValidationException if dates are invalid
     */
    private void validateEventDates(LocalDate startDate, LocalDate endDate) {
        if (startDate == null || endDate == null) {
            throw new ValidationException("Event start and end dates are required");
        }
        
        if (endDate.isBefore(startDate)) {
            throw new ValidationException("Event end date cannot be before start date");
        }
    }
}
