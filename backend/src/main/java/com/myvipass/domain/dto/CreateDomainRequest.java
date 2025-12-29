package com.myvipass.domain.dto;

import com.myvipass.common.enums.DomainType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/**
 * Create domain request DTO.
 * 
 * <p>Used by SUPER_ADMIN to create new domains.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateDomainRequest {

    /**
     * Domain name
     */
    @NotBlank(message = "Domain name is required")
    private String name;

    /**
     * Domain type (ESTATE, ORGANIZATION, EVENT)
     */
    @NotNull(message = "Domain type is required")
    private DomainType type;

    /**
     * Administrative contact email
     */
    @NotBlank(message = "Contact email is required")
    @Email(message = "Invalid email format")
    private String contactEmail;

    /**
     * Administrative contact phone
     */
    private String contactPhone;

    /**
     * Physical address
     */
    private String address;

    /**
     * City
     */
    private String city;

    /**
     * State/Province
     */
    private String state;

    /**
     * Country
     */
    private String country;

    /**
     * Event start date (required for EVENT type)
     */
    private LocalDate eventStartDate;

    /**
     * Event end date (required for EVENT type)
     */
    private LocalDate eventEndDate;
}
