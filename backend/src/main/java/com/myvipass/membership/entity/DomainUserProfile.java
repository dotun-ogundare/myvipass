package com.myvipass.membership.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * DomainUserProfile entity - stores domain-specific professional information.
 * 
 * <p>This entity holds contextual information about a user within a specific domain.
 * The same account may have different profiles in different domains.</p>
 * 
 * <p><b>Use Cases:</b></p>
 * <ul>
 *   <li><b>ESTATE:</b> premises_number (apartment/unit number), location (building/block)</li>
 *   <li><b>ORGANIZATION:</b> division, position, location (office floor/building)</li>
 *   <li><b>EVENT:</b> position (speaker, organizer, attendee), location (booth number)</li>
 * </ul>
 */
@Entity
@Table(name = "domain_user_profile")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DomainUserProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Domain membership this profile belongs to
     */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "membership_id", nullable = false, unique = true)
    private DomainMembership membership;

    /**
     * Division or department within the domain
     */
    @Column(length = 255)
    private String division;

    /**
     * Physical location within the domain
     * Examples: "Building A, Floor 3", "Block C", "Booth 24"
     */
    @Column(length = 255)
    private String location;

    /**
     * Premises identifier (apartment number, office number, unit number)
     */
    @Column(name = "premises_number", length = 100)
    private String premisesNumber;

    /**
     * Position or designation within the domain
     * Examples: "Manager", "Resident", "Speaker", "Security Officer"
     */
    @Column(length = 255)
    private String position;
}
