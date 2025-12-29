package com.myvipass.visitor.entity;

import com.myvipass.common.entity.DomainScopedEntity;
import com.myvipass.common.enums.Gender;
import jakarta.persistence.*;
import lombok.*;

/**
 * Visitor entity - represents a visitor within a domain.
 * 
 * <p><b>CRITICAL Domain Isolation:</b> Visitors are domain-scoped. The same real
 * person can exist as different visitor records in different domains. This ensures
 * complete tenant isolation and prevents cross-domain data leakage.</p>
 * 
 * <p><b>Example:</b></p>
 * <pre>
 * John Doe visiting:
 *   - Estate A → Visitor ID 123 in Domain 1
 *   - Organization B → Visitor ID 456 in Domain 2
 * 
 * These are separate records with potentially different contact details,
 * blacklist status, etc.
 * </pre>
 * 
 * <p><b>Blacklisting:</b></p>
 * <ul>
 *   <li>Only DOMAIN_CHIEF_ADMIN can blacklist visitors</li>
 *   <li>Blacklisting is domain-specific (not global)</li>
 *   <li>Blacklisted visitors cannot have new appointments created</li>
 *   <li>Existing appointments are not automatically canceled</li>
 * </ul>
 * 
 * @see com.myvipass.common.entity.DomainScopedEntity
 */
@Entity
@Table(
    name = "visitor",
    indexes = {
        @Index(name = "idx_visitor_domain_id", columnList = "domain_id"),
        @Index(name = "idx_visitor_email", columnList = "email"),
        @Index(name = "idx_visitor_phone", columnList = "phone"),
        @Index(name = "idx_visitor_domain_blacklisted", columnList = "domain_id, is_blacklisted")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Visitor extends DomainScopedEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Visitor's full name
     */
    @Column(name = "full_name", nullable = false)
    private String fullName;

    /**
     * Visitor's email address (optional)
     */
    @Column(length = 255)
    private String email;

    /**
     * Visitor's phone number (optional)
     */
    @Column(length = 50)
    private String phone;

    /**
     * Gender (optional)
     */
    @Enumerated(EnumType.STRING)
    @Column(length = 50)
    private Gender gender;

    /**
     * Whether visitor is blacklisted in this domain
     */
    @Column(name = "is_blacklisted", nullable = false)
    @Builder.Default
    private Boolean isBlacklisted = false;

    /**
     * Blacklists the visitor (prevents new appointments)
     */
    public void blacklist() {
        this.isBlacklisted = true;
    }

    /**
     * Removes visitor from blacklist
     */
    public void removeFromBlacklist() {
        this.isBlacklisted = false;
    }

    /**
     * Checks if visitor is currently blacklisted
     */
    public boolean isBlacklisted() {
        return Boolean.TRUE.equals(this.isBlacklisted);
    }
}
