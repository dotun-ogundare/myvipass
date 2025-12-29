package com.myvipass.common.enums;

/**
 * Appointment lifecycle status.
 * 
 * <p>Status Transition Flow:</p>
 * <pre>
 * ACTIVE → CURRENT → USED (normal flow)
 * ACTIVE → CANCELED (host cancels)
 * ACTIVE → EXPIRED (time window passed without use)
 * CURRENT → USED (visitor checks out)
 * </pre>
 * 
 * <p><b>Business Rules:</b></p>
 * <ul>
 *   <li>Only ACTIVE appointments can transition to CURRENT (check-in)</li>
 *   <li>Only CURRENT appointments can transition to USED (check-out)</li>
 *   <li>CANCELED and EXPIRED appointments cannot be used</li>
 *   <li>System automatically expires appointments after appointment_end time</li>
 * </ul>
 */
public enum AppointmentStatus {
    
    /**
     * Appointment created and valid, visitor has not yet arrived
     */
    ACTIVE,
    
    /**
     * Visitor currently on premises (checked in but not checked out)
     */
    CURRENT,
    
    /**
     * Appointment canceled by host before visitor arrival
     */
    CANCELED,
    
    /**
     * Appointment time window elapsed without being used
     */
    EXPIRED,
    
    /**
     * Visitor successfully checked out (completed visit)
     */
    USED
}
