package com.myvipass.membership.dto;

import com.myvipass.common.enums.Gender;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Create/Update domain user profile request DTO.
 * 
 * <p>Domain-specific user information (e.g., apartment number, department).</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DomainUserProfileRequest {

    /**
     * Premises number (for ESTATE: apartment number, for ORGANIZATION: office number)
     */
    private String premisesNumber;

    /**
     * Department name (for ORGANIZATION)
     */
    private String department;

    /**
     * Division/Unit name (for ORGANIZATION)
     */
    private String division;

    /**
     * Job title (for ORGANIZATION)
     */
    private String jobTitle;

    /**
     * National ID number (optional)
     */
    private String nationalId;

    /**
     * Date of birth (optional, format: YYYY-MM-DD)
     */
    private String dateOfBirth;

    /**
     * Gender (optional)
     */
    private Gender gender;

    /**
     * Emergency contact name (optional)
     */
    private String emergencyContactName;

    /**
     * Emergency contact phone (optional)
     */
    private String emergencyContactPhone;
}
