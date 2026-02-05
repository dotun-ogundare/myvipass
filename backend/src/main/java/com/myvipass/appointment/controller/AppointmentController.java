package com.myvipass.appointment.controller;

import com.myvipass.appointment.dto.AppointmentEventResponse;
import com.myvipass.appointment.dto.AppointmentResponse;
import com.myvipass.appointment.dto.CheckInRequest;
import com.myvipass.appointment.dto.CheckInResponse;
import com.myvipass.appointment.dto.CreateAppointmentRequest;
import com.myvipass.appointment.dto.UpdateAppointmentRequest;
import com.myvipass.appointment.service.AppointmentService;
import com.myvipass.common.dto.ApiResponse;
import com.myvipass.common.enums.AppointmentStatus;
import com.myvipass.common.security.SecurityAnnotations.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST controller for appointment management.
 * 
 * <p>Allows domain users to create and manage visitor appointments.</p>
 */
@Slf4j
@RestController
@RequestMapping("/appointments")
@RequiredArgsConstructor
@Tag(name = "Appointments", description = "Appointment management APIs")
public class AppointmentController {

    private final AppointmentService appointmentService;

    /**
     * Create a new appointment.
     * 
     * <p>Any domain user can create appointments for visitors.</p>
     * 
     * @param request appointment creation details
     * @return created appointment
     */
    @PreAuthorize("hasAnyRole('DOMAIN_USER', 'DOMAIN_ADMIN', 'DOMAIN_CHIEF_ADMIN')")
    @PostMapping
    @Operation(summary = "Create appointment", description = "Create a new visitor appointment with QR code and optional SMS code")
    public ResponseEntity<ApiResponse<AppointmentResponse>> createAppointment(
            @Valid @RequestBody CreateAppointmentRequest request) {
        
        log.info("Creating appointment for visitor: {}", request.getVisitorEmail());
        
        AppointmentResponse appointment = appointmentService.createAppointment(request);
        
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Appointment created successfully", appointment));
    }

    /**
     * Update an existing appointment.
     * 
     * @param appointmentId appointment ID
     * @param request update details
     * @return updated appointment
     */
    @PreAuthorize("hasAnyRole('DOMAIN_USER', 'DOMAIN_ADMIN', 'DOMAIN_CHIEF_ADMIN')")
    @PutMapping("/{appointmentId}")
    @Operation(summary = "Update appointment", description = "Update an active appointment")
    public ResponseEntity<ApiResponse<AppointmentResponse>> updateAppointment(
            @PathVariable Long appointmentId,
            @Valid @RequestBody UpdateAppointmentRequest request) {
        
        log.info("Updating appointment: {}", appointmentId);
        
        AppointmentResponse appointment = appointmentService.updateAppointment(appointmentId, request);
        
        return ResponseEntity.ok(ApiResponse.success("Appointment updated successfully", appointment));
    }

    /**
     * Cancel an appointment.
     * 
     * @param appointmentId appointment ID
     * @return success response
     */
    @PreAuthorize("hasAnyRole('DOMAIN_USER', 'DOMAIN_ADMIN', 'DOMAIN_CHIEF_ADMIN')")
    @DeleteMapping("/{appointmentId}")
    @Operation(summary = "Cancel appointment", description = "Cancel an active appointment")
    public ResponseEntity<ApiResponse<Void>> cancelAppointment(@PathVariable Long appointmentId) {
        
        log.info("Canceling appointment: {}", appointmentId);
        
        appointmentService.cancelAppointment(appointmentId);
        
        return ResponseEntity.ok(ApiResponse.success("Appointment canceled successfully", null));
    }

    /**
     * Get appointment by ID.
     * 
     * @param appointmentId appointment ID
     * @return appointment details
     */
    @PreAuthorize("hasAnyRole('DOMAIN_USER', 'DOMAIN_ADMIN', 'DOMAIN_CHIEF_ADMIN', 'DOMAIN_SECURITY_CONTROL')")
    @GetMapping("/{appointmentId}")
    @Operation(summary = "Get appointment", description = "Get appointment details by ID")
    public ResponseEntity<ApiResponse<AppointmentResponse>> getAppointment(@PathVariable Long appointmentId) {
        
        AppointmentResponse appointment = appointmentService.getAppointmentById(appointmentId);
        
        return ResponseEntity.ok(ApiResponse.success(appointment));
    }

    /**
     * Get all appointments in domain (paginated).
     * 
     * @param pageable pagination parameters
     * @return page of appointments
     */
    @PreAuthorize("hasAnyRole('DOMAIN_ADMIN', 'DOMAIN_CHIEF_ADMIN', 'DOMAIN_SECURITY_CONTROL')")
    @GetMapping
    @Operation(summary = "Get all appointments", description = "Get all appointments in the domain (admins and security only)")
    public ResponseEntity<ApiResponse<Page<AppointmentResponse>>> getAllAppointments(
            @PageableDefault(size = 20, sort = "appointmentStart", direction = Sort.Direction.DESC) Pageable pageable) {
        
        Page<AppointmentResponse> appointments = appointmentService.getAllAppointments(pageable);
        
        return ResponseEntity.ok(ApiResponse.success(appointments));
    }

    /**
     * Get appointments created by current user.
     * 
     * @param pageable pagination parameters
     * @return page of appointments
     */
    @PreAuthorize("hasAnyRole('DOMAIN_USER', 'DOMAIN_ADMIN', 'DOMAIN_CHIEF_ADMIN')")
    @GetMapping("/my-appointments")
    @Operation(summary = "Get my appointments", description = "Get appointments created by the current user")
    public ResponseEntity<ApiResponse<Page<AppointmentResponse>>> getMyAppointments(
            @PageableDefault(size = 20, sort = "appointmentStart", direction = Sort.Direction.DESC) Pageable pageable) {
        
        Page<AppointmentResponse> appointments = appointmentService.getMyAppointments(pageable);
        
        return ResponseEntity.ok(ApiResponse.success(appointments));
    }

    /**
     * Get appointments by status.
     * 
     * @param status appointment status
     * @param pageable pagination parameters
     * @return page of appointments
     */
    @PreAuthorize("hasAnyRole('DOMAIN_ADMIN', 'DOMAIN_CHIEF_ADMIN', 'DOMAIN_SECURITY_CONTROL')")
    @GetMapping("/status/{status}")
    @Operation(summary = "Get appointments by status", description = "Get appointments filtered by status")
    public ResponseEntity<ApiResponse<Page<AppointmentResponse>>> getAppointmentsByStatus(
            @PathVariable AppointmentStatus status,
            @PageableDefault(size = 20, sort = "appointmentStart", direction = Sort.Direction.DESC) Pageable pageable) {
        
        Page<AppointmentResponse> appointments = appointmentService.getAppointmentsByStatus(status, pageable);
        
        return ResponseEntity.ok(ApiResponse.success(appointments));
    }

    /**
     * Get appointment history (events).
     * 
     * @param appointmentId appointment ID
     * @return list of events
     */
    @PreAuthorize("hasAnyRole('DOMAIN_USER', 'DOMAIN_ADMIN', 'DOMAIN_CHIEF_ADMIN', 'DOMAIN_SECURITY_CONTROL')")
    @GetMapping("/{appointmentId}/history")
    @Operation(summary = "Get appointment history", description = "Get timeline of events for an appointment")
    public ResponseEntity<ApiResponse<List<AppointmentEventResponse>>> getAppointmentHistory(
            @PathVariable Long appointmentId) {
        
        List<AppointmentEventResponse> events = appointmentService.getAppointmentHistory(appointmentId);
        
        return ResponseEntity.ok(ApiResponse.success(events));
    }

    /**
     * Check in a visitor using QR code or SMS code.
     * 
     * <p>Security personnel scan QR code or enter SMS code to check in visitors.</p>
     * 
     * @param request check-in request
     * @return check-in response with appointment details
     */
    @PreAuthorize("hasAnyRole('DOMAIN_SECURITY_CONTROL', 'DOMAIN_ADMIN', 'DOMAIN_CHIEF_ADMIN')")
    @PostMapping("/check-in")
    @Operation(summary = "Check in visitor", description = "Check in a visitor using QR code or SMS code")
    public ResponseEntity<ApiResponse<CheckInResponse>> checkInVisitor(
            @Valid @RequestBody CheckInRequest request) {
        
        CheckInResponse response = appointmentService.checkInVisitor(request);
        
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    /**
     * Validate a QR code or SMS code without performing check-in.
     * 
     * <p>Security personnel scan QR code or enter SMS code to view appointment details
     * before deciding to check in the visitor.</p>
     * 
     * @param request validation request with QR or SMS code
     * @return response with appointment details and validation status
     */
    @PreAuthorize("hasAnyRole('DOMAIN_SECURITY_CONTROL', 'DOMAIN_ADMIN', 'DOMAIN_CHIEF_ADMIN')")
    @PostMapping("/validate")
    @Operation(summary = "Validate QR/SMS code", description = "Validate a QR code or SMS code and get appointment details without checking in")
    public ResponseEntity<ApiResponse<CheckInResponse>> validateCode(
            @Valid @RequestBody CheckInRequest request) {
        
        CheckInResponse response = appointmentService.validateCode(request);
        
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    /**
     * Check out a visitor using QR code or SMS code.
     * 
     * <p>Security personnel scan QR code or enter SMS code to check out visitors who are currently on premises.</p>
     * 
     * @param request check-out request
     * @return check-out response with appointment details
     */
    @PreAuthorize("hasAnyRole('DOMAIN_SECURITY_CONTROL', 'DOMAIN_ADMIN', 'DOMAIN_CHIEF_ADMIN')")
    @PostMapping("/check-out")
    @Operation(summary = "Check out visitor", description = "Check out a visitor who is currently on premises")
    public ResponseEntity<ApiResponse<CheckInResponse>> checkOutVisitor(
            @Valid @RequestBody CheckInRequest request) {
        
        CheckInResponse response = appointmentService.checkOutVisitor(request);
        
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    /**
     * Get all appointments for the currently authenticated user's email.
     * This endpoint allows users to view all appointments/invitations they have received
     * across all domains, regardless of whether they belong to those domains.
     * 
     * @param pageable pagination parameters
     * @return page of appointments for the user's email
     */
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/my-invitations")
    @Operation(summary = "Get my invitations", description = "Get all appointments received for my email address across all domains")
    public ResponseEntity<ApiResponse<Page<AppointmentResponse>>> getMyInvitations(
            @PageableDefault(size = 20, sort = "appointmentStart", direction = Sort.Direction.DESC) Pageable pageable) {
        
        // Get current user's email from security context
        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        
        log.info("Fetching invitations for user: {}", userEmail);
        
        Page<AppointmentResponse> appointments = appointmentService.getAppointmentsByVisitorEmail(userEmail, pageable);
        
        return ResponseEntity.ok(ApiResponse.success(appointments));
    }
}

