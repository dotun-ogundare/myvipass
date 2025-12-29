package com.myvipass.common.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

/**
 * Base entity class for all database entities with audit timestamps.
 * 
 * <p>Provides automatic tracking of creation and last modification times using
 * Spring Data JPA auditing.</p>
 * 
 * <p><b>Usage:</b> All entity classes should extend this base class to inherit
 * standardized audit fields.</p>
 * 
 * <p><b>Note:</b> Requires {@code @EnableJpaAuditing} on the main application class.</p>
 */
@Getter
@Setter
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
public abstract class BaseEntity {

    /**
     * Timestamp when the entity was created.
     * Automatically set by JPA auditing on first persist.
     */
    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * Timestamp when the entity was last modified.
     * Automatically updated by JPA auditing on each merge.
     */
    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
