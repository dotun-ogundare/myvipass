package com.myvipass.auth.dto;

import lombok.Data;

/**
 * DTO for domain data updates during account setup.
 */
@Data
public class DomainUpdateData {
    
    private String domainName;
    private String address;
    private String city;
    private String state;
    private String country;
    private String info;
    private String contactPhone;
}
