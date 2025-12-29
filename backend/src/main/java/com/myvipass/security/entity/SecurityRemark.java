package com.myvipass.security.entity;

import com.myvipass.appointment.entity.Appointment;
import com.myvipass.common.enums.Conduct;
import com.myvipass.membership.entity.DomainMembership;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * SecurityRemark entity - records security observations and conduct assessments.
 * 
 * <p>Security personnel can assess visitor behavior and add remarks during or after
 * their visit. Remarks can be shared with the host or kept private to security.</p>
 * 
 * <p><b>Conduct Assessment Levels:</b></p>
 * <ul>
 *   <li><b>NORMAL:</b> Standard behavior
 *     <ul>
 *       <li>Remark optional</li>
 *       <li>Can choose to share with host</li>
 *       <li>No escalation</li>
 *     </ul>
 *   </li>
 *   <li><b>BAD:</b> Concerning behavior
 *     <ul>
 *       <li>Remark optional</li>
 *       <li>Can choose to share with host</li>
 *       <li>If shared, host receives email notification</li>
 *     </ul>
 *   </li>
 *   <li><b>ALARM:</b> Serious security incident
 *     <ul>
 *       <li>Remark MANDATORY</li>
 *       <li>Domain Chief Admin automatically notified</li>
 *       <li>Visible only to Chief Admin and Security</li>
 *       <li>NOT shared with host (security-only)</li>
 *     </ul>
 *   </li>
 * </ul>
 * 
 * <p><b>Sharing Rules:</b></p>
 * <ul>
 *   <li>Only NORMAL and BAD remarks can be shared with host</li>
 *   <li>ALARM remarks are always security-only</li>
 *   <li>When shared, host receives email with remark details</li>
 * </ul>
 */
@Entity
@Table(
    name = "security_remark",
    indexes = {
        @Index(name = "idx_security_remark_appointment_id", columnList = "appointment_id"),
        @Index(name = "idx_security_remark_conduct", columnList = "conduct"),
        @Index(name = "idx_security_remark_created_by", columnList = "created_by")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SecurityRemark {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Appointment this remark relates to
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id", nullable = false)
    private Appointment appointment;

    /**
     * Conduct assessment (NORMAL, BAD, ALARM)
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private Conduct conduct;

    /**
     * Detailed explanation (mandatory for ALARM, optional for others)
     */
    @Column(columnDefinition = "TEXT")
    private String remark;

    /**
     * Whether remark is shared with the host
     * ALARM remarks are always false (security-only)
     */
    @Column(name = "share_with_host", nullable = false)
    @Builder.Default
    private Boolean shareWithHost = false;

    /**
     * Security officer who created the remark
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    private DomainMembership createdBy;

    /**
     * When remark was created
     */
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        
        // Enforce business rules
        validateRemarkRules();
    }

    /**
     * Validates business rules for remarks
     */
    private void validateRemarkRules() {
        // ALARM must have a remark
        if (this.conduct == Conduct.ALARM) {
            if (this.remark == null || this.remark.trim().isEmpty()) {
                throw new IllegalStateException("Remark is mandatory for ALARM conduct");
            }
            // ALARM remarks cannot be shared with host
            this.shareWithHost = false;
        }
    }

    /**
     * Checks if this is an alarm
     */
    public boolean isAlarm() {
        return this.conduct == Conduct.ALARM;
    }

    /**
     * Checks if remark should trigger host notification
     */
    public boolean shouldNotifyHost() {
        return Boolean.TRUE.equals(this.shareWithHost) && this.conduct != Conduct.ALARM;
    }
}
