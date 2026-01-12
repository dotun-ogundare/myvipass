package com.myvipass.appointment.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Request DTO for updating an existing appointment.
 * 
 * <p>Host can update appointment details before visitor checks in.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateAppointmentRequest {

    // Appointment timing
    @Future(message = "Appointment must be in the future")
    private LocalDateTime appointmentStart;
    
    private LocalDateTime appointmentEnd;
    
    // Visit details
    @Size(max = 1000, message = "Purpose cannot exceed 1000 characters")
    private String purpose;
    
    @Size(max = 500, message = "Security note cannot exceed 500 characters")
    private String securityNote;
    
    @Size(max = 500, message = "Visitor note cannot exceed 500 characters")
    private String visitorNote;
    
    @Size(max = 100, message = "Identity means cannot exceed 100 characters")
    private String identityMeans;
    
    // Companions and vehicles
    @Min(value = 0, message = "Companion count cannot be negative")
    @Max(value = 20, message = "Maximum 20 companions allowed")
    private Integer permittedCompanionCount;
    
    private Boolean permitVehicle;
    
    @Min(value = 0, message = "Vehicle count cannot be negative")
    @Max(value = 10, message = "Maximum 10 vehicles allowed")
    private Integer expectedVehicleCount;
    
    @Size(max = 500, message = "Vehicle description cannot exceed 500 characters")
    private String vehicleDescription;
    
    // Payment reference (for paid events)
    @Size(max = 100, message = "Payment reference cannot exceed 100 characters")
    private String paymentReference;
}
