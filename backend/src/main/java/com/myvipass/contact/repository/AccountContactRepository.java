package com.myvipass.contact.repository;

import com.myvipass.contact.entity.AccountContact;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for AccountContact join table entity.
 * 
 * <p>Provides data access methods for managing the many-to-many relationship
 * between accounts and contacts.</p>
 */
@Repository
public interface AccountContactRepository extends JpaRepository<AccountContact, Long> {

    /**
     * Finds a specific account-contact relationship.
     * 
     * @param accountId Account ID
     * @param contactId Contact ID
     * @return Optional containing the relationship if found
     */
    @Query("SELECT ac FROM AccountContact ac WHERE ac.account.id = :accountId AND ac.contact.id = :contactId")
    Optional<AccountContact> findByAccountIdAndContactId(
        @Param("accountId") Long accountId, 
        @Param("contactId") Long contactId
    );

    /**
     * Checks if a relationship exists between an account and a contact.
     * 
     * @param accountId Account ID
     * @param contactId Contact ID
     * @return true if relationship exists
     */
    @Query("SELECT COUNT(ac) > 0 FROM AccountContact ac WHERE ac.account.id = :accountId AND ac.contact.id = :contactId")
    boolean existsByAccountIdAndContactId(
        @Param("accountId") Long accountId, 
        @Param("contactId") Long contactId
    );

    /**
     * Finds all relationships for a specific account.
     * 
     * @param accountId Account ID
     * @return List of account-contact relationships
     */
    List<AccountContact> findByAccountId(Long accountId);

    /**
     * Finds all relationships for a specific contact.
     * 
     * @param contactId Contact ID
     * @return List of account-contact relationships
     */
    List<AccountContact> findByContactId(Long contactId);

    /**
     * Deletes a specific account-contact relationship.
     * 
     * @param accountId Account ID
     * @param contactId Contact ID
     */
    @Query("DELETE FROM AccountContact ac WHERE ac.account.id = :accountId AND ac.contact.id = :contactId")
    void deleteByAccountIdAndContactId(
        @Param("accountId") Long accountId, 
        @Param("contactId") Long contactId
    );

    /**
     * Counts how many accounts own a specific contact.
     * 
     * @param contactId Contact ID
     * @return Number of accounts owning the contact
     */
    @Query("SELECT COUNT(ac) FROM AccountContact ac WHERE ac.contact.id = :contactId")
    long countByContactId(@Param("contactId") Long contactId);

    /**
     * Counts how many contacts an account owns.
     * 
     * @param accountId Account ID
     * @return Number of contacts owned by the account
     */
    @Query("SELECT COUNT(ac) FROM AccountContact ac WHERE ac.account.id = :accountId")
    long countByAccountId(@Param("accountId") Long accountId);

    /**
     * Searches contacts by name for a specific account.
     * Case-insensitive search on contact name or nickname.
     * 
     * @param accountId Account ID
     * @param searchTerm Search term to match against contact name or nickname
     * @return List of account-contact relationships matching the search
     */
    @Query("SELECT ac FROM AccountContact ac JOIN FETCH ac.contact c " +
           "WHERE ac.account.id = :accountId " +
           "AND (LOWER(c.contactName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "     OR LOWER(ac.nickname) LIKE LOWER(CONCAT('%', :searchTerm, '%'))) " +
           "ORDER BY c.contactName ASC")
    List<AccountContact> searchContactsByAccountId(
        @Param("accountId") Long accountId,
        @Param("searchTerm") String searchTerm
    );

    /**
     * Finds all contacts for an account with fetched contact entities.
     * 
     * @param accountId Account ID
     * @return List of account-contact relationships with contacts fetched
     */
    @Query("SELECT ac FROM AccountContact ac JOIN FETCH ac.contact c " +
           "WHERE ac.account.id = :accountId " +
           "ORDER BY c.contactName ASC")
    List<AccountContact> findByAccountIdWithContacts(@Param("accountId") Long accountId);
}
