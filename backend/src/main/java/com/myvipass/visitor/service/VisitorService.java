package com.myvipass.visitor.service;

import com.myvipass.common.exception.ResourceNotFoundException;
import com.myvipass.common.security.DomainContextHolder;
import com.myvipass.visitor.entity.Visitor;
import com.myvipass.visitor.repository.VisitorRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service for managing visitors.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class VisitorService {

    private final VisitorRepository visitorRepository;

    /**
     * Find visitor by ID (domain-scoped).
     */
    @Transactional(readOnly = true)
    public Visitor findById(Long id) {
        Long domainId = DomainContextHolder.getActiveDomainId();
        return visitorRepository.findByIdAndDomainId(id, domainId)
            .orElseThrow(() -> ResourceNotFoundException.of("Visitor", id));
    }

    /**
     * Find or create visitor by email.
     */
    @Transactional
    public Visitor findOrCreateVisitor(String fullName, String email, String phone, String genderStr) {
        Long domainId = DomainContextHolder.getActiveDomainId();
        
        // Try to find by email first
        if (email != null && !email.isBlank()) {
            var existingVisitor = visitorRepository.findByEmailAndDomainId(email, domainId);
            if (existingVisitor.isPresent()) {
                return existingVisitor.get();
            }
        }
        
        // Try to find by phone
        if (phone != null && !phone.isBlank()) {
            var existingVisitor = visitorRepository.findByPhoneAndDomainId(phone, domainId);
            if (existingVisitor.isPresent()) {
                return existingVisitor.get();
            }
        }
        
        // Parse gender
        com.myvipass.common.enums.Gender gender = null;
        if (genderStr != null && !genderStr.isBlank()) {
            try {
                gender = com.myvipass.common.enums.Gender.valueOf(genderStr.toUpperCase());
            } catch (IllegalArgumentException e) {
                // Invalid gender, leave as null
            }
        }
        
        // Create new visitor
        Visitor visitor = Visitor.builder()
            .fullName(fullName)
            .email(email)
            .phone(phone)
            .gender(gender)
            .isBlacklisted(false)
            .build();
        
        visitor.setDomainId(domainId);
        
        return visitorRepository.save(visitor);
    }

    /**
     * Check if visitor is blacklisted.
     */
    @Transactional(readOnly = true)
    public boolean isBlacklisted(Long visitorId) {
        Visitor visitor = findById(visitorId);
        return visitor.getIsBlacklisted();
    }

    /**
     * Blacklist a visitor.
     */
    @Transactional
    public void blacklistVisitor(Long visitorId) {
        Visitor visitor = findById(visitorId);
        visitor.blacklist();
        visitorRepository.save(visitor);
        log.info("Visitor {} blacklisted in domain {}", visitorId, DomainContextHolder.getActiveDomainId());
    }

    /**
     * Remove visitor from blacklist.
     */
    @Transactional
    public void removeFromBlacklist(Long visitorId) {
        Visitor visitor = findById(visitorId);
        visitor.removeFromBlacklist();
        visitorRepository.save(visitor);
        log.info("Visitor {} removed from blacklist in domain {}", visitorId, DomainContextHolder.getActiveDomainId());
    }

    /**
     * Get all visitors in domain (paginated).
     */
    @Transactional(readOnly = true)
    public Page<Visitor> getAllVisitors(Pageable pageable) {
        Long domainId = DomainContextHolder.getActiveDomainId();
        return visitorRepository.findByDomainId(domainId, pageable);
    }

    /**
     * Search visitors.
     */
    @Transactional(readOnly = true)
    public Page<Visitor> searchVisitors(String search, Pageable pageable) {
        Long domainId = DomainContextHolder.getActiveDomainId();
        return visitorRepository.searchVisitors(domainId, search, pageable);
    }

    /**
     * Get blacklisted visitors.
     */
    @Transactional(readOnly = true)
    public Page<Visitor> getBlacklistedVisitors(Pageable pageable) {
        Long domainId = DomainContextHolder.getActiveDomainId();
        return visitorRepository.findBlacklistedVisitors(domainId, pageable);
    }
}
