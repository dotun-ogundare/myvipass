package com.myvipass.appointment.dto;

import com.myvipass.common.enums.AppointmentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Appointment response DTO.
 * 
 * <p>Contains all appointment details returned to clients.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppointmentResponse {

    private Long id;
    private Long domainId;
    private String domainName;
    private String domainLogoUrl;
    
    // Host information
    private Long hostMembershipId;
    private String hostName;
    private String hostEmail;
    private String hostPhone;
    private String hostPosition;
    private String hostLocation;
    
    // Visitor information
    private Long visitorId;
    private String visitorName;
    private String visitorEmail;
    private String visitorPhone;
    private String visitorGender;
    
    // Appointment details
    private LocalDateTime appointmentStart;
    private LocalDateTime appointmentEnd;
    private String purpose;
    private String securityNote;
    private String visitorNote;
    private String identityMeans;
    
    // Companion and vehicle details
    private Integer permittedCompanionCount;
    private Boolean permitVehicle;
    private Integer expectedVehicleCount;
    private String vehicleDescription;
    
    // Payment (for events)
    private Boolean isPaidEvent;
    private String paymentReference;
    
    // Access codes
    private Boolean useSmsCode;
    private String smsCode; // Only returned to host
    private String qrUuidEncrypted; // Only returned to host
    
    // Status
    private AppointmentStatus status;
    
    // Timestamps
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
