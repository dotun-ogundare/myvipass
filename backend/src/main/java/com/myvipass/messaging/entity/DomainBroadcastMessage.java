package com.myvipass.messaging.entity;

import com.myvipass.common.entity.DomainScopedEntity;
import com.myvipass.common.enums.BroadcastAudience;
import com.myvipass.membership.entity.DomainMembership;
import jakarta.persistence.*;
import lombok.*;

/**
 * DomainBroadcastMessage entity - chief admin announcements to domain members.
 * 
 * <p>Domain Chief Admins can send targeted broadcast messages to specific groups
 * within their domain via email.</p>
 * 
 * <p><b>Target Audiences:</b></p>
 * <ul>
 *   <li><b>SECURITY_ONLY:</b> All members with DOMAIN_SECURITY_CONTROL role</li>
 *   <li><b>ADMIN_ONLY:</b> All members with DOMAIN_ADMIN or DOMAIN_CHIEF_ADMIN roles</li>
 *   <li><b>USERS_ONLY:</b> All members with DOMAIN_USER role</li>
 *   <li><b>ALL:</b> Everyone in the domain</li>
 * </ul>
 * 
 * <p><b>Authorization:</b></p>
 * <ul>
 *   <li>Only DOMAIN_CHIEF_ADMIN can send broadcast messages</li>
 *   <li>Messages are domain-scoped (cannot cross domains)</li>
 * </ul>
 * 
 * <p><b>Delivery:</b></p>
 * <ul>
 *   <li>Messages sent via email to all matching recipients</li>
 *   <li>Recipients determined by role at time of sending</li>
 *   <li>Historical record maintained in database</li>
 * </ul>
 */
@Entity
@Table(
    name = "domain_broadcast_message",
    indexes = {
        @Index(name = "idx_broadcast_domain_id", columnList = "domain_id"),
        @Index(name = "idx_broadcast_sender_id", columnList = "sender_membership_id")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DomainBroadcastMessage extends DomainScopedEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Chief admin who sent the message
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_membership_id", nullable = false)
    private DomainMembership sender;

    /**
     * Target audience for the message
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "target_audience", nullable = false, length = 50)
    private BroadcastAudience targetAudience;

    /**
     * Message subject
     */
    @Column(nullable = false, length = 500)
    private String subject;

    /**
     * Message body
     */
    @Column(name = "message_body", nullable = false, columnDefinition = "TEXT")
    private String messageBody;
}
