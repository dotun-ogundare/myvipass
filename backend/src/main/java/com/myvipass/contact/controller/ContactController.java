package com.myvipass.contact.controller;

import com.myvipass.contact.dto.ContactSearchResult;
import com.myvipass.contact.entity.AccountContact;
import com.myvipass.contact.entity.Contact;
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
