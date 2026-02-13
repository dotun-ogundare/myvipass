package com.myvipass.contact.service;

import com.myvipass.account.entity.Account;
import com.myvipass.account.repository.AccountRepository;
import com.myvipass.common.enums.Gender;
import com.myvipass.common.exception.ResourceNotFoundException;
import com.myvipass.contact.entity.AccountContact;
import com.myvipass.contact.entity.Contact;
import com.myvipass.contact.repository.AccountContactRepository;
import com.myvipass.contact.repository.ContactRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/**
 * Service for managing contacts.
 * 
 * <p><b>Cross-Domain Contact Management:</b></p>
 * <p>Unlike most entities in ViPass, contacts are NOT domain-scoped.
 * Contacts belong to accounts (users) and follow them across all domains.
 * A user can access their contacts regardless of which domain they're currently in.</p>
 * 
 * <p><b>Contact Uniqueness:</b></p>
 * <p>Contacts are uniquely identified by their email and phone combination using
 * a three-bucket approach:</p>
 * <ol>
 *   <li>Both email and phone present: combination must be unique</li>
 *   <li>Email only (no phone): email must be unique among contacts without phone</li>
 *   <li>Phone only (no email): phone must be unique among contacts without email</li>
 * </ol>
 * 
 * <p><b>Contact Sharing:</b></p>
 * <p>Multiple accounts can own the same contact. When a user saves visitor information
 * during appointment creation, the system checks if the contact exists and either
 * links the existing contact or creates a new one.</p>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ContactService {

    private final ContactRepository contactRepository;
    private final AccountContactRepository accountContactRepository;
    private final AccountRepository accountRepository;

    /**
     * Finds or creates a contact and links it to the specified account.
     * 
     * <p>This is the main method called during appointment creation when
     * "Save Visitor Information" is enabled.</p>
     * 
     * <p>Logic:</p>
     * <ol>
     *   <li>Search for existing contact using uniqueness rules</li>
     *   <li>If found, check if already linked to account</li>
     *   <li>If not linked, create new account-contact relationship</li>
     *   <li>If not found, create new contact and link to account</li>
     * </ol>
     * 
     * @param account The account to link the contact to
     * @param contactName Contact's full name
     * @param email Contact's email (may be null)
     * @param phone Contact's phone (may be null)
     * @param genderStr Contact's gender as string (may be null)
     * @param nickname User's nickname for this contact (may be null)
     * @return The contact (existing or newly created)
     */
    @Transactional
    public Contact findOrCreateAndLinkContact(Account account, String contactName, 
                                               String email, String phone, String genderStr,
                                               String nickname) {
        
        // Normalize inputs
        String normalizedEmail = normalizeEmail(email);
        String normalizedPhone = normalizePhone(phone);
        
        // At least one of email or phone must be present
        if (normalizedEmail == null && normalizedPhone == null) {
            log.debug("Cannot create contact without email or phone");
            return null;
        }
        
        // Parse gender
        Gender gender = parseGender(genderStr);
        
        // Try to find existing contact using uniqueness rules
        Optional<Contact> existingContact = findContactByUniqueIdentifier(normalizedEmail, normalizedPhone);
        
        Contact contact;
        if (existingContact.isPresent()) {
            contact = existingContact.get();
            log.info("Found existing contact {} for email={}, phone={}", 
                    contact.getId(), normalizedEmail, normalizedPhone);
            
            // Update contact name if the existing one is different (keep most recent)
            if (contactName != null && !contactName.isBlank() 
                    && !contactName.equals(contact.getContactName())) {
                contact.setContactName(contactName);
                contact = contactRepository.save(contact);
            }
        } else {
            // Create new contact
            contact = Contact.builder()
                .contactName(contactName)
                .email(normalizedEmail)
                .phone(normalizedPhone)
                .gender(gender)
                .build();
            
            contact = contactRepository.save(contact);
            log.info("Created new contact {} for email={}, phone={}", 
                    contact.getId(), normalizedEmail, normalizedPhone);
        }
        
        // Link contact to account if not already linked
        linkContactToAccount(account, contact, nickname);
        
        return contact;
    }

    /**
     * Links a contact to an account if not already linked.
     * 
     * @param account The account
     * @param contact The contact
     * @param nickname Optional nickname for this contact
     * @return true if a new link was created, false if already linked
     */
    @Transactional
    public boolean linkContactToAccount(Account account, Contact contact, String nickname) {
        boolean exists = accountContactRepository.existsByAccountIdAndContactId(
            account.getId(), contact.getId());
        
        if (!exists) {
            AccountContact accountContact = AccountContact.builder()
                .account(account)
                .contact(contact)
                .nickname(nickname != null && !nickname.isBlank() ? nickname.trim() : null)
                .build();
            accountContactRepository.save(accountContact);
            log.info("Linked contact {} to account {} with nickname '{}'", 
                    contact.getId(), account.getId(), nickname);
            return true;
        }
        
        log.debug("Contact {} already linked to account {}", contact.getId(), account.getId());
        return false;
    }

    /**
     * Links a contact to an account if not already linked (without nickname).
     * 
     * @param account The account
     * @param contact The contact
     * @return true if a new link was created, false if already linked
     */
    @Transactional
    public boolean linkContactToAccount(Account account, Contact contact) {
        return linkContactToAccount(account, contact, null);
    }

    /**
     * Finds a contact by unique identifier (email/phone combination).
     * 
     * @param email Email address (may be null)
     * @param phone Phone number (may be null)
     * @return Optional containing the contact if found
     */
    @Transactional(readOnly = true)
    public Optional<Contact> findContactByUniqueIdentifier(String email, String phone) {
        if (email == null && phone == null) {
            return Optional.empty();
        }
        return contactRepository.findByUniqueIdentifier(email, phone);
    }

    /**
     * Gets a contact by ID.
     * 
     * @param contactId Contact ID
     * @return The contact
     * @throws ResourceNotFoundException if not found
     */
    @Transactional(readOnly = true)
    public Contact getById(Long contactId) {
        return contactRepository.findById(contactId)
            .orElseThrow(() -> ResourceNotFoundException.of("Contact", contactId));
    }

    /**
     * Creates a contact for the current authenticated user.
     * 
     * <p>Uses the same logic as findOrCreateAndLinkContact - if a contact with
     * the same email+phone combination exists, links to it instead of creating
     * a duplicate.</p>
     * 
     * @param contactName Contact's full name
     * @param email Contact's email (may be null)
     * @param phone Contact's phone (may be null)
     * @param genderStr Contact's gender as string (may be null)
     * @param nickname User's nickname for this contact (may be null)
     * @return The contact (existing or newly created)
     */
    @Transactional
    public Contact createContactForCurrentUser(String contactName, String email, 
                                                String phone, String genderStr, 
                                                String nickname) {
        Account account = getCurrentAccount();
        return findOrCreateAndLinkContact(account, contactName, email, phone, genderStr, nickname);
    }

    /**
     * Gets all contacts for the current authenticated user.
     * 
     * @param pageable Pagination parameters
     * @return Page of contacts
     */
    @Transactional(readOnly = true)
    public Page<Contact> getMyContacts(Pageable pageable) {
        Account account = getCurrentAccount();
        return contactRepository.findByAccountId(account.getId(), pageable);
    }

    /**
     * Gets all contacts for a specific account.
     * 
     * @param accountId Account ID
     * @param pageable Pagination parameters
     * @return Page of contacts
     */
    @Transactional(readOnly = true)
    public Page<Contact> getContactsByAccountId(Long accountId, Pageable pageable) {
        return contactRepository.findByAccountId(accountId, pageable);
    }

    /**
     * Gets all contacts for a specific account as a list.
     * 
     * @param accountId Account ID
     * @return List of contacts
     */
    @Transactional(readOnly = true)
    public List<Contact> getAllContactsByAccountId(Long accountId) {
        return contactRepository.findAllByAccountId(accountId);
    }

    /**
     * Searches contacts for the current user.
     * 
     * @param searchTerm Search term (matched against name, email, phone, nickname)
     * @param pageable Pagination parameters
     * @return Page of matching contacts
     */
    @Transactional(readOnly = true)
    public Page<Contact> searchMyContacts(String searchTerm, Pageable pageable) {
        Account account = getCurrentAccount();
        return contactRepository.searchContactsByAccountId(account.getId(), searchTerm, pageable);
    }

    /**
     * Updates the nickname for a contact relationship.
     * 
     * @param contactId Contact ID
     * @param nickname New nickname
     * @return Updated AccountContact relationship
     */
    @Transactional
    public AccountContact updateNickname(Long contactId, String nickname) {
        Account account = getCurrentAccount();
        
        AccountContact accountContact = accountContactRepository
            .findByAccountIdAndContactId(account.getId(), contactId)
            .orElseThrow(() -> new ResourceNotFoundException("Contact not found or not owned by current user"));
        
        accountContact.setNickname(nickname != null && !nickname.isBlank() ? nickname.trim() : null);
        return accountContactRepository.save(accountContact);
    }

    /**
     * Updates a contact with complex handling for email/phone changes.
     * 
     * <p>Update Rules:</p>
     * <ul>
     *   <li>Name, gender, nickname: Can be directly edited on the contact</li>
     *   <li>Email and/or Phone changes: If other accounts are linked to the contact,
     *       the system finds or creates a contact with the new email/phone and re-links
     *       the current account. If only the current account owns the contact, direct
     *       edit is allowed.</li>
     * </ul>
     * 
     * @param contactId Contact ID to update
     * @param contactName New name (may be null to keep existing)
     * @param email New email (may be null)
     * @param phone New phone (may be null)
     * @param genderStr New gender (may be null)
     * @param nickname New nickname (may be null)
     * @return The updated or newly linked contact
     */
    @Transactional
    public Contact updateContact(Long contactId, String contactName, String email, 
                                  String phone, String genderStr, String nickname) {
        Account account = getCurrentAccount();
        
        // Verify the contact belongs to the current user
        AccountContact accountContact = accountContactRepository
            .findByAccountIdAndContactId(account.getId(), contactId)
            .orElseThrow(() -> new ResourceNotFoundException("Contact not found or not owned by current user"));
        
        Contact existingContact = accountContact.getContact();
        
        // Normalize inputs
        String normalizedEmail = normalizeEmail(email);
        String normalizedPhone = normalizePhone(phone);
        Gender gender = parseGender(genderStr);
        String trimmedName = contactName != null && !contactName.isBlank() ? contactName.trim() : existingContact.getContactName();
        String trimmedNickname = nickname != null && !nickname.isBlank() ? nickname.trim() : null;
        
        // Check if email or phone is being changed
        boolean emailChanged = !java.util.Objects.equals(normalizedEmail, existingContact.getEmail());
        boolean phoneChanged = !java.util.Objects.equals(normalizedPhone, existingContact.getPhone());
        
        if (!emailChanged && !phoneChanged) {
            // No email/phone change - direct update allowed
            existingContact.setContactName(trimmedName);
            existingContact.setGender(gender);
            accountContact.setNickname(trimmedNickname);
            
            contactRepository.save(existingContact);
            accountContactRepository.save(accountContact);
            
            log.info("Directly updated contact {} for account {}", contactId, account.getId());
            return existingContact;
        }
        
        // Email or phone is being changed - check if other accounts are linked
        long linkedAccountsCount = accountContactRepository.countByContactId(contactId);
        
        if (linkedAccountsCount == 1) {
            // Only current account owns this contact - direct edit allowed
            existingContact.setContactName(trimmedName);
            existingContact.setEmail(normalizedEmail);
            existingContact.setPhone(normalizedPhone);
            existingContact.setGender(gender);
            accountContact.setNickname(trimmedNickname);
            
            contactRepository.save(existingContact);
            accountContactRepository.save(accountContact);
            
            log.info("Directly updated contact {} (only owner) for account {}", contactId, account.getId());
            return existingContact;
        }
        
        // Other accounts are linked - need to find or create a new contact
        log.info("Contact {} has {} linked accounts, creating/finding new contact for account {}", 
                contactId, linkedAccountsCount, account.getId());
        
        // Unlink from the old contact
        accountContactRepository.delete(accountContact);
        
        // Find or create contact with the new email/phone
        Contact newContact = findOrCreateAndLinkContact(account, trimmedName, normalizedEmail, 
                normalizedPhone, genderStr, trimmedNickname);
        
        if (newContact == null) {
            // This shouldn't happen, but if it does, revert
            throw new IllegalStateException("Failed to create new contact record");
        }
        
        log.info("Re-linked account {} from contact {} to contact {}", 
                account.getId(), contactId, newContact.getId());
        
        return newContact;
    }

    /**
     * Gets all contacts for the current user with relationship details.
     * 
     * @return List of AccountContact relationships with fetched contacts
     */
    @Transactional(readOnly = true)
    public List<AccountContact> getMyContactsWithDetails() {
        Account account = getCurrentAccount();
        return accountContactRepository.findByAccountIdWithContacts(account.getId());
    }

    /**
     * Removes a contact from the current user's contact list.
     * 
     * <p>Note: This only removes the link, not the contact itself.
     * The contact may still be owned by other accounts.</p>
     * 
     * @param contactId Contact ID to unlink
     */
    @Transactional
    public void removeContactFromMyList(Long contactId) {
        Account account = getCurrentAccount();
        
        AccountContact accountContact = accountContactRepository
            .findByAccountIdAndContactId(account.getId(), contactId)
            .orElseThrow(() -> new ResourceNotFoundException("Contact not found or not owned by current user"));
        
        accountContactRepository.delete(accountContact);
        log.info("Removed contact {} from account {}'s contact list", contactId, account.getId());
        
        // Note: We don't delete the contact even if no accounts own it anymore
        // This is by design - contacts are persistent records
    }

    /**
     * Removes multiple contacts from the current user's contact list.
     * 
     * <p>Note: This only removes the links, not the contacts themselves.
     * The contacts may still be owned by other accounts.</p>
     * 
     * @param contactIds List of contact IDs to unlink
     */
    @Transactional
    public void removeContactsFromMyList(List<Long> contactIds) {
        if (contactIds == null || contactIds.isEmpty()) {
            return;
        }
        
        Account account = getCurrentAccount();
        
        for (Long contactId : contactIds) {
            accountContactRepository.findByAccountIdAndContactId(account.getId(), contactId)
                .ifPresent(accountContact -> {
                    accountContactRepository.delete(accountContact);
                    log.info("Removed contact {} from account {}'s contact list", contactId, account.getId());
                });
        }
        
        log.info("Bulk removed {} contacts from account {}'s contact list", contactIds.size(), account.getId());
    }

    /**
     * Checks if the current user owns a specific contact.
     * 
     * @param contactId Contact ID
     * @return true if current user owns the contact
     */
    @Transactional(readOnly = true)
    public boolean isMyContact(Long contactId) {
        Account account = getCurrentAccount();
        return accountContactRepository.existsByAccountIdAndContactId(account.getId(), contactId);
    }

    /**
     * Counts how many contacts the current user has.
     * 
     * @return Number of contacts
     */
    @Transactional(readOnly = true)
    public long countMyContacts() {
        Account account = getCurrentAccount();
        return accountContactRepository.countByAccountId(account.getId());
    }

    /**
     * Gets the current authenticated user's account.
     * 
     * @return Account entity
     * @throws ResourceNotFoundException if account not found
     */
    private Account getCurrentAccount() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        
        return accountRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("Account not found for current user"));
    }

    /**
     * Normalizes email to lowercase and trims whitespace.
     * Returns null if input is null or blank.
     */
    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            return null;
        }
        return email.trim().toLowerCase();
    }

    /**
     * Normalizes phone by trimming whitespace.
     * Returns null if input is null or blank.
     */
    private String normalizePhone(String phone) {
        if (phone == null || phone.isBlank()) {
            return null;
        }
        return phone.trim();
    }

    /**
     * Parses gender string to enum.
     */
    private Gender parseGender(String genderStr) {
        if (genderStr == null || genderStr.isBlank()) {
            return null;
        }
        try {
            return Gender.valueOf(genderStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            log.warn("Invalid gender value: {}", genderStr);
            return null;
        }
    }

    /**
     * Searches contacts for the current authenticated account.
     * Matches against contact name or nickname (case-insensitive).
     * 
     * @param searchTerm Search term to match
     * @return List of matching account-contact relationships
     */
    @Transactional(readOnly = true)
    public List<AccountContact> searchMyContacts(String searchTerm) {
        Account currentAccount = getCurrentAccount();
        if (currentAccount == null) {
            return List.of();
        }
        
        if (searchTerm == null || searchTerm.isBlank()) {
            // Return all contacts if no search term (limited to first 20)
            List<AccountContact> all = accountContactRepository.findByAccountIdWithContacts(currentAccount.getId());
            return all.size() > 20 ? all.subList(0, 20) : all;
        }
        
        return accountContactRepository.searchContactsByAccountId(currentAccount.getId(), searchTerm.trim());
    }
}
