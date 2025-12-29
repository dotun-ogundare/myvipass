package com.myvipass.common.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

/**
 * Base entity for domain-scoped entities.
 * 
 * <p><b>CRITICAL:</b> All entities that belong to a specific domain MUST extend
 * this class to ensure domain isolation is properly enforced.</p>
 * 
 * <p>This class adds a mandatory {@code domain_id} field that must be included
 * in every query to prevent cross-domain data leakage.</p>
 * 
 * <p><b>Query Pattern:</b></p>
 * <pre>
 * SELECT e FROM Entity e WHERE e.domainId = :activeDomainId AND ...
 * </pre>
 * 
 * @see com.myvipass.common.security.DomainContextHolder
 */
@Getter
@Setter
@MappedSuperclass
public abstract class DomainScopedEntity extends BaseEntity {

    /**
     * Domain identifier - enforces multi-tenant isolation.
     * 
     * <p><b>MUST</b> be included in all queries accessing this entity.</p>
     */
    @Column(name = "domain_id", nullable = false, updatable = false)
    private Long domainId;
}
