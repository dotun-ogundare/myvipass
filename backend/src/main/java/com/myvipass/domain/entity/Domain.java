package com.myvipass.domain.entity;

import com.myvipass.common.entity.BaseEntity;
import com.myvipass.common.enums.DomainStatus;
import com.myvipass.common.enums.DomainType;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

/**
 * Domain entity - represents a tenant in the ViPass system.
 * 
 * <p>A domain is the fundamental unit of isolation in ViPass. Each domain represents
 * exactly one tenant and can be of type Estate, Organization, or Event.</p>
 * 
 * <p><b>Domain Types:</b></p>
 * <ul>
 *   <li><b>ESTATE:</b> Residential or commercial property</li>
 *   <li><b>ORGANIZATION:</b> Corporate entity or institution</li>
 *   <li><b>EVENT:</b> Time-bound gathering (uses start_date and end_date)</li>
 * </ul>
 * 
 * <p><b>Domain Status:</b></p>
 * <ul>
 *   <li><b>ACTIVE:</b> Fully operational</li>
 *   <li><b>SUSPENDED:</b> Temporarily disabled</li>
 *   <li><b>ARCHIVED:</b> Permanently closed (read-only)</li>
 * </ul>
 * 
 * <p><b>CRITICAL:</b> Every data access operation in ViPass must filter by domain_id
 * to enforce multi-tenant isolation.</p>
 */
@Entity
@Table(name = "domain")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Domain extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Official name of the domain
     */
    @Column(nullable = false)
    private String name;

    /**
     * Domain type (ESTATE, ORGANIZATION, EVENT)
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private DomainType type;

    /**
     * Physical address
     */
    @Column(columnDefinition = "TEXT")
    private String address;

    /**
     * Contact phone number
     */
    @Column(length = 50)
    private String phone;

    /**
     * Descriptive information about the domain
     */
    @Column(columnDefinition = "TEXT")
    private String info;

    /**
     * City
     */
    @Column(length = 100)
    private String city;

    /**
     * State
     */
    @Column(length = 100)
    private String state;

    /**
     * Country
     */
    @Column(length = 100)
    private String country;

    /**
     * URL to domain logo
     */
    @Column(name = "logo_url", length = 500)
    private String logoUrl;

    /**
     * Operational status
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "domain_status", nullable = false, length = 50)
    @Builder.Default
    private DomainStatus domainStatus = DomainStatus.ACTIVE;

    /**
     * Start date (primarily for EVENT domains)
     */
    @Column(name = "start_date")
    private LocalDate startDate;

    /**
     * End date (primarily for EVENT domains)
     */
    @Column(name = "end_date")
    private LocalDate endDate;

    /**
     * Activates the domain
     */
    public void activate() {
        this.domainStatus = DomainStatus.ACTIVE;
    }

    /**
     * Suspends the domain
     */
    public void suspend() {
        this.domainStatus = DomainStatus.SUSPENDED;
    }

    /**
     * Archives the domain
     */
    public void archive() {
        this.domainStatus = DomainStatus.ARCHIVED;
    }

    /**
     * Checks if domain is currently active
     */
    public boolean isActive() {
        return this.domainStatus == DomainStatus.ACTIVE;
    }

    /**
     * Checks if domain is an event type
     */
    public boolean isEvent() {
        return this.type == DomainType.EVENT;
    }
}
