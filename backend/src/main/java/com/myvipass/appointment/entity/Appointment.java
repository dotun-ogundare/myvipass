package com.myvipass.appointment.entity;

import com.myvipass.common.entity.DomainScopedEntity;
import com.myvipass.common.enums.AppointmentStatus;
import com.myvipass.membership.entity.DomainMembership;
import com.myvipass.visitor.entity.Visitor;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Appointment entity - represents a scheduled visit.
 * 
 * <p>Appointments are the core business entity in ViPass. They represent a host's
 * invitation for a visitor to access the domain during a specific time window.</p>
 * 
 * <p><b>Appointment Lifecycle:</b></p>
 * <pre>
 * ACTIVE (created) 
 *   ↓ (visitor scans QR/SMS code to enter)
 * CURRENT (on premises)
 *   ↓ (visitor checks out)
 * USED (completed)
 * 
 * Alternative flows:
 * ACTIVE → CANCELED (host cancels)
 * ACTIVE → EXPIRED (time window passed)
 * </pre>
 * 
 * <p><b>Access Methods:</b></p>
 * <ul>
 *   <li><b>QR Code:</b> Encrypted UUID with server-side HMAC signature</li>
 *   <li><b>SMS Code:</b> Plain text code for non-smartphone users</li>
 *   <li><b>Google Wallet:</b> QR code can be added to Google Wallet</li>
 * </ul>
 * 
 * <p><b>Companions & Vehicles:</b></p>
 * <ul>
 *   <li>Only primary visitor identity is captured</li>
 *   <li>Companion count specified but identities not stored</li>
 *   <li>Vehicle entry permitted by default</li>
 *   <li>Security validates actual count against permitted count</li>
 * </ul>
 * 
 * @see com.myvipass.common.entity.DomainScopedEntity
 * @see AppointmentStatus
 */
@Entity
@Table(
    name = "appointment",
    indexes = {
        @Index(name = "idx_appointment_domain_id", columnList = "domain_id"),
        @Index(name = "idx_appointment_host_id", columnList = "host_membership_id"),
        @Index(name = "idx_appointment_visitor_id", columnList = "visitor_id"),
        @Index(name = "idx_appointment_status", columnList = "status"),
        @Index(name = "idx_appointment_qr_uuid", columnList = "qr_uuid_encrypted"),
        @Index(name = "idx_appointment_domain_status", columnList = "domain_id, status")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Appointment extends DomainScopedEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Host (DOMAIN_USER) who created the appointment
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "host_membership_id", nullable = false)
    private DomainMembership host;

    /**
     * Visitor being invited
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "visitor_id", nullable = false)
    private Visitor visitor;

    /**
     * Appointment start time
     */
    @Column(name = "appointment_start", nullable = false)
    private LocalDateTime appointmentStart;

    /**
     * Appointment end time
     */
    @Column(name = "appointment_end", nullable = false)
    private LocalDateTime appointmentEnd;

    /**
     * Purpose of visit
     */
    @Column(columnDefinition = "TEXT")
    private String purpose;

    /**
     * Notes visible to security personnel
     */
    @Column(name = "security_note", columnDefinition = "TEXT")
    private String securityNote;

    /**
     * Notes for the visitor
     */
    @Column(name = "visitor_note", columnDefinition = "TEXT")
    private String visitorNote;

    /**
     * Expected means of identification
     * Examples: "National ID", "Passport", "Driver's License", "Company Badge"
     */
    @Column(name = "identity_means")
    private String identityMeans;

    /**
     * Number of companions allowed (default 0)
     */
    @Column(name = "permitted_companion_count", nullable = false)
    @Builder.Default
    private Integer permittedCompanionCount = 0;

    /**
     * Whether visitor is permitted to bring a vehicle
     */
    @Column(name = "permit_vehicle", nullable = false)
    @Builder.Default
    private Boolean permitVehicle = true;

    /**
     * Expected number of vehicles
     */
    @Column(name = "expected_vehicle_count", nullable = false)
    @Builder.Default
    private Integer expectedVehicleCount = 0;

    /**
     * Description of expected vehicle(s)
     * Examples: "Black Toyota Camry, Plate ABC-123"
     */
    @Column(name = "vehicle_description", columnDefinition = "TEXT")
    private String vehicleDescription;

    /**
     * Whether this is a paid event appointment
     */
    @Column(name = "is_paid_event", nullable = false)
    @Builder.Default
    private Boolean isPaidEvent = false;

    /**
     * Payment reference (for paid events)
     */
    @Column(name = "payment_reference")
    private String paymentReference;

    /**
     * Whether SMS code authentication is enabled
     */
    @Column(name = "use_sms_code", nullable = false)
    @Builder.Default
    private Boolean useSmsCode = false;

    /**
     * Plain text SMS code (for non-smartphone users)
     */
    @Column(name = "sms_code", length = 20)
    private String smsCode;

    /**
     * Encrypted QR UUID with HMAC signature
     * Format: BASE64(appointment_uuid + "." + HMAC(signature))
     */
    @Column(name = "qr_uuid_encrypted", nullable = false, length = 500)
    private String qrUuidEncrypted;

    /**
     * Appointment status
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    @Builder.Default
    private AppointmentStatus status = AppointmentStatus.ACTIVE;

    /**
     * Transitions appointment to CURRENT status (check-in)
     */
    public void checkIn() {
        if (this.status != AppointmentStatus.ACTIVE) {
            throw new IllegalStateException(
                "Can only check in ACTIVE appointments. Current status: " + this.status
            );
        }
        this.status = AppointmentStatus.CURRENT;
    }

    /**
     * Transitions appointment to USED status (check-out)
     */
    public void checkOut() {
        if (this.status != AppointmentStatus.CURRENT) {
            throw new IllegalStateException(
                "Can only check out CURRENT appointments. Current status: " + this.status
            );
        }
        this.status = AppointmentStatus.USED;
    }

    /**
     * Cancels the appointment
     */
    public void cancel() {
        if (this.status != AppointmentStatus.ACTIVE) {
            throw new IllegalStateException(
                "Can only cancel ACTIVE appointments. Current status: " + this.status
            );
        }
        this.status = AppointmentStatus.CANCELED;
    }

    /**
     * Marks appointment as expired
     */
    public void expire() {
        if (this.status != AppointmentStatus.ACTIVE) {
            throw new IllegalStateException(
                "Can only expire ACTIVE appointments. Current status: " + this.status
            );
        }
        this.status = AppointmentStatus.EXPIRED;
    }

    /**
     * Checks if appointment is currently active
     */
    public boolean isActive() {
        return this.status == AppointmentStatus.ACTIVE;
    }

    /**
     * Checks if visitor is currently on premises
     */
    public boolean isCurrent() {
        return this.status == AppointmentStatus.CURRENT;
    }

    /**
     * Checks if appointment can be used for entry
     */
    public boolean canBeUsed() {
        return this.status == AppointmentStatus.ACTIVE && 
               LocalDateTime.now().isBefore(this.appointmentEnd);
    }
}
