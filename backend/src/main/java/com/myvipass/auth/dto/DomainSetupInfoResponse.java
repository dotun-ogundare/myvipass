package com.myvipass.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for domain setup information returned to chief admin during setup.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DomainSetupInfoResponse {

    private Long domainId;
    private String domainName;
    private String domainType;
    private String address;
    private String city;
    private String state;
    private String country;
    private String info;
    private String contactPhone;
    private String chiefAdminEmail;
    private String logoUrl;
    private String role;
}
