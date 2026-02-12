package com.myvipass.contact.repository;

import com.myvipass.contact.entity.Contact;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for Contact entity.
 * 
 * <p>Provides data access methods for contact management.</p>
 * 
 * <p><b>Important:</b> Contacts are global (not domain-scoped) and follow accounts
 * across all domains. Unlike most entities in this system, queries do not filter
 * by domain_id.</p>
 * 
 * <p><b>Uniqueness Rules:</b></p>
 * <ul>
 *   <li>Email + Phone: Both present - combination must be unique</li>
 *   <li>Email only: Phone is NULL - email must be unique among NULL phone contacts</li>
 *   <li>Phone only: Email is NULL - phone must be unique among NULL email contacts</li>
 * </ul>
 */
@Repository
public interface ContactRepository extends JpaRepository<Contact, Long> {

    /**
     * Finds a contact by exact email and phone combination.
     * Use this when both email and phone are provided.
     * 
     * @param email Email address
     * @param phone Phone number
     * @return Optional containing contact if found
     */
    Optional<Contact> findByEmailAndPhone(String email, String phone);

    /**
     * Finds a contact by email where phone is NULL.
     * Use this when only email is provided (no phone).
     * 
     * @param email Email address
     * @return Optional containing contact if found
     */
    @Query("SELECT c FROM Contact c WHERE c.email = :email AND c.phone IS NULL")
    Optional<Contact> findByEmailAndPhoneIsNull(@Param("email") String email);

    /**
     * Finds a contact by phone where email is NULL.
     * Use this when only phone is provided (no email).
     * 
     * @param phone Phone number
     * @return Optional containing contact if found
     */
    @Query("SELECT c FROM Contact c WHERE c.phone = :phone AND c.email IS NULL")
    Optional<Contact> findByPhoneAndEmailIsNull(@Param("phone") String phone);

    /**
     * Finds an existing contact based on the uniqueness rules.
     * This method implements the three-bucket uniqueness logic:
     * 1. If both email and phone are provided, find exact match
     * 2. If only email is provided (phone is null), find email with null phone
     * 3. If only phone is provided (email is null), find phone with null email
     * 
     * @param email Email address (may be null)
     * @param phone Phone number (may be null)
     * @return Optional containing contact if found according to uniqueness rules
     */
    @Query("""
        SELECT c FROM Contact c WHERE 
        ((:email IS NOT NULL AND :phone IS NOT NULL AND c.email = :email AND c.phone = :phone)
         OR (:email IS NOT NULL AND :phone IS NULL AND c.email = :email AND c.phone IS NULL)
         OR (:email IS NULL AND :phone IS NOT NULL AND c.phone = :phone AND c.email IS NULL))
        """)
    Optional<Contact> findByUniqueIdentifier(@Param("email") String email, @Param("phone") String phone);

    /**
     * Finds all contacts by email (may have different phone numbers).
     * 
     * @param email Email address
     * @return List of contacts with the given email
     */
    List<Contact> findByEmail(String email);

    /**
     * Finds all contacts by phone (may have different emails).
     * 
     * @param phone Phone number
     * @return List of contacts with the given phone
     */
    List<Contact> findByPhone(String phone);

    /**
     * Searches contacts by name pattern (case-insensitive).
     * 
     * @param name Name pattern to search
     * @param pageable Pagination parameters
     * @return Page of matching contacts
     */
    @Query("SELECT c FROM Contact c WHERE LOWER(c.contactName) LIKE LOWER(CONCAT('%', :name, '%'))")
    Page<Contact> searchByName(@Param("name") String name, Pageable pageable);

    /**
     * Finds all contacts owned by a specific account.
     * 
     * @param accountId Account ID
     * @param pageable Pagination parameters
     * @return Page of contacts owned by the account
     */
    @Query("""
        SELECT c FROM Contact c 
        JOIN c.accountContacts ac 
        WHERE ac.account.id = :accountId
        ORDER BY c.contactName
        """)
    Page<Contact> findByAccountId(@Param("accountId") Long accountId, Pageable pageable);

    /**
     * Finds all contacts owned by a specific account as a list.
     * 
     * @param accountId Account ID
     * @return List of contacts owned by the account
     */
    @Query("""
        SELECT c FROM Contact c 
        JOIN c.accountContacts ac 
        WHERE ac.account.id = :accountId
        ORDER BY c.contactName
        """)
    List<Contact> findAllByAccountId(@Param("accountId") Long accountId);

    /**
     * Searches contacts owned by a specific account by name pattern.
     * 
     * @param accountId Account ID
     * @param searchTerm Search term (matched against name, email, phone, nickname)
     * @param pageable Pagination parameters
     * @return Page of matching contacts
     */
    @Query("""
        SELECT c FROM Contact c 
        JOIN c.accountContacts ac 
        WHERE ac.account.id = :accountId
        AND (LOWER(c.contactName) LIKE LOWER(CONCAT('%', :searchTerm, '%'))
             OR LOWER(c.email) LIKE LOWER(CONCAT('%', :searchTerm, '%'))
             OR LOWER(c.phone) LIKE LOWER(CONCAT('%', :searchTerm, '%'))
             OR LOWER(ac.nickname) LIKE LOWER(CONCAT('%', :searchTerm, '%')))
        ORDER BY c.contactName
        """)
    Page<Contact> searchContactsByAccountId(
        @Param("accountId") Long accountId, 
        @Param("searchTerm") String searchTerm, 
        Pageable pageable
    );

    /**
     * Checks if a contact exists with the given unique identifier combination.
     * 
     * @param email Email address (may be null)
     * @param phone Phone number (may be null)
     * @return true if contact exists
     */
    @Query("""
        SELECT COUNT(c) > 0 FROM Contact c WHERE 
        ((:email IS NOT NULL AND :phone IS NOT NULL AND c.email = :email AND c.phone = :phone)
         OR (:email IS NOT NULL AND :phone IS NULL AND c.email = :email AND c.phone IS NULL)
         OR (:email IS NULL AND :phone IS NOT NULL AND c.phone = :phone AND c.email IS NULL))
        """)
    boolean existsByUniqueIdentifier(@Param("email") String email, @Param("phone") String phone);

    /**
     * Checks if a specific account already owns a contact.
     * 
     * @param accountId Account ID
     * @param contactId Contact ID
     * @return true if account owns the contact
     */
    @Query("""
        SELECT COUNT(ac) > 0 FROM AccountContact ac 
        WHERE ac.account.id = :accountId AND ac.contact.id = :contactId
        """)
    boolean isContactOwnedByAccount(@Param("accountId") Long accountId, @Param("contactId") Long contactId);
}
