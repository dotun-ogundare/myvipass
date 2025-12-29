package com.myvipass.auth.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Domain selection request DTO.
 * 
 * <p>Used when user selects their active domain after login.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DomainSelectionRequest {

    /**
     * Account ID (from login response)
     */
    @NotNull(message = "Account ID is required")
    private Long accountId;

    /**
     * Selected domain ID
     */
    @NotNull(message = "Domain ID is required")
    private Long domainId;
}
