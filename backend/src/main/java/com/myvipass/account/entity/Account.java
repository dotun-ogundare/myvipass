package com.myvipass.account.entity;

import com.myvipass.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Account entity - represents a real human user.
 * 
 * <p>An account is global (not domain-scoped) and represents a single individual
 * who can authenticate into the system. One account can belong to multiple domains
 * with different roles in each domain.</p>
 * 
 * <p><b>Key Principles:</b></p>
 * <ul>
 *   <li>Email is globally unique across all accounts</li>
 *   <li>Password is stored as a BCrypt hash</li>
 *   <li>An account can be locked globally (prevents all access)</li>
 *   <li>Domain-specific access is controlled through {@link com.myvipass.membership.entity.DomainMembership}</li>
 * </ul>
 * 
 * @see com.myvipass.membership.entity.DomainMembership
 */
@Entity
@Table(name = "account")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Account extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Email address - globally unique, used for authentication
     */
    @Column(nullable = false, unique = true, length = 255)
    private String email;

    /**
     * BCrypt hashed password
     */
    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    /**
     * Full legal or preferred name
     */
    @Column(name = "full_name", nullable = false)
    private String fullName;

    /**
     * Contact phone number
     */
    @Column(length = 50)
    private String phone;

    /**
     * Whether account is globally locked (prevents all authentication)
     */
    @Column(name = "is_locked", nullable = false)
    @Builder.Default
    private Boolean isLocked = false;

    /**
     * Whether the email has been verified.
     * Accounts with unverified emails cannot log in.
     */
    @Column(name = "email_verified", nullable = false)
    @Builder.Default
    private Boolean emailVerified = false;

    /**
     * Timestamp of most recent successful login
     */
    @Column(name = "last_login")
    private LocalDateTime lastLogin;

    /**
     * Unique referral code for the referral program.
     * Generated when the account subscribes to the referral program.
     * This code is shared with potential invitees to track referrals.
     */
    @Column(name = "referral_code", unique = true, length = 50)
    private String referralCode;

    /**
     * How the user discovered the platform (marketing analytics).
     * E.g., Facebook, LinkedIn, Google Search, ChatGPT Recommendation, etc.
     */
    @Column(name = "discovery_source")
    private String discoverySource;

    /**
     * Password strength score (0-100) as calculated by zxcvbn.
     * Stored for analytics and security monitoring.
     */
    @Column(name = "password_strength_score")
    private Integer passwordStrengthScore;

    /**
     * Gender of the user.
     * E.g., male, female, other, prefer_not_to_say
     */
    @Column(name = "gender", length = 50)
    private String gender;

    /**
     * Updates the last login timestamp to current time
     */
    public void recordLogin() {
        this.lastLogin = LocalDateTime.now();
    }

    /**
     * Locks the account globally
     */
    public void lock() {
        this.isLocked = true;
    }

    /**
     * Unlocks the account globally
     */
    public void unlock() {
        this.isLocked = false;
    }

    /**
     * Deactivates the account (locks it)
     */
    public void deactivate() {
        this.isLocked = true;
    }

    /**
     * Activates the account (unlocks it)
     */
    public void activate() {
        this.isLocked = false;
    }
}
