package com.myvipass.appointment.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Request DTO for creating a new appointment.
 * 
 * <p>Host creates an appointment by providing visitor details and visit parameters.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateAppointmentRequest {

    // Visitor information (can be new or existing)
    @NotBlank(message = "Visitor name is required")
    @Size(max = 200, message = "Visitor name cannot exceed 200 characters")
    private String visitorName;
    
    @Email(message = "Invalid email format")
    @Size(max = 255, message = "Email cannot exceed 255 characters")
    private String visitorEmail;
    
    @Size(max = 20, message = "Phone cannot exceed 20 characters")
    private String visitorPhone;
    
    private String visitorGender; // MALE, FEMALE, OTHER
    
    // Appointment timing
    @NotNull(message = "Appointment start time is required")
    @Future(message = "Appointment must be in the future")
    private LocalDateTime appointmentStart;
    
    @NotNull(message = "Appointment end time is required")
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
    private Integer permittedCompanionCount = 0;
    
    private Boolean permitVehicle = true;
    
    @Min(value = 0, message = "Vehicle count cannot be negative")
    @Max(value = 10, message = "Maximum 10 vehicles allowed")
    private Integer expectedVehicleCount = 0;
    
    @Size(max = 500, message = "Vehicle description cannot exceed 500 characters")
    private String vehicleDescription;
    
    // Payment (for paid events)
    private Boolean isPaidEvent = false;
    
    @Size(max = 100, message = "Payment reference cannot exceed 100 characters")
    private String paymentReference;
    
    // Access method
    private Boolean useSmsCode = false;
    
    // Save visitor for future use
    private Boolean saveVisitor = true;
    
    // Nickname/casual name for the visitor (saved in account_contact relationship)
    @Size(max = 255, message = "Visitor nickname cannot exceed 255 characters")
    private String visitorNickname;
}
