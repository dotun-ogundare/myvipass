package com.myvipass.domain.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response DTO for domain onboarding.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DomainOnboardingResponse {
    private Long domainId;
    private String domainName;
    private String adminUserId;
    private String adminEmail;
    private String message;
}
