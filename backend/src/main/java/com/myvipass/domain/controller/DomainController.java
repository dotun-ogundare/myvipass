package com.myvipass.domain.controller;

import com.myvipass.common.dto.ApiResponse;
import com.myvipass.common.dto.PageResponse;
import com.myvipass.common.enums.DomainType;
import com.myvipass.domain.dto.CreateDomainRequest;
import com.myvipass.domain.dto.DomainOnboardingRequest;
import com.myvipass.domain.dto.DomainOnboardingResponse;
import com.myvipass.domain.dto.DomainResponse;
import com.myvipass.domain.dto.UpdateDomainRequest;
import com.myvipass.domain.service.DomainOnboardingService;
import com.myvipass.domain.service.DomainService;
import com.myvipass.common.security.SecurityAnnotations.RequiresDomainAdmin;
import com.myvipass.common.security.SecurityAnnotations.RequiresDomainChiefAdmin;
import com.myvipass.common.security.SecurityAnnotations.RequiresSuperAdmin;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;

/**
 * Domain management REST controller.
 * 
 * <p>Handles domain CRUD operations and lifecycle management.</p>
 * 
 * <p><b>Protected Endpoints:</b></p>
 * <ul>
 *   <li>POST /api/v1/domains - Create domain (SUPER_ADMIN only)</li>
 *   <li>GET /api/v1/domains - List domains (SUPER_ADMIN or DOMAIN_CHIEF_ADMIN)</li>
 *   <li>GET /api/v1/domains/{id} - Get domain details (SUPER_ADMIN or DOMAIN_CHIEF_ADMIN)</li>
 *   <li>PUT /api/v1/domains/{id} - Update domain (SUPER_ADMIN or DOMAIN_CHIEF_ADMIN)</li>
 *   <li>POST /api/v1/domains/{id}/suspend - Suspend domain (SUPER_ADMIN only)</li>
 *   <li>POST /api/v1/domains/{id}/activate - Activate domain (SUPER_ADMIN only)</li>
 *   <li>POST /api/v1/domains/{id}/archive - Archive domain (SUPER_ADMIN only)</li>
 * </ul>
 */
@Slf4j
@RestController
@RequestMapping("/domains")
@RequiredArgsConstructor
public class DomainController {

    private final DomainService domainService;
    private final DomainOnboardingService domainOnboardingService;

    /**
     * Create a new domain.
     * 
     * <p>Only SUPER_ADMIN can create domains.</p>
     * 
     * @param request domain details
     * @return created domain
     */
    @RequiresSuperAdmin
    @PostMapping
    public ResponseEntity<ApiResponse<DomainResponse>> createDomain(
            @Valid @RequestBody CreateDomainRequest request) {
        log.info("Create domain request: {} ({})", request.getName(), request.getType());
        
        DomainResponse response = domainService.createDomain(request);
        
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Domain created successfully.", response));
    }

    /**
     * Onboard a new client/domain with chief admin setup.
     * 
     * <p>Only SUPER_ADMIN can onboard domains. This creates the domain,
     * generates a setup token, and sends an email to the chief admin to complete their account setup.</p>
     * 
     * @param request domain onboarding details (JSON)
     * @param logoFile optional logo file
     * @return onboarding response with domain and admin details
     */
    @RequiresSuperAdmin
    @PostMapping(value = "/onboard", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<DomainOnboardingResponse>> onboardDomain(
            @Valid @RequestPart("data") DomainOnboardingRequest request,
            @RequestPart(value = "logo", required = false) MultipartFile logoFile) {
        log.info("Onboard domain request: {} with admin email: {}", 
                request.getDomainName(), request.getAdminEmail());
        
        DomainOnboardingResponse response = domainOnboardingService.onboardDomain(request, logoFile);
        
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Domain onboarded successfully. Setup email sent.", response));
    }

    /**
     * Get domain by ID.
     * 
     * <p>SUPER_ADMIN, DOMAIN_CHIEF_ADMIN, or DOMAIN_ADMIN can view domains.</p>
     * 
     * @param domainId domain ID
     * @return domain details
     */
    @RequiresDomainAdmin
    @GetMapping("/{domainId}")
    public ResponseEntity<ApiResponse<DomainResponse>> getDomainById(@PathVariable Long domainId) {
        log.info("Get domain request for ID: {}", domainId);
        
        DomainResponse response = domainService.getDomainById(domainId);
        
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    /**
     * Get all active domains with pagination.
     * 
     * <p>Only SUPER_ADMIN can list domains. DOMAIN_CHIEF_ADMIN should not access this endpoint.</p>
     * 
     * @param pageable pagination parameters
     * @return page of active domains
     */
    @RequiresSuperAdmin
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<DomainResponse>>> getAllActiveDomains(
            @PageableDefault(size = 20) Pageable pageable) {
        log.info("Get all active domains request");
        
        Page<DomainResponse> page = domainService.getAllActiveDomains(pageable);
        
        return ResponseEntity.ok(ApiResponse.success(PageResponse.from(page)));
    }

    /**
     * Get all domains (including inactive) for super admin dashboard.
     * 
     * <p>Only SUPER_ADMIN can view all domains including inactive ones.</p>
     * 
     * @param pageable pagination parameters
     * @return page of all domains
     */
    @RequiresSuperAdmin
    @GetMapping("/all")
    public ResponseEntity<ApiResponse<PageResponse<DomainResponse>>> getAllDomains(
            @PageableDefault(size = 1000) Pageable pageable) {
        log.info("Get all domains request (including inactive)");
        
        Page<DomainResponse> page = domainService.getAllDomainsWithPagination(pageable);
        
        return ResponseEntity.ok(ApiResponse.success(PageResponse.from(page)));
    }

    /**
     * Get domains by type.
     * 
     * <p>Only SUPER_ADMIN can filter domains. DOMAIN_CHIEF_ADMIN should not access this endpoint.</p>
     * 
     * @param type domain type
     * @param pageable pagination parameters
     * @return page of domains
     */
    @RequiresSuperAdmin
    @GetMapping("/type/{type}")
    public ResponseEntity<ApiResponse<PageResponse<DomainResponse>>> getDomainsByType(
            @PathVariable DomainType type,
            @PageableDefault(size = 20) Pageable pageable) {
        log.info("Get domains by type: {}", type);
        
        Page<DomainResponse> page = domainService.getDomainsByType(type, pageable);
        
        return ResponseEntity.ok(ApiResponse.success(PageResponse.from(page)));
    }

    /**
     * Search domains by name.
     * 
     * <p>Only SUPER_ADMIN can search domains. DOMAIN_CHIEF_ADMIN should not access this endpoint.</p>
     * 
     * @param name name search pattern
     * @param pageable pagination parameters
     * @return page of matching domains
     */
    @RequiresSuperAdmin
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<PageResponse<DomainResponse>>> searchDomainsByName(
            @RequestParam String name,
            @PageableDefault(size = 20) Pageable pageable) {
        log.info("Search domains by name: {}", name);
        
        Page<DomainResponse> page = domainService.searchDomainsByName(name, pageable);
        
        return ResponseEntity.ok(ApiResponse.success(PageResponse.from(page)));
    }

    /**
     * Get events within date range.
     * 
     * <p>Only SUPER_ADMIN can query events. DOMAIN_CHIEF_ADMIN should not access this endpoint.</p>
     * 
     * @param startDate range start date
     * @param endDate range end date
     * @return list of event domains
     */
    @RequiresSuperAdmin
    @GetMapping("/events")
    public ResponseEntity<ApiResponse<List<DomainResponse>>> getEventsInDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        log.info("Get events in date range: {} to {}", startDate, endDate);
        
        List<DomainResponse> events = domainService.getEventsInDateRange(startDate, endDate);
        
        return ResponseEntity.ok(ApiResponse.success(events));
    }

    /**
     * Update domain details.
     * 
     * <p>SUPER_ADMIN or DOMAIN_CHIEF_ADMIN can update domains.</p>
     * 
     * @param domainId domain ID
     * @param request update details
     * @return updated domain
     */
    @RequiresDomainChiefAdmin
    @PutMapping("/{domainId}")
    public ResponseEntity<ApiResponse<DomainResponse>> updateDomain(
            @PathVariable Long domainId,
            @Valid @RequestBody UpdateDomainRequest request) {
        log.info("Update domain request for ID: {}", domainId);
        
        DomainResponse response = domainService.updateDomain(domainId, request);
        
        return ResponseEntity.ok(ApiResponse.success("Domain updated successfully.", response));
    }

    /**
     * Update domain with logo.
     * 
     * <p>SUPER_ADMIN or DOMAIN_CHIEF_ADMIN can update domains with logo upload.</p>
     * 
     * @param domainId domain ID
     * @param request update details
     * @param logoFile logo file (optional)
     * @return updated domain
     */
    @RequiresDomainChiefAdmin
    @PutMapping(value = "/{domainId}/with-logo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<DomainResponse>> updateDomainWithLogo(
            @PathVariable Long domainId,
            @Valid @RequestPart("data") UpdateDomainRequest request,
            @RequestPart(value = "logo", required = false) MultipartFile logoFile) {
        log.info("Update domain with logo request for ID: {}", domainId);
        
        DomainResponse response = domainService.updateDomainWithLogo(domainId, request, logoFile);
        
        return ResponseEntity.ok(ApiResponse.success("Domain updated successfully.", response));
    }

    /**
     * Suspend a domain.
     * 
     * <p>Only SUPER_ADMIN can suspend domains.</p>
     * 
     * @param domainId domain ID
     * @return success message
     */
    @RequiresSuperAdmin
    @PostMapping("/{domainId}/suspend")
    public ResponseEntity<ApiResponse<Void>> suspendDomain(@PathVariable Long domainId) {
        log.info("Suspend domain request for ID: {}", domainId);
        
        domainService.suspendDomain(domainId);
        
        return ResponseEntity.ok(ApiResponse.success("Domain suspended successfully."));
    }

    /**
     * Activate a domain.
     * 
     * <p>Only SUPER_ADMIN can activate domains.</p>
     * 
     * @param domainId domain ID
     * @return success message
     */
    @RequiresSuperAdmin
    @PostMapping("/{domainId}/activate")
    public ResponseEntity<ApiResponse<Void>> activateDomain(@PathVariable Long domainId) {
        log.info("Activate domain request for ID: {}", domainId);
        
        domainService.activateDomain(domainId);
        
        return ResponseEntity.ok(ApiResponse.success("Domain activated successfully."));
    }

    /**
     * Archive a domain.
     * 
     * <p>Only SUPER_ADMIN can archive domains.</p>
     * 
     * @param domainId domain ID
     * @return success message
     */
    @RequiresSuperAdmin
    @PostMapping("/{domainId}/archive")
    public ResponseEntity<ApiResponse<Void>> archiveDomain(@PathVariable Long domainId) {
        log.info("Archive domain request for ID: {}", domainId);
        
        domainService.archiveDomain(domainId);
        
        return ResponseEntity.ok(ApiResponse.success("Domain archived successfully."));
    }

    /**
     * Get domain count by type.
     * 
     * <p>SUPER_ADMIN can view statistics.</p>
     * 
     * @param type domain type
     * @return count of domains
     */
    @RequiresSuperAdmin
    @GetMapping("/count/{type}")
    public ResponseEntity<ApiResponse<Long>> countDomainsByType(@PathVariable DomainType type) {
        log.info("Count domains by type: {}", type);
        
        long count = domainService.countDomainsByType(type);
        
        return ResponseEntity.ok(ApiResponse.success(count));
    }
}
