package com.myvipass.appointment.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.myvipass.common.enums.AppointmentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Response after successful check-in, containing appointment details for security verification.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CheckInResponse {
    
    private Long appointmentId;
    
    // Visitor Information
    private String visitorName;
    private String visitorEmail;
    private String visitorPhone;
    private String visitorGender;
    private String identityVerificationType;
    
    // Host Information
    private String hostName;
    private String hostPosition;
    private String hostUnit;
    private String hostDepartment;
    private String hostEmail;
    private String hostPhone;
    
    // Appointment Details
    private LocalDateTime appointmentStart;
    private LocalDateTime appointmentEnd;
    private String purpose;
    private String securityNote;
    
    // Companions and Vehicles
    private Integer permittedCompanions;
    private String companionDetails;
    private Integer permittedVehicles;
    private String vehicleDetails;
    
    // Payment Info (for events)
    private Boolean isPaid;
    private Double amountPaid;
    
    // Status
    private AppointmentStatus status;
    private LocalDateTime checkedInAt;
    
    // Validation
    @JsonProperty("isValid")
    private boolean isValid;
    private String validationMessage;
}
