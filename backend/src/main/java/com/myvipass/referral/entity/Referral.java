package com.myvipass.referral.entity;

import com.myvipass.account.entity.Account;
import com.myvipass.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

/**
 * Referral entity - tracks the referral relationship between accounts.
 * 
 * <p>A referral represents the relationship between an inviter (existing user who shared
 * their referral code) and an invitee (new user who signed up using that code).</p>
 * 
 * <p><b>Key Principles:</b></p>
 * <ul>
 *   <li>Each invitee can only be referred once (invitee_id is unique)</li>
 *   <li>One inviter can refer multiple invitees</li>
 *   <li>The referral is created when the invitee completes registration with a valid referral code</li>
 *   <li>Deleting an account will cascade delete its referral records</li>
 * </ul>
 * 
 * @see Account
 */
@Entity
@Table(name = "referral")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Referral extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The account who invited the new user (shared their referral code)
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "inviter_id", nullable = false)
    private Account inviter;

    /**
     * The new account who signed up using the referral code
     */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "invitee_id", nullable = false, unique = true)
    private Account invitee;
}
