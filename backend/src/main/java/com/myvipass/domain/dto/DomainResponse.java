package com.myvipass.domain.dto;

import com.myvipass.common.enums.DomainStatus;
import com.myvipass.common.enums.DomainType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Domain response DTO.
 * 
 * <p>Basic domain information for list and detail views.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DomainResponse {

    /**
     * Domain ID
     */
    private Long id;

    /**
     * Domain name
     */
    private String name;

    /**
     * Domain type (ESTATE, ORGANIZATION, EVENT)
     */
    private DomainType type;

    /**
     * Domain status (ACTIVE, SUSPENDED, ARCHIVED)
     */
    private DomainStatus status;

    /**
     * Administrative contact email
     */
    private String contactEmail;

    /**
     * Administrative contact phone
     */
    private String contactPhone;

    /**
     * Domain phone number
     */
    private String phone;

    /**
     * Domain information/description
     */
    private String info;

    /**
     * Logo URL
     */
    private String logoUrl;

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
     * Event start date (EVENT type only)
     */
    private LocalDate eventStartDate;

    /**
     * Event end date (EVENT type only)
     */
    private LocalDate eventEndDate;

    /**
     * Number of active members
     */
    private Long activeMemberCount;

    /**
     * Chief Admin Full Name
     */
    private String chiefAdminName;

    /**
     * Chief Admin Email
     */
    private String chiefAdminEmail;

    /**
     * Chief Admin Phone
     */
    private String chiefAdminPhone;

    /**
     * Domain creation timestamp
     */
    private LocalDateTime createdAt;
}
