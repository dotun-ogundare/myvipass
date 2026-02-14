package com.myvipass.referral.service;

import com.myvipass.referral.dto.ReferralResponse;
import com.myvipass.referral.entity.Referral;
import com.myvipass.referral.repository.ReferralRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service for referral program operations.
 * 
 * <p>Handles querying referrals and referral statistics.</p>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ReferralService {

    private final ReferralRepository referralRepository;

    /**
     * Get all accounts referred by a specific inviter with pagination.
     * 
     * @param inviterId the account ID of the inviter
     * @param pageable pagination parameters
     * @return page of referred accounts
     */
    @Transactional(readOnly = true)
    public Page<ReferralResponse> getReferralsByInviter(Long inviterId, Pageable pageable) {
        log.info("Getting referrals for inviter: {}", inviterId);
        
        Page<Referral> referrals = referralRepository.findByInviterId(inviterId, pageable);
        
        return referrals.map(this::toResponse);
    }

    /**
     * Count total referrals made by an inviter.
     * 
     * @param inviterId the account ID of the inviter
     * @return number of referrals
     */
    @Transactional(readOnly = true)
    public long countReferralsByInviter(Long inviterId) {
        return referralRepository.countByInviterId(inviterId);
    }

    /**
     * Convert Referral entity to ReferralResponse DTO.
     * 
     * @param referral the referral entity
     * @return the referral response DTO
     */
    private ReferralResponse toResponse(Referral referral) {
        return ReferralResponse.builder()
                .id(referral.getId())
                .inviteeId(referral.getInvitee().getId())
                .inviteeName(referral.getInvitee().getFullName())
                .inviteeEmail(referral.getInvitee().getEmail())
                .referredAt(referral.getCreatedAt())
                .build();
    }
}
