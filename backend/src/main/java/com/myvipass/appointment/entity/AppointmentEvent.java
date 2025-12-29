package com.myvipass.appointment.entity;

import com.myvipass.common.entity.DomainScopedEntity;
import com.myvipass.common.enums.AppointmentEventType;
import com.myvipass.membership.entity.DomainMembership;
import jakarta.persistence.*;
import lombok.*;

/**
 * AppointmentEvent entity - tracks all key events in appointment lifecycle.
 * 
 * <p>Provides a complete timeline of what happened to an appointment, including
 * who performed each action and when.</p>
 * 
 * <p><b>Event Types:</b></p>
 * <ul>
 *   <li><b>CREATED:</b> Appointment initially created by host</li>
 *   <li><b>UPDATED:</b> Appointment details modified</li>
 *   <li><b>CHECKED_IN:</b> Visitor checked in (ACTIVE → CURRENT)</li>
 *   <li><b>CHECKED_OUT:</b> Visitor checked out (CURRENT → USED)</li>
 *   <li><b>CANCELED:</b> Appointment canceled by host</li>
 *   <li><b>EXPIRED:</b> Appointment expired (system action)</li>
 * </ul>
 * 
 * <p><b>Example Event Timeline:</b></p>
 * <pre>
 * 2025-12-28 09:00 - CREATED by John Doe (host)
 * 2025-12-28 09:15 - UPDATED by John Doe (changed time)
 * 2025-12-28 14:30 - CHECKED_IN by Security Officer A
 * 2025-12-28 16:45 - CHECKED_OUT by Security Officer B
 * </pre>
 * 
 * <p><b>Usage:</b></p>
 * <ul>
 *   <li>Display appointment history to hosts</li>
 *   <li>Security audit trail</li>
 *   <li>Analytics on appointment patterns</li>
 *   <li>Dispute resolution</li>
 * </ul>
 */
@Entity
@Table(
    name = "appointment_event",
    indexes = {
        @Index(name = "idx_appointment_event_domain_id", columnList = "domain_id"),
        @Index(name = "idx_appointment_event_appointment_id", columnList = "appointment_id"),
        @Index(name = "idx_appointment_event_type", columnList = "event_type")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppointmentEvent extends DomainScopedEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Appointment this event relates to
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id", nullable = false)
    private Appointment appointment;

    /**
     * Type of event
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "event_type", nullable = false, length = 50)
    private AppointmentEventType eventType;

    /**
     * Who performed the action (nullable for system-triggered events like EXPIRED)
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "performed_by")
    private DomainMembership performedBy;

    /**
     * Optional human-readable context about the event
     */
    @Column(name = "event_note", columnDefinition = "TEXT")
    private String eventNote;

    /**
     * Factory method for creating event records
     */
    public static AppointmentEvent of(
        Appointment appointment,
        AppointmentEventType eventType,
        DomainMembership performedBy,
        String eventNote
    ) {
        AppointmentEvent event = new AppointmentEvent();
        event.setDomainId(appointment.getDomainId());
        event.setAppointment(appointment);
        event.setEventType(eventType);
        event.setPerformedBy(performedBy);
        event.setEventNote(eventNote);
        return event;
    }

    /**
     * Factory method for system-triggered events (no performer)
     */
    public static AppointmentEvent systemEvent(
        Appointment appointment,
        AppointmentEventType eventType,
        String eventNote
    ) {
        return of(appointment, eventType, null, eventNote);
    }
}
