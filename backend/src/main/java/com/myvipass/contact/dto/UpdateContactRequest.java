package com.myvipass.contact.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for updating a contact's information.
 * 
 * <p>Contact update rules:</p>
 * <ul>
 *   <li>Name, gender, nickname: Can be directly edited</li>
 *   <li>Email/Phone: If other accounts are linked to the contact, a new contact
 *       is created (or existing one found) and the account is re-linked</li>
 * </ul>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateContactRequest {
    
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
     * Contact's gender (MALE, FEMALE)
     */
    private String gender;
    
    /**
     * User's nickname for this contact (relationship-specific)
     */
    private String nickname;
}
