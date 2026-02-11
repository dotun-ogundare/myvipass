package com.myvipass.domain.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

/**
 * DTO for onboarding a new domain with chief admin.
 */
@Data
public class DomainOnboardingRequest {

    @NotBlank(message = "Domain name is required")
    private String domainName;

    @NotBlank(message = "Admin email is required")
    @Email(message = "Invalid email format")
    private String adminEmail;

    private String address;
    private String info;
    private String type; // ESTATE, ORGANIZATION, EVENT
    private String contactPhone;
    private String sector;
    private String city;
    private String state;
    private String country;

    // Logo file will be handled separately in multipart request
}
