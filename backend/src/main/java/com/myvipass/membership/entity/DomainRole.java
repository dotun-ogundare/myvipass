package com.myvipass.membership.entity;

import com.myvipass.common.enums.Role;
import jakarta.persistence.*;
import lombok.*;

/**
 * DomainRole entity - assigns a role to a domain membership.
 * 
 * <p><b>CRITICAL:</b> Roles in ViPass are NEVER global. They are always scoped to
 * a specific domain membership. The same account can have different roles in
 * different domains.</p>
 * 
 * <p><b>Role Types:</b></p>
 * <ul>
 *   <li><b>SUPER_ADMIN:</b> Global system owner (can onboard domains)</li>
 *   <li><b>DOMAIN_CHIEF_ADMIN:</b> Full domain control</li>
 *   <li><b>DOMAIN_ADMIN:</b> User management within domain</li>
 *   <li><b>DOMAIN_USER:</b> Create appointments</li>
 *   <li><b>DOMAIN_SECURITY_CONTROL:</b> Verify visitors, manage access</li>
 * </ul>
 * 
 * <p><b>Example:</b></p>
 * <pre>
 * Account alice@example.com:
 *   - Domain "Estate A" → DOMAIN_CHIEF_ADMIN
 *   - Domain "Organization B" → DOMAIN_USER
 *   - Domain "Event C" → DOMAIN_SECURITY_CONTROL
 * </pre>
 */
@Entity
@Table(
    name = "domain_role",
    uniqueConstraints = @UniqueConstraint(
        name = "uq_membership_role",
        columnNames = {"membership_id", "role"}
    )
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DomainRole {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Membership this role is assigned to
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "membership_id", nullable = false)
    private DomainMembership membership;

    /**
     * Role within the domain
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private Role role;
}
