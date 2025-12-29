package com.myvipass.access.entity;

import com.myvipass.appointment.entity.Appointment;
import com.myvipass.common.enums.CheckoutMode;
import com.myvipass.membership.entity.DomainMembership;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * AccessSession entity - tracks visitor check-in and check-out events.
 * 
 * <p>Each appointment can have one access session tracking when the visitor
 * entered and exited the premises, and which security personnel handled the access.</p>
 * 
 * <p><b>Check-In Flow:</b></p>
 * <ol>
 *   <li>Security scans visitor's QR or SMS code</li>
 *   <li>System validates appointment (ACTIVE status, within time window, not blacklisted)</li>
 *   <li>AccessSession created with check_in_time and check_in_by</li>
 *   <li>Appointment status transitions to CURRENT</li>
 * </ol>
 * 
 * <p><b>Check-Out Flow:</b></p>
 * <ol>
 *   <li>Visitor scans code OR security manually initiates checkout</li>
 *   <li>check_out_time and check_out_by recorded</li>
 *   <li>checkout_mode set (NORMAL or MANUAL)</li>
 *   <li>Appointment status transitions to USED</li>
 * </ol>
 * 
 * <p><b>Checkout Modes:</b></p>
 * <ul>
 *   <li><b>NORMAL:</b> Visitor scanned their code to check out</li>
 *   <li><b>MANUAL:</b> Security officer manually checked out the visitor</li>
 * </ul>
 */
@Entity
@Table(
    name = "access_session",
    indexes = {
        @Index(name = "idx_access_session_appointment_id", columnList = "appointment_id"),
        @Index(name = "idx_access_session_check_in_time", columnList = "check_in_time"),
        @Index(name = "idx_access_session_check_in_by", columnList = "check_in_by")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AccessSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Appointment being accessed
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id", nullable = false)
    private Appointment appointment;

    /**
     * When visitor entered premises
     */
    @Column(name = "check_in_time", nullable = false)
    private LocalDateTime checkInTime;

    /**
     * When visitor exited premises (null if still on premises)
     */
    @Column(name = "check_out_time")
    private LocalDateTime checkOutTime;

    /**
     * Security personnel who granted entry
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "check_in_by", nullable = false)
    private DomainMembership checkInBy;

    /**
     * Security personnel who recorded exit (null if not yet checked out)
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "check_out_by")
    private DomainMembership checkOutBy;

    /**
     * How checkout was performed (NORMAL or MANUAL)
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "checkout_mode", length = 50)
    private CheckoutMode checkoutMode;

    /**
     * Timestamp when record was created
     */
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    /**
     * Records checkout with normal mode (visitor scanned code)
     */
    public void recordNormalCheckout(DomainMembership securityOfficer) {
        this.checkOutTime = LocalDateTime.now();
        this.checkOutBy = securityOfficer;
        this.checkoutMode = CheckoutMode.NORMAL;
    }

    /**
     * Records manual checkout (security officer initiated)
     */
    public void recordManualCheckout(DomainMembership securityOfficer) {
        this.checkOutTime = LocalDateTime.now();
        this.checkOutBy = securityOfficer;
        this.checkoutMode = CheckoutMode.MANUAL;
    }

    /**
     * Checks if visitor is still on premises
     */
    public boolean isActive() {
        return this.checkOutTime == null;
    }

    /**
     * Gets duration of visit in minutes (null if still on premises)
     */
    public Long getVisitDurationMinutes() {
        if (this.checkOutTime == null) {
            return null;
        }
        return java.time.Duration.between(this.checkInTime, this.checkOutTime).toMinutes();
    }
}
