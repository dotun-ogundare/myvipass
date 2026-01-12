package com.myvipass.appointment.dto;

import com.myvipass.common.enums.AppointmentEventType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Response DTO for appointment events.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppointmentEventResponse {
    
    private Long id;
    private AppointmentEventType eventType;
    private String performedBy;  // Name of the user who performed the action
    private String eventNote;
    private LocalDateTime createdAt;
}
