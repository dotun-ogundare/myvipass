package com.myvipass.contact.entity;

import com.myvipass.account.entity.Account;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

/**
 * AccountContact entity - join table linking accounts to contacts.
 * 
 * <p>Represents the many-to-many relationship between accounts and contacts.
 * An account can have multiple contacts, and a contact can belong to multiple accounts.</p>
 * 
 * <p><b>Use Case:</b> When a user (account) creates an appointment with "Save Visitor" enabled,
 * the system checks if the contact exists. If it does, only a new account_contact relationship
 * is created. If not, both the contact and the relationship are created.</p>
 * 
 * @see Contact
 * @see Account
 */
@Entity
@Table(
    name = "account_contact",
    indexes = {
        @Index(name = "idx_account_contact_account_id", columnList = "account_id"),
        @Index(name = "idx_account_contact_contact_id", columnList = "contact_id")
    },
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_account_contact", columnNames = {"account_id", "contact_id"})
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EntityListeners(AuditingEntityListener.class)
public class AccountContact {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The account that owns this contact relationship
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id", nullable = false)
    private Account account;

    /**
     * The contact in this relationship
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contact_id", nullable = false)
    private Contact contact;

    /**
     * Timestamp when this relationship was created
     */
    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * User-defined nickname for the contact (optional).
     * This is relationship-specific - different accounts can have different
     * nicknames for the same contact.
     */
    @Column(length = 255)
    private String nickname;

    /**
     * Convenience constructor for creating a new account-contact relationship
     * 
     * @param account the account
     * @param contact the contact
     */
    public AccountContact(Account account, Contact contact) {
        this.account = account;
        this.contact = contact;
    }
}
