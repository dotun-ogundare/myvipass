package com.myvipass.common.enums;

/**
 * Appointment lifecycle event types for audit trail.
 * 
 * <p>Tracks all significant changes to an appointment throughout its lifecycle.</p>
 */
public enum AppointmentEventType {
    
    /**
     * Appointment created by host
     */
    CREATED,
    
    /**
     * Appointment details updated
     */
    UPDATED,
    
    /**
     * Visitor checked in (ACTIVE → CURRENT)
     */
    CHECKED_IN,
    
    /**
     * Visitor checked out (CURRENT → USED)
     */
    CHECKED_OUT,
    
    /**
     * Appointment canceled by host
     */
    CANCELED,
    
    /**
     * Appointment automatically expired by system
     */
    EXPIRED
}
