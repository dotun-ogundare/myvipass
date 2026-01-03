package com.myvipass.domain.dto;

import com.myvipass.common.enums.DomainStatus;
import jakarta.validation.constraints.Email;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/**
 * Update domain request DTO.
 * 
 * <p>Used by SUPER_ADMIN or DOMAIN_CHIEF_ADMIN to update domain details.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateDomainRequest {

    /**
     * Domain name (optional)
     */
    private String name;

    /**
     * Domain status (optional)
     */
    private DomainStatus status;

    /**
     * Administrative contact email (optional)
     */
    @Email(message = "Invalid email format")
    private String contactEmail;

    /**
     * Administrative contact phone (optional)
     */
    private String contactPhone;

    /**
     * Domain phone number (optional)
     */
    private String phone;

    /**
     * Domain information/description (optional)
     */
    private String info;

    /**
     * Chief Administrator Email (optional)
     * If changed, will reassign the domain to a new chief admin
     */
    @Email(message = "Invalid email format")
    private String chiefAdminEmail;

    /**
     * Physical address (optional)
     */
    private String address;

    /**
     * City (optional)
     */
    private String city;

    /**
     * State/Province (optional)
     */
    private String state;

    /**
     * Country (optional)
     */
    private String country;

    /**
     * Event start date (EVENT type only, optional)
     */
    private LocalDate eventStartDate;

    /**
     * Event end date (EVENT type only, optional)
     */
    private LocalDate eventEndDate;
}
