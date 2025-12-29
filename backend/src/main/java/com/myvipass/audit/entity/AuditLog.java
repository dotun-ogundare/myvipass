package com.myvipass.audit.entity;

import com.myvipass.membership.entity.DomainMembership;
import io.hypersistence.utils.hibernate.type.json.JsonBinaryType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Type;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * AuditLog entity - complete audit trail of sensitive operations.
 * 
 * <p>Provides comprehensive tracking of all significant actions in the system,
 * answering questions like:</p>
 * <ul>
 *   <li>Who added whom to a domain?</li>
 *   <li>Who granted access to a visitor?</li>
 *   <li>Who raised an alarm?</li>
 *   <li>Who checked in/out a visitor?</li>
 *   <li>Who blacklisted a visitor?</li>
 *   <li>Who created/canceled an appointment?</li>
 * </ul>
 * 
 * <p><b>Audit Record Structure:</b></p>
 * <ul>
 *   <li><b>domain_id:</b> Context of the action (nullable for global actions)</li>
 *   <li><b>actor_membership_id:</b> Who performed the action</li>
 *   <li><b>action:</b> What was done (e.g., "CREATE_APPOINTMENT", "BLACKLIST_VISITOR")</li>
 *   <li><b>entity_type:</b> Type of entity affected (e.g., "Appointment", "Visitor")</li>
 *   <li><b>entity_id:</b> ID of the affected entity</li>
 *   <li><b>metadata:</b> Additional context as JSON</li>
 * </ul>
 * 
 * <p><b>Example Audit Records:</b></p>
 * <pre>
 * Action: CREATE_APPOINTMENT
 * Actor: John Doe (membership #123)
 * Entity: Appointment #456
 * Metadata: {"visitor_id": 789, "appointment_start": "2025-12-28T10:00:00"}
 * 
 * Action: BLACKLIST_VISITOR
 * Actor: Jane Smith (membership #234)
 * Entity: Visitor #567
 * Metadata: {"reason": "Security threat", "notified_users": ["host_id_345"]}
 * </pre>
 */
@Entity
@Table(
    name = "audit_log",
    indexes = {
        @Index(name = "idx_audit_domain_id", columnList = "domain_id"),
        @Index(name = "idx_audit_actor_id", columnList = "actor_membership_id"),
        @Index(name = "idx_audit_entity_type", columnList = "entity_type"),
        @Index(name = "idx_audit_entity_id", columnList = "entity_id"),
        @Index(name = "idx_audit_created_at", columnList = "created_at")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Domain context (nullable for global actions like domain creation)
     */
    @Column(name = "domain_id")
    private Long domainId;

    /**
     * Domain membership performing the action (nullable for system actions)
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "actor_membership_id")
    private DomainMembership actor;

    /**
     * Description of the action performed
     * Examples: "CREATE_APPOINTMENT", "CHECK_IN_VISITOR", "BLACKLIST_VISITOR"
     */
    @Column(nullable = false)
    private String action;

    /**
     * Type of entity affected
     * Examples: "Appointment", "Visitor", "DomainMembership"
     */
    @Column(name = "entity_type", nullable = false, length = 100)
    private String entityType;

    /**
     * ID of the affected entity
     */
    @Column(name = "entity_id")
    private Long entityId;

    /**
     * Additional contextual data as JSON
     * Stored as PostgreSQL JSONB for efficient querying
     */
    @Column(columnDefinition = "jsonb")
    private String metadata;

    /**
     * When action occurred
     */
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    /**
     * Factory method for creating audit log entries
     */
    public static AuditLog of(
        Long domainId,
        DomainMembership actor,
        String action,
        String entityType,
        Long entityId,
        String metadata
    ) {
        return AuditLog.builder()
            .domainId(domainId)
            .actor(actor)
            .action(action)
            .entityType(entityType)
            .entityId(entityId)
            .metadata(metadata)
            .build();
    }
}
