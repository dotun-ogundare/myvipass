package com.myvipass.affiliate.entity;

import com.myvipass.account.entity.Account;
import com.myvipass.common.entity.BaseEntity;
import com.myvipass.common.enums.AffiliateStatus;
import jakarta.persistence.*;
import lombok.*;

/**
 * Affiliate entity - represents an account's participation in the affiliate marketing program.
 * 
 * <p>An affiliate is a one-to-one relationship with an account. Each account can have
 * at most one affiliate record. The affiliate stores social media profile links
 * and tracks credit points earned through marketing activities.</p>
 * 
 * <p><b>Key Principles:</b></p>
 * <ul>
 *   <li>One account can have at most one affiliate record</li>
 *   <li>Affiliates start with PENDING status and need approval</li>
 *   <li>Credit points are accumulated through successful referrals and marketing</li>
 *   <li>Social media links are used for marketing verification and tracking</li>
 * </ul>
 * 
 * @see Account
 */
@Entity
@Table(name = "affiliate")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Affiliate extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The account participating in the affiliate program
     */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id", nullable = false, unique = true)
    private Account account;

    /**
     * LinkedIn profile URL
     */
    @Column(length = 500)
    private String linkedin;

    /**
     * Facebook profile URL
     */
    @Column(length = 500)
    private String facebook;

    /**
     * X (formerly Twitter) profile URL
     */
    @Column(length = 500)
    private String x;

    /**
     * Instagram profile URL
     */
    @Column(length = 500)
    private String instagram;

    /**
     * Lekeelekee profile URL
     */
    @Column(length = 500)
    private String lekeelekee;

    /**
     * Credit points earned through affiliate activities
     */
    @Column(name = "credit_points", nullable = false)
    @Builder.Default
    private Integer creditPoints = 0;

    /**
     * Current status of the affiliate
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    @Builder.Default
    private AffiliateStatus status = AffiliateStatus.PENDING;

    /**
     * Adds credit points to the affiliate's balance
     * 
     * @param points the number of points to add
     */
    public void addCreditPoints(int points) {
        this.creditPoints += points;
    }

    /**
     * Deducts credit points from the affiliate's balance
     * 
     * @param points the number of points to deduct
     * @throws IllegalArgumentException if points would result in negative balance
     */
    public void deductCreditPoints(int points) {
        if (this.creditPoints - points < 0) {
            throw new IllegalArgumentException("Cannot deduct more points than available balance");
        }
        this.creditPoints -= points;
    }

    /**
     * Activates the affiliate account
     */
    public void activate() {
        this.status = AffiliateStatus.ACTIVE;
    }

    /**
     * Suspends the affiliate account
     */
    public void suspend() {
        this.status = AffiliateStatus.SUSPENDED;
    }

    /**
     * Checks if the affiliate is active
     * 
     * @return true if affiliate status is ACTIVE
     */
    public boolean isActive() {
        return this.status == AffiliateStatus.ACTIVE;
    }
}
