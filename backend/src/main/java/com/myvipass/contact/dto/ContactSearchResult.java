package com.myvipass.contact.dto;

import com.myvipass.common.enums.Gender;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for contact search results.
 * Contains contact information along with relationship-specific data like nickname.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContactSearchResult {
    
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
     * Display label for autocomplete (combines name and nickname)
     */
    private String displayLabel;
}
