package com.myvipass.appointment.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request for checking in a visitor via QR code or SMS code.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CheckInRequest {
    
    /**
     * Base64 encoded QR payload (contains UUID + HMAC signature)
     */
    private String qrPayload;
    
    /**
     * Alternative: 6-digit SMS code for non-smartphone visitors
     */
    private String smsCode;
    
    /**
     * Optional: Security officer notes during check-in
     */
    private String securityNote;
    
    /**
     * Number of companions actually present (vs. permitted)
     */
    private Integer actualCompanions;
    
    /**
     * Number of vehicles actually present (vs. permitted)
     */
    private Integer actualVehicles;
}
