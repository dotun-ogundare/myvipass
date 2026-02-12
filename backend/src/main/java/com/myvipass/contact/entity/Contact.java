package com.myvipass.contact.entity;

import com.myvipass.common.entity.BaseEntity;
import com.myvipass.common.enums.Gender;
import jakarta.persistence.*;
import lombok.*;

import java.util.HashSet;
import java.util.Set;

/**
 * Contact entity - represents a cross-domain contact owned by accounts.
 * 
 * <p><b>IMPORTANT: Domain Independence:</b> Unlike most entities in this system,
 * contacts are NOT domain-scoped. They belong to accounts (users) and follow
 * them across all domains they participate in.</p>
 * 
 * <p><b>Uniqueness Rules:</b></p>
 * <ul>
 *   <li>Email + Phone pair: When both exist, the combination must be unique</li>
 *   <li>Email only: When phone is NULL, the email must be unique among contacts without phone</li>
 *   <li>Phone only: When email is NULL, the phone must be unique among contacts without email</li>
 * </ul>
 * 
 * <p><b>Contact Ownership:</b></p>
 * <ul>
 *   <li>Multiple accounts can share the same contact (via account_contact join table)</li>
 *   <li>A single account can have many contacts</li>
 *   <li>Contacts are typically created during appointment creation when "Save Visitor" is enabled</li>
 * </ul>
 * 
 * @see AccountContact
 */
@Entity
@Table(
    name = "contact",
    indexes = {
        @Index(name = "idx_contact_email", columnList = "email"),
        @Index(name = "idx_contact_phone", columnList = "phone"),
        @Index(name = "idx_contact_name", columnList = "contact_name")
    },
    uniqueConstraints = {
        @UniqueConstraint(name = "unique_email_phone_pair", columnNames = {"email", "phone"})
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Contact extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Contact's full name (from visitor name in appointment)
     */
    @Column(name = "contact_name", nullable = false, length = 255)
    private String contactName;

    /**
     * Contact's email address (optional)
     */
    @Column(length = 255)
    private String email;

    /**
     * Contact's gender (optional)
     */
    @Enumerated(EnumType.STRING)
    @Column(length = 50)
    private Gender gender;

    /**
     * Contact's phone number (optional)
     */
    @Column(length = 50)
    private String phone;

    /**
     * Accounts that own this contact
     */
    @OneToMany(mappedBy = "contact", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private Set<AccountContact> accountContacts = new HashSet<>();

    /**
     * Checks if contact matches the given email and phone combination.
     * Uses the same uniqueness logic as the database constraints.
     * 
     * @param email the email to match
     * @param phone the phone to match
     * @return true if this contact matches the criteria
     */
    public boolean matches(String email, String phone) {
        if (email != null && phone != null) {
            // Both present: exact match required
            return email.equalsIgnoreCase(this.email) && phone.equals(this.phone);
        } else if (email != null) {
            // Email only: match email with null phone
            return email.equalsIgnoreCase(this.email) && this.phone == null;
        } else if (phone != null) {
            // Phone only: match phone with null email
            return phone.equals(this.phone) && this.email == null;
        }
        return false;
    }
}
