package com.myvipass.contact.controller;

import com.myvipass.contact.dto.ContactResponse;
import com.myvipass.contact.dto.ContactSearchResult;
import com.myvipass.contact.dto.UpdateContactRequest;
import com.myvipass.contact.entity.AccountContact;
import com.myvipass.contact.entity.Contact;
import com.myvipass.contact.repository.AccountContactRepository;
import com.myvipass.contact.service.ContactService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

/**
 * REST controller for contact management.
 * 
 * <p>Provides endpoints for searching and managing contacts owned by the
 * authenticated user. Contacts are cross-domain and follow the user across
 * all domains they participate in.</p>
 */
@Slf4j
@RestController
@RequestMapping("/contacts")
@RequiredArgsConstructor
@Tag(name = "Contacts", description = "Contact management endpoints")
public class ContactController {

    private final ContactService contactService;
    private final AccountContactRepository accountContactRepository;

    /**
     * Creates a new contact for the authenticated user.
     * 
     * <p>If a contact with the same email+phone combination already exists,
     * the user will be linked to it instead of creating a duplicate.</p>
     * 
     * @param request Contact details
     * @return Created or linked contact
     */
    @PostMapping
    @Operation(summary = "Create contact", description = "Create a new contact or link to existing one")
    public ResponseEntity<ContactResponse> createContact(@RequestBody UpdateContactRequest request) {
        log.debug("Creating contact: {}", request);
        
        Contact contact = contactService.createContactForCurrentUser(
                request.getContactName(),
                request.getEmail(),
                request.getPhone(),
                request.getGender(),
                request.getNickname()
        );
        
        // Get the account-contact relationship to include nickname in response
        List<AccountContact> accountContacts = contactService.getMyContactsWithDetails();
        AccountContact accountContact = accountContacts.stream()
                .filter(ac -> ac.getContact().getId().equals(contact.getId()))
                .findFirst()
                .orElse(null);
        
        ContactResponse response = toContactResponse(accountContact != null ? accountContact : 
                AccountContact.builder().contact(contact).build());
        
        return ResponseEntity.ok(response);
    }

    /**
     * Gets all contacts for the authenticated user.
     * 
     * @return List of contacts with relationship details
     */
    @GetMapping
    @Operation(summary = "List my contacts", description = "Get all contacts owned by the authenticated user")
    public ResponseEntity<List<ContactResponse>> getMyContacts() {
        log.debug("Getting all contacts for current user");
        
        List<AccountContact> contacts = contactService.getMyContactsWithDetails();
        
        List<ContactResponse> response = contacts.stream()
                .map(this::toContactResponse)
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(response);
    }

    /**
     * Searches contacts for the authenticated user.
     * 
     * <p>Matches the search term against contact name or nickname (case-insensitive).
     * Returns up to 20 results. If no search term is provided, returns the first 20 contacts.</p>
     * 
     * @param q Search term (optional)
     * @return List of matching contacts
     */
    @GetMapping("/search")
    @Operation(summary = "Search contacts", description = "Search contacts by name or nickname")
    public ResponseEntity<List<ContactSearchResult>> searchContacts(
            @Parameter(description = "Search term to match against contact name or nickname")
            @RequestParam(required = false, defaultValue = "") String q
    ) {
        log.debug("Searching contacts with term: {}", q);
        
        List<AccountContact> results = contactService.searchMyContacts(q);
        
        List<ContactSearchResult> response = results.stream()
                .map(this::toSearchResult)
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(response);
    }

    /**
     * Updates a contact.
     * 
     * <p>Update rules:</p>
     * <ul>
     *   <li>Name, gender, nickname: Direct edit allowed</li>
     *   <li>Email/Phone: If other accounts are linked, a new contact is created
     *       and the current account is re-linked</li>
     * </ul>
     * 
     * @param contactId Contact ID
     * @param request Update request
     * @return Updated contact
     */
    @PutMapping("/{contactId}")
    @Operation(summary = "Update contact", description = "Update a contact's information")
    public ResponseEntity<ContactResponse> updateContact(
            @PathVariable Long contactId,
            @RequestBody UpdateContactRequest request
    ) {
        log.debug("Updating contact {}: {}", contactId, request);
        
        Contact updatedContact = contactService.updateContact(
                contactId,
                request.getContactName(),
                request.getEmail(),
                request.getPhone(),
                request.getGender(),
                request.getNickname()
        );
        
        // Get the account-contact relationship to include nickname in response
        List<AccountContact> accountContacts = contactService.getMyContactsWithDetails();
        AccountContact accountContact = accountContacts.stream()
                .filter(ac -> ac.getContact().getId().equals(updatedContact.getId()))
                .findFirst()
                .orElse(null);
        
        ContactResponse response = toContactResponse(accountContact != null ? accountContact : 
                AccountContact.builder().contact(updatedContact).build());
        
        return ResponseEntity.ok(response);
    }

    /**
     * Deletes a contact from the current user's list.
     * 
     * <p>This only removes the link between the account and contact.
     * The contact itself remains in the system.</p>
     * 
     * @param contactId Contact ID
     * @return No content
     */
    @DeleteMapping("/{contactId}")
    @Operation(summary = "Remove contact", description = "Remove a contact from your list")
    public ResponseEntity<Void> removeContact(@PathVariable Long contactId) {
        log.debug("Removing contact {} from current user's list", contactId);
        
        contactService.removeContactFromMyList(contactId);
        
        return ResponseEntity.noContent().build();
    }

    /**
     * Deletes multiple contacts from the current user's list.
     * 
     * <p>This only removes the links between the account and contacts.
     * The contacts themselves remain in the system.</p>
     * 
     * @param contactIds List of contact IDs to remove
     * @return No content
     */
    @DeleteMapping("/bulk")
    @Operation(summary = "Remove multiple contacts", description = "Remove multiple contacts from your list")
    public ResponseEntity<Void> removeContacts(@RequestBody List<Long> contactIds) {
        log.debug("Removing {} contacts from current user's list", contactIds.size());
        
        contactService.removeContactsFromMyList(contactIds);
        
        return ResponseEntity.noContent().build();
    }

    /**
     * Converts an AccountContact entity to a ContactResponse DTO.
     */
    private ContactResponse toContactResponse(AccountContact accountContact) {
        Contact contact = accountContact.getContact();
        long linkedCount = accountContactRepository.countByContactId(contact.getId());
        
        return ContactResponse.builder()
                .id(contact.getId())
                .contactName(contact.getContactName())
                .email(contact.getEmail())
                .phone(contact.getPhone())
                .gender(contact.getGender() != null ? contact.getGender().name() : null)
                .nickname(accountContact.getNickname())
                .linkedAccountsCount(linkedCount)
                .linkedAt(accountContact.getCreatedAt())
                .createdAt(contact.getCreatedAt())
                .build();
    }

    /**
     * Converts an AccountContact entity to a ContactSearchResult DTO.
     */
    private ContactSearchResult toSearchResult(AccountContact accountContact) {
        Contact contact = accountContact.getContact();
        String nickname = accountContact.getNickname();
        
        // Build display label
        String displayLabel = contact.getContactName();
        if (nickname != null && !nickname.isBlank()) {
            displayLabel = contact.getContactName() + " (" + nickname + ")";
        }
        
        return ContactSearchResult.builder()
                .id(contact.getId())
                .contactName(contact.getContactName())
                .email(contact.getEmail())
                .phone(contact.getPhone())
                .gender(contact.getGender() != null ? contact.getGender().name() : null)
                .nickname(nickname)
                .displayLabel(displayLabel)
                .build();
    }
}
