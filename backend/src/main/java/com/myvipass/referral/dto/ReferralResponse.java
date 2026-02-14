package com.myvipass.referral.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Referral response DTO.
 * 
 * <p>Contains information about a referred account (invitee).</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReferralResponse {

    /**
     * Referral record ID
     */
    private Long id;

    /**
     * Invitee account ID
     */
    private Long inviteeId;

    /**
     * Invitee full name
     */
    private String inviteeName;

    /**
     * Invitee email
     */
    private String inviteeEmail;

    /**
     * When the invitee signed up using the referral code
     */
    private LocalDateTime referredAt;
}
