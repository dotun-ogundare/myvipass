package com.myvipass.membership.entity;

import com.myvipass.account.entity.Account;
import com.myvipass.common.entity.BaseEntity;
import com.myvipass.common.enums.MembershipStatus;
import com.myvipass.domain.entity.Domain;
import jakarta.persistence.*;
import lombok.*;

import java.util.HashSet;
import java.util.Set;

/**
 * DomainMembership entity - links an account to a domain.
 * 
 * <p>This is the core entity that enables multi-domain support. An account can have
 * multiple memberships, one for each domain they belong to. Each membership can have
 * different roles and status.</p>
 * 
 * <p><b>Key Concepts:</b></p>
 * <ul>
 *   <li>One account can have multiple memberships (different domains)</li>
 *   <li>Each membership is unique per account-domain combination</li>
 *   <li>Membership can be ACTIVE or SUSPENDED independently of the account</li>
 *   <li>Tracks who added this member (accountability)</li>
 *   <li>Roles are assigned to memberships, not directly to accounts</li>
 * </ul>
 * 
 * <p><b>Authorization Flow:</b></p>
 * <pre>
 * 1. User authenticates with email + password (Account level)
 * 2. User selects active domain
 * 3. System identifies the DomainMembership for that account+domain
 * 4. JWT includes membership_id and roles from DomainRole
 * 5. All requests validated against active membership
 * </pre>
 */
@Entity
@Table(
    name = "domain_membership",
    uniqueConstraints = @UniqueConstraint(
        name = "uq_account_domain",
        columnNames = {"account_id", "domain_id"}
    )
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DomainMembership extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Account that belongs to the domain
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id", nullable = false)
    private Account account;

    /**
     * Domain the account belongs to
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "domain_id", nullable = false)
    private Domain domain;

    /**
     * Membership status within this domain
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "membership_status", nullable = false, length = 50)
    @Builder.Default
    private MembershipStatus membershipStatus = MembershipStatus.ACTIVE;

    /**
     * Account that granted this membership (for accountability)
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "added_by")
    private Account addedBy;

    /**
     * Job title/position of the member within the domain
     */
    @Column(name = "membership_position", length = 100)
    private String membershipPosition;

    /**
     * Department/unit of the member within the domain
     */
    @Column(name = "membership_unit", length = 100)
    private String membershipUnit;

    /**
     * Roles assigned to this membership
     */
    @OneToMany(mappedBy = "membership", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private Set<DomainRole> roles = new HashSet<>();

    /**
     * Domain-specific user profile (optional)
     */
    @OneToOne(mappedBy = "membership", cascade = CascadeType.ALL, orphanRemoval = true)
    private DomainUserProfile userProfile;

    /**
     * Activates the membership
     */
    public void activate() {
        this.membershipStatus = MembershipStatus.ACTIVE;
    }

    /**
     * Suspends the membership
     */
    public void suspend() {
        this.membershipStatus = MembershipStatus.SUSPENDED;
    }

    /**
     * Checks if membership is currently active
     */
    public boolean isActive() {
        return this.membershipStatus == MembershipStatus.ACTIVE;
    }

    /**
     * Gets the domain ID (for domain context validation)
     */
    public Long getDomainId() {
        return this.domain != null ? this.domain.getId() : null;
    }

    /**
     * Gets the account ID
     */
    public Long getAccountId() {
        return this.account != null ? this.account.getId() : null;
    }

    /**
     * Adds a role to this membership
     */
    public void addRole(DomainRole role) {
        this.roles.add(role);
        role.setMembership(this);
    }

    /**
     * Removes a role from this membership
     */
    public void removeRole(DomainRole role) {
        this.roles.remove(role);
        role.setMembership(null);
    }
}
