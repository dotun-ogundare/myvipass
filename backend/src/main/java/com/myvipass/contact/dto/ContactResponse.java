package com.myvipass.contact.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for contact details response.
 * Includes both contact information and relationship-specific data.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContactResponse {
    
    /**
     * Contact ID
     */
    private Long id;
    
    /**
     * Contact's full name
     */
    private String contactName;
    
    /**
     * Contact's email address
     */
    private String email;
    
    /**
     * Contact's phone number
     */
    private String phone;
    
    /**
     * Contact's gender
     */
    private String gender;
    
    /**
     * User's nickname for this contact (relationship-specific)
     */
    private String nickname;
    
    /**
     * Number of accounts linked to this contact
     */
    private Long linkedAccountsCount;
    
    /**
     * When the relationship was created
     */
    private LocalDateTime linkedAt;
    
    /**
     * When the contact was created
     */
    private LocalDateTime createdAt;
}
