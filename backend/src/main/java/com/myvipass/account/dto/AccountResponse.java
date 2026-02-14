package com.myvipass.account.dto;

import com.myvipass.common.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Account response DTO.
 * 
 * <p>Basic account information without sensitive data.</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AccountResponse {

    /**
     * Account ID
     */
    private Long id;

    /**
     * Email address
     */
    private String email;

    /**
     * Full name
     */
    private String fullName;

    /**
     * Phone number
     */
    private String phoneNumber;

    /**
     * System role (SUPER_ADMIN or REGULAR_USER)
     */
    private Role systemRole;

    /**
     * Whether account is active
     */
    private boolean active;

    /**
     * Whether account is locked
     */
    private boolean locked;

    /**
     * Account creation timestamp
     */
    private LocalDateTime createdAt;

    /**
     * Referral code (if subscribed to referral program)
     */
    private String referralCode;
}
