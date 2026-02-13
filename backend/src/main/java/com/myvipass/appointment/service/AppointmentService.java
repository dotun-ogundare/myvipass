package com.myvipass.appointment.service;

import com.myvipass.appointment.dto.AppointmentEventResponse;
import com.myvipass.appointment.dto.AppointmentResponse;
import com.myvipass.appointment.dto.CheckInRequest;
import com.myvipass.appointment.dto.CheckInResponse;
import com.myvipass.appointment.dto.CreateAppointmentRequest;
import com.myvipass.appointment.dto.UpdateAppointmentRequest;
import com.myvipass.appointment.entity.Appointment;
import com.myvipass.appointment.entity.AppointmentEvent;
import com.myvipass.appointment.mapper.AppointmentMapper;
import com.myvipass.appointment.repository.AppointmentEventRepository;
import com.myvipass.appointment.repository.AppointmentRepository;
import com.myvipass.common.enums.AppointmentEventType;
import com.myvipass.common.enums.AppointmentStatus;
import com.myvipass.common.exception.ResourceNotFoundException;
import com.myvipass.common.exception.ValidationException;
import com.myvipass.common.security.DomainContextHolder;
import com.myvipass.common.service.QrCodeService;
import com.myvipass.contact.service.ContactService;
import com.myvipass.domain.entity.Domain;
import com.myvipass.domain.repository.DomainRepository;
import com.myvipass.membership.entity.DomainMembership;
import com.myvipass.membership.repository.DomainMembershipRepository;
import com.myvipass.messaging.service.EmailService;
import com.myvipass.visitor.entity.Visitor;
import com.myvipass.visitor.service.VisitorService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Service for managing appointments.
 * 
 * <p>Handles appointment creation, updates, cancellations, and notifications.</p>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final AppointmentEventRepository appointmentEventRepository;
    private final DomainMembershipRepository membershipRepository;
    private final DomainRepository domainRepository;
    private final VisitorService visitorService;
    private final QrCodeService qrCodeService;
    private final EmailService emailService;
    private final AppointmentMapper appointmentMapper;
    private final ContactService contactService;

    /**
     * Creates a new appointment.
     * 
     * <p>Steps:</p>
     * <ol>
     *   <li>Find or create visitor</li>
     *   <li>Validate visitor is not blacklisted</li>
     *   <li>Generate QR code and/or SMS code</li>
     *   <li>Create appointment</li>
     *   <li>Send email notification to visitor</li>
     *   <li>Log event</li>
     * </ol>
     * 
     * @param request appointment creation details
     * @return created appointment
     */
    @Transactional
    public AppointmentResponse createAppointment(CreateAppointmentRequest request) {
        Long domainId = DomainContextHolder.getActiveDomainId();
        DomainMembership host = getCurrentUserMembership();

        log.info("Creating appointment for visitor {} by host {}", 
                request.getVisitorEmail(), host.getId());

        // Validate appointment times
        validateAppointmentTimes(request.getAppointmentStart(), request.getAppointmentEnd());

        // Find or create visitor
        Visitor visitor = visitorService.findOrCreateVisitor(
            request.getVisitorName(),
            request.getVisitorEmail(),
            request.getVisitorPhone(),
            request.getVisitorGender()
        );

        // Check if visitor is blacklisted
        if (visitor.getIsBlacklisted()) {
            throw new ValidationException("Cannot create appointment for blacklisted visitor: " + visitor.getFullName());
        }

        // Generate access codes
        String qrPayload = qrCodeService.generateQrPayload();
        String smsCode = request.getUseSmsCode() ? qrCodeService.generateSmsCode() : null;

        // Create appointment
        Appointment appointment = Appointment.builder()
            .host(host)
            .visitor(visitor)
            .appointmentStart(request.getAppointmentStart())
            .appointmentEnd(request.getAppointmentEnd())
            .purpose(request.getPurpose())
            .securityNote(request.getSecurityNote())
            .visitorNote(request.getVisitorNote())
            .identityMeans(request.getIdentityMeans())
            .permittedCompanionCount(request.getPermittedCompanionCount())
            .permitVehicle(request.getPermitVehicle())
            .expectedVehicleCount(request.getExpectedVehicleCount())
            .vehicleDescription(request.getVehicleDescription())
            .isPaidEvent(request.getIsPaidEvent())
            .paymentReference(request.getPaymentReference())
            .useSmsCode(request.getUseSmsCode())
            .smsCode(smsCode)
            .qrUuidEncrypted(qrPayload)
            .status(AppointmentStatus.ACTIVE)
            .build();
        
        appointment.setDomainId(domainId);

        Appointment savedAppointment = appointmentRepository.save(appointment);

        // Log event
        logAppointmentEvent(savedAppointment, AppointmentEventType.CREATED, host, "Appointment created");

        // Save visitor as contact if requested
        if (Boolean.TRUE.equals(request.getSaveVisitor())) {
            try {
                contactService.findOrCreateAndLinkContact(
                    host.getAccount(),
                    request.getVisitorName(),
                    request.getVisitorEmail(),
                    request.getVisitorPhone(),
                    request.getVisitorGender(),
                    request.getVisitorNickname()
                );
                log.info("Visitor saved as contact for account {}", host.getAccount().getId());
            } catch (Exception e) {
                // Don't fail appointment creation if contact save fails
                log.warn("Failed to save visitor as contact: {}", e.getMessage());
            }
        }

        // Send email notification to visitor
        sendVisitorNotification(savedAppointment);

        log.info("Appointment {} created successfully", savedAppointment.getId());

        return appointmentMapper.toResponse(savedAppointment);
    }

    /**
     * Updates an existing appointment.
     * 
     * <p>Can only update ACTIVE appointments.</p>
     * 
     * @param appointmentId appointment ID
     * @param request update details
     * @return updated appointment
     */
    @Transactional
    public AppointmentResponse updateAppointment(Long appointmentId, UpdateAppointmentRequest request) {
        Long domainId = DomainContextHolder.getActiveDomainId();
        DomainMembership currentUser = getCurrentUserMembership();

        Appointment appointment = appointmentRepository.findByIdAndDomainId(appointmentId, domainId)
            .orElseThrow(() -> ResourceNotFoundException.of("Appointment", appointmentId));

        // Only ACTIVE appointments can be updated
        if (appointment.getStatus() != AppointmentStatus.ACTIVE) {
            throw new ValidationException("Can only update ACTIVE appointments. Current status: " + appointment.getStatus());
        }

        // Track if date/time changed for email notification
        boolean dateTimeChanged = false;
        LocalDateTime oldStart = appointment.getAppointmentStart();
        LocalDateTime oldEnd = appointment.getAppointmentEnd();

        // Validate new times if provided
        if (request.getAppointmentStart() != null || request.getAppointmentEnd() != null) {
            LocalDateTime start = request.getAppointmentStart() != null ? 
                request.getAppointmentStart() : appointment.getAppointmentStart();
            LocalDateTime end = request.getAppointmentEnd() != null ? 
                request.getAppointmentEnd() : appointment.getAppointmentEnd();
            validateAppointmentTimes(start, end);
            
            // Check if date/time changed
            dateTimeChanged = (request.getAppointmentStart() != null && !request.getAppointmentStart().equals(oldStart)) ||
                             (request.getAppointmentEnd() != null && !request.getAppointmentEnd().equals(oldEnd));
        }

        // Update fields
        appointmentMapper.updateAppointmentFromRequest(request, appointment);

        Appointment updatedAppointment = appointmentRepository.save(appointment);

        // Log event
        String eventNote = dateTimeChanged ? "Appointment date/time updated" : "Appointment updated";
        logAppointmentEvent(updatedAppointment, AppointmentEventType.UPDATED, currentUser, eventNote);

        // Send email notification if date/time changed
        if (dateTimeChanged) {
            sendDateTimeChangeNotification(updatedAppointment, oldStart, oldEnd);
        }

        log.info("Appointment {} updated successfully. Date/time changed: {}", appointmentId, dateTimeChanged);

        return appointmentMapper.toResponse(updatedAppointment);
    }

    /**
     * Cancels an appointment.
     * 
     * @param appointmentId appointment ID
     */
    @Transactional
    public void cancelAppointment(Long appointmentId) {
        Long domainId = DomainContextHolder.getActiveDomainId();
        DomainMembership currentUser = getCurrentUserMembership();

        Appointment appointment = appointmentRepository.findByIdAndDomainId(appointmentId, domainId)
            .orElseThrow(() -> ResourceNotFoundException.of("Appointment", appointmentId));

        appointment.cancel();
        appointmentRepository.save(appointment);

        // Log event
        logAppointmentEvent(appointment, AppointmentEventType.CANCELED, currentUser, "Appointment canceled by host");

        // Send cancellation notification to visitor
        sendCancellationNotification(appointment);

        log.info("Appointment {} canceled", appointmentId);
    }

    /**
     * Gets appointment by ID.
     */
    @Transactional(readOnly = true)
    public AppointmentResponse getAppointmentById(Long appointmentId) {
        Long domainId = DomainContextHolder.getActiveDomainId();

        Appointment appointment = appointmentRepository.findByIdAndDomainId(appointmentId, domainId)
            .orElseThrow(() -> ResourceNotFoundException.of("Appointment", appointmentId));

        return appointmentMapper.toResponse(appointment);
    }

    /**
     * Gets all appointments in domain (paginated).
     */
    @Transactional(readOnly = true)
    public Page<AppointmentResponse> getAllAppointments(Pageable pageable) {
        Long domainId = DomainContextHolder.getActiveDomainId();

        return appointmentRepository.findByDomainId(domainId, pageable)
            .map(appointmentMapper::toResponse);
    }

    /**
     * Gets appointments created by current user.
     */
    @Transactional(readOnly = true)
    public Page<AppointmentResponse> getMyAppointments(Pageable pageable) {
        Long domainId = DomainContextHolder.getActiveDomainId();
        DomainMembership currentUser = getCurrentUserMembership();

        return appointmentRepository.findByDomainIdAndHostId(domainId, currentUser.getId(), pageable)
            .map(appointmentMapper::toResponse);
    }

    /**
     * Gets appointments by status.
     */
    @Transactional(readOnly = true)
    public Page<AppointmentResponse> getAppointmentsByStatus(AppointmentStatus status, Pageable pageable) {
        Long domainId = DomainContextHolder.getActiveDomainId();

        return appointmentRepository.findByDomainIdAndStatus(domainId, status, pageable)
            .map(appointmentMapper::toResponse);
    }

    /**
     * Gets all appointments for a visitor by their email (across all domains).
     * This allows visitors to see all invitations they have received.
     * Does not require domain context as it searches across all domains.
     */
    @Transactional(readOnly = true)
    public Page<AppointmentResponse> getAppointmentsByVisitorEmail(String visitorEmail, Pageable pageable) {
        log.info("Fetching appointments for visitor email: {}", visitorEmail);
        
        Page<Appointment> appointmentsPage = appointmentRepository.findByVisitorEmail(visitorEmail, pageable);
        
        // Collect all unique domain IDs
        Set<Long> domainIds = appointmentsPage.getContent().stream()
            .map(Appointment::getDomainId)
            .collect(Collectors.toSet());
        
        // Batch fetch all domains and create a map
        Map<Long, Domain> domainMap = domainRepository.findAllById(domainIds).stream()
            .collect(Collectors.toMap(Domain::getId, d -> d));
        
        // Map appointments to responses and enrich with domain info
        return appointmentsPage.map(appointment -> {
            AppointmentResponse response = appointmentMapper.toResponse(appointment);
            Domain domain = domainMap.get(appointment.getDomainId());
            if (domain != null) {
                response.setDomainName(domain.getName());
                response.setDomainLogoUrl(domain.getLogoUrl());
            }
            return response;
        });
    }

    /**
     * Gets appointment history (events).
     */
    @Transactional(readOnly = true)
    public List<AppointmentEventResponse> getAppointmentHistory(Long appointmentId) {
        Long domainId = DomainContextHolder.getActiveDomainId();

        // Verify appointment exists
        appointmentRepository.findByIdAndDomainId(appointmentId, domainId)
            .orElseThrow(() -> ResourceNotFoundException.of("Appointment", appointmentId));

        List<AppointmentEvent> events = appointmentEventRepository.findByAppointmentIdAndDomainId(appointmentId, domainId);
        
        // Map to DTOs
        return events.stream()
            .map(event -> AppointmentEventResponse.builder()
                .id(event.getId())
                .eventType(event.getEventType())
                .performedBy(event.getPerformedBy() != null ? event.getPerformedBy().getAccount().getFullName() : "System")
                .eventNote(event.getEventNote())
                .createdAt(event.getCreatedAt())
                .build())
            .toList();
    }

    /**
     * Expires old ACTIVE appointments (scheduled job).
     */
    @Transactional
    public void expireOldAppointments() {
        Long domainId = DomainContextHolder.getActiveDomainId();
        LocalDateTime now = LocalDateTime.now();

        List<Appointment> expiredAppointments = appointmentRepository.findExpiredActiveAppointments(domainId, now);

        for (Appointment appointment : expiredAppointments) {
            appointment.expire();
            appointmentRepository.save(appointment);

            // Log system event
            logAppointmentEvent(appointment, AppointmentEventType.EXPIRED, null, "Appointment expired automatically");
        }

        if (!expiredAppointments.isEmpty()) {
            log.info("Expired {} appointments in domain {}", expiredAppointments.size(), domainId);
        }
    }

    /**
     * Sends email notification to visitor with appointment details and QR code.
     * Must be called AFTER transaction commits to ensure all data is available.
     */
    private void sendVisitorNotification(Appointment appointment) {
        try {
            // Eagerly fetch all required data BEFORE calling async method
            String visitorEmail = appointment.getVisitor().getEmail();
            if (visitorEmail == null || visitorEmail.isBlank()) {
                log.warn("Cannot send notification: visitor {} has no email", appointment.getVisitor().getId());
                return;
            }

            String visitorName = appointment.getVisitor().getFullName();
            String hostName = appointment.getHost().getAccount().getFullName();
            String domainName = appointment.getHost().getDomain().getName();

            log.info("Preparing to send notification to visitor email: {} for domain: {}", visitorEmail, domainName);

            // Generate QR code image
            byte[] qrCodeImage = qrCodeService.generateQrCodeImage(appointment.getQrUuidEncrypted());

            // Send email with all data explicitly passed
            emailService.sendAppointmentNotificationWithData(
                visitorEmail,
                visitorName,
                hostName,
                domainName,
                appointment.getAppointmentStart(),
                appointment.getAppointmentEnd(),
                appointment.getPurpose(),
                appointment.getVisitorNote(),
                appointment.getUseSmsCode(),
                appointment.getSmsCode(),
                appointment.getIdentityMeans(),
                qrCodeImage
            );

            log.info("Notification queued for visitor email: {}", visitorEmail);

        } catch (Exception e) {
            log.error("Failed to send visitor notification for appointment {}", appointment.getId(), e);
            // Don't fail the appointment creation if email fails
        }
    }

    /**
     * Sends email notification when appointment date/time is changed.
     */
    private void sendDateTimeChangeNotification(Appointment appointment, LocalDateTime oldStart, LocalDateTime oldEnd) {
        try {
            // Eagerly fetch all required data BEFORE calling async method
            String visitorEmail = appointment.getVisitor().getEmail();
            if (visitorEmail == null || visitorEmail.isBlank()) {
                log.warn("Cannot send date/time change notification: visitor {} has no email", appointment.getVisitor().getId());
                return;
            }

            String visitorName = appointment.getVisitor().getFullName();
            String hostName = appointment.getHost().getAccount().getFullName();
            String domainName = appointment.getHost().getDomain().getName();

            log.info("Preparing to send date/time change notification to visitor email: {} for domain: {}", visitorEmail, domainName);

            // Send email
            emailService.sendAppointmentDateTimeChangeNotification(
                visitorEmail,
                visitorName,
                hostName,
                domainName,
                oldStart,
                oldEnd,
                appointment.getAppointmentStart(),
                appointment.getAppointmentEnd(),
                appointment.getPurpose()
            );

            log.info("Date/time change notification queued for visitor email: {}", visitorEmail);

        } catch (Exception e) {
            log.error("Failed to send date/time change notification for appointment {}", appointment.getId(), e);
            // Don't fail the update if email fails
        }
    }

    /**
     * Sends email notification when appointment is canceled.
     */
    private void sendCancellationNotification(Appointment appointment) {
        try {
            // Eagerly fetch all required data BEFORE calling async method
            String visitorEmail = appointment.getVisitor().getEmail();
            if (visitorEmail == null || visitorEmail.isBlank()) {
                log.warn("Cannot send cancellation notification: visitor {} has no email", appointment.getVisitor().getId());
                return;
            }

            String visitorName = appointment.getVisitor().getFullName();
            String hostName = appointment.getHost().getAccount().getFullName();
            String domainName = appointment.getHost().getDomain().getName();

            log.info("Preparing to send cancellation notification to visitor email: {} for domain: {}", visitorEmail, domainName);

            // Send email
            emailService.sendAppointmentCancellationNotification(
                visitorEmail,
                visitorName,
                hostName,
                domainName,
                appointment.getAppointmentStart(),
                appointment.getAppointmentEnd(),
                appointment.getPurpose()
            );

            log.info("Cancellation notification queued for visitor email: {}", visitorEmail);

        } catch (Exception e) {
            log.error("Failed to send cancellation notification for appointment {}", appointment.getId(), e);
            // Don't fail the cancellation if email fails
        }
    }

    /**
     * Logs an appointment event.
     */
    private void logAppointmentEvent(Appointment appointment, AppointmentEventType eventType, 
                                     DomainMembership performedBy, String eventNote) {
        AppointmentEvent event = AppointmentEvent.of(
            appointment,
            eventType,
            performedBy,
            eventNote
        );

        appointmentEventRepository.save(event);
    }

    /**
     * Validates appointment times.
     */
    private void validateAppointmentTimes(LocalDateTime start, LocalDateTime end) {
        if (start == null || end == null) {
            throw new ValidationException("Appointment start and end times are required");
        }

        if (start.isBefore(LocalDateTime.now())) {
            throw new ValidationException("Appointment start time must be in the future");
        }

        if (end.isBefore(start)) {
            throw new ValidationException("Appointment end time must be after start time");
        }

        // Reasonable duration check (e.g., max 24 hours for a single visit)
        if (end.isAfter(start.plusDays(1))) {
            throw new ValidationException("Appointment duration cannot exceed 24 hours");
        }
    }

    /**
     * Gets current user's membership in active domain.
     */
    private DomainMembership getCurrentUserMembership() {
        Long domainId = DomainContextHolder.getActiveDomainId();
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();

        return membershipRepository.findByAccountEmailAndDomainId(email, domainId)
            .orElseThrow(() -> new ResourceNotFoundException("Membership not found for current user"));
    }

    /**
     * Check in a visitor using QR code or SMS code.
     * 
     * @param request check-in request with QR or SMS code
     * @return check-in response with appointment details
     */
    @Transactional
    public CheckInResponse checkInVisitor(CheckInRequest request) {
        Long domainId = DomainContextHolder.getActiveDomainId();
        DomainMembership securityOfficer = getCurrentUserMembership();

        log.info("Processing check-in for domain {} by security officer {}", 
                domainId, securityOfficer.getId());

        // Find appointment by QR or SMS code
        Appointment appointment = findAppointmentByCode(request, domainId);

        // Validate appointment can be checked in
        CheckInResponse response = buildCheckInResponse(appointment);
        
        if (appointment.getStatus() != AppointmentStatus.ACTIVE) {
            response.setValid(false);
            response.setValidationMessage("Appointment is not active. Current status: " + appointment.getStatus());
            return response;
        }

        LocalDateTime now = LocalDateTime.now();
        if (now.isBefore(appointment.getAppointmentStart())) {
            response.setValid(false);
            response.setValidationMessage("Appointment has not started yet. Start time: " + appointment.getAppointmentStart());
            return response;
        }

        if (now.isAfter(appointment.getAppointmentEnd())) {
            response.setValid(false);
            response.setValidationMessage("Appointment has expired. End time: " + appointment.getAppointmentEnd());
            return response;
        }

        // Check in the visitor
        appointment.checkIn();
        
        // Update security notes if provided
        if (request.getSecurityNote() != null && !request.getSecurityNote().isBlank()) {
            String existingNote = appointment.getSecurityNote() != null ? appointment.getSecurityNote() : "";
            String timestamp = now.toString();
            String newNote = existingNote + (existingNote.isBlank() ? "" : "\n\n") 
                + "[" + timestamp + "] Check-in note: " + request.getSecurityNote();
            appointment.setSecurityNote(newNote);
        }

        appointment = appointmentRepository.save(appointment);

        // Log check-in event
        // Log check-in event
        AppointmentEvent event = AppointmentEvent.builder()
            .appointment(appointment)
            .eventType(AppointmentEventType.CHECKED_IN)
            .performedBy(securityOfficer)
            .eventNote("Visitor checked in. Actual companions: " + 
                      (request.getActualCompanions() != null ? request.getActualCompanions() : "N/A") +
                      ", Actual vehicles: " +
                      (request.getActualVehicles() != null ? request.getActualVehicles() : "N/A"))
            .build();
        event.setDomainId(domainId); // Explicitly set domain ID
        appointmentEventRepository.save(event);

        response.setValid(true);
        response.setValidationMessage("Check-in successful");
        response.setStatus(AppointmentStatus.CURRENT);
        response.setCheckedInAt(now);

        log.info("Successfully checked in appointment {} for visitor {}", 
                appointment.getId(), appointment.getVisitor().getFullName());

        return response;
    }

    /**
     * Find appointment by QR code or SMS code.
     */
    private Appointment findAppointmentByCode(CheckInRequest request, Long domainId) {
        if (request.getQrPayload() != null && !request.getQrPayload().isBlank()) {
            // Validate QR code signature
            if (!qrCodeService.validateQrPayload(request.getQrPayload())) {
                throw new ValidationException("Invalid QR code signature");
            }
            
            // Strip cosmetic prefix and find by clean QR payload
            String cleanPayload = qrCodeService.stripPrefix(request.getQrPayload());
            return appointmentRepository.findByQrPayloadAndDomainId(cleanPayload, domainId)
                .orElseThrow(() -> new ResourceNotFoundException("No appointment found for this QR code"));
        } 
        else if (request.getSmsCode() != null && !request.getSmsCode().isBlank()) {
            // Find by SMS code
            return appointmentRepository.findBySmsCodeAndDomainId(request.getSmsCode(), domainId)
                .orElseThrow(() -> new ResourceNotFoundException("No appointment found for this SMS code"));
        } 
        else {
            throw new ValidationException("Either QR code or SMS code is required");
        }
    }

    /**
     * Build check-in response from appointment.
     */
    private CheckInResponse buildCheckInResponse(Appointment appointment) {
        DomainMembership host = appointment.getHost();
        Visitor visitor = appointment.getVisitor();

        return CheckInResponse.builder()
            .appointmentId(appointment.getId())
            // Visitor info
            .visitorName(visitor.getFullName())
            .visitorEmail(visitor.getEmail())
            .visitorPhone(visitor.getPhone())
            .visitorGender(visitor.getGender() != null ? visitor.getGender().name() : null)
            .identityVerificationType(appointment.getIdentityMeans())
            // Host info
            .hostName(host.getAccount().getFullName())
            .hostPosition(host.getMembershipPosition())
            .hostUnit(host.getMembershipUnit())
            .hostDepartment(null) // Department not in current schema
            .hostEmail(host.getAccount().getEmail())
            .hostPhone(host.getAccount().getPhone())
            // Appointment details
            .appointmentStart(appointment.getAppointmentStart())
            .appointmentEnd(appointment.getAppointmentEnd())
            .purpose(appointment.getPurpose())
            .securityNote(appointment.getSecurityNote())
            // Companions and vehicles
            .permittedCompanions(appointment.getPermittedCompanionCount())
            .companionDetails(appointment.getPermittedCompanionCount() > 0 ? 
                appointment.getPermittedCompanionCount() + " companions permitted" : null)
            .permittedVehicles(appointment.getExpectedVehicleCount())
            .vehicleDetails(appointment.getVehicleDescription())
            // Payment
            .isPaid(appointment.getIsPaidEvent())
            .amountPaid(null) // Payment amount not stored in current schema
            // Status
            .status(appointment.getStatus())
            .build();
    }

    /**
     * Validate a QR code or SMS code without performing check-in.
     * Returns appointment details and validation status.
     * 
     * @param request validation request with QR or SMS code
     * @return response with appointment details and validation status
     */
    @Transactional(readOnly = true)
    public CheckInResponse validateCode(CheckInRequest request) {
        Long domainId = DomainContextHolder.getActiveDomainId();

        log.info("Validating code for domain {}", domainId);

        // Find appointment by QR or SMS code
        Appointment appointment = findAppointmentByCode(request, domainId);

        // Build response with appointment details
        CheckInResponse response = buildCheckInResponse(appointment);
        
        // Check status-based validity
        AppointmentStatus status = appointment.getStatus();
        
        if (status == AppointmentStatus.USED) {
            response.setValid(false);
            response.setValidationMessage("This QR code has already been used. The visitor has checked out.");
            return response;
        }
        
        if (status == AppointmentStatus.CANCELED) {
            response.setValid(false);
            response.setValidationMessage("This appointment has been canceled.");
            return response;
        }
        
        if (status == AppointmentStatus.EXPIRED) {
            response.setValid(false);
            response.setValidationMessage("This appointment has expired.");
            return response;
        }

        // For CURRENT status (already checked in), allow checkout
        if (status == AppointmentStatus.CURRENT) {
            response.setValid(true);
            response.setValidationMessage("Visitor is currently checked in. Ready for checkout.");
            return response;
        }

        // For ACTIVE status, validate time window
        if (status == AppointmentStatus.ACTIVE) {
            LocalDateTime now = LocalDateTime.now();
            
            if (now.isBefore(appointment.getAppointmentStart())) {
                response.setValid(false);
                response.setValidationMessage("Appointment has not started yet. Start time: " + appointment.getAppointmentStart());
                return response;
            }

            if (now.isAfter(appointment.getAppointmentEnd())) {
                response.setValid(false);
                response.setValidationMessage("Appointment has expired. End time: " + appointment.getAppointmentEnd());
                return response;
            }

            response.setValid(true);
            response.setValidationMessage("Valid appointment. Ready for check-in.");
            return response;
        }

        // Unknown status
        response.setValid(false);
        response.setValidationMessage("Unknown appointment status: " + status);
        return response;
    }

    /**
     * Check out a visitor using QR code or SMS code.
     * 
     * @param request check-out request with QR or SMS code
     * @return check-out response with appointment details
     */
    @Transactional
    public CheckInResponse checkOutVisitor(CheckInRequest request) {
        Long domainId = DomainContextHolder.getActiveDomainId();
        DomainMembership securityOfficer = getCurrentUserMembership();

        log.info("Processing check-out for domain {} by security officer {}", 
                domainId, securityOfficer.getId());

        // Find appointment by QR or SMS code
        Appointment appointment = findAppointmentByCode(request, domainId);

        // Build response with appointment details
        CheckInResponse response = buildCheckInResponse(appointment);
        
        // Validate appointment can be checked out
        if (appointment.getStatus() != AppointmentStatus.CURRENT) {
            response.setValid(false);
            if (appointment.getStatus() == AppointmentStatus.USED) {
                response.setValidationMessage("Visitor has already been checked out.");
            } else if (appointment.getStatus() == AppointmentStatus.ACTIVE) {
                response.setValidationMessage("Visitor has not checked in yet. Cannot check out.");
            } else {
                response.setValidationMessage("Cannot check out. Current status: " + appointment.getStatus());
            }
            return response;
        }

        // Check out the visitor
        appointment.checkOut();
        
        // Update security notes if provided
        LocalDateTime now = LocalDateTime.now();
        if (request.getSecurityNote() != null && !request.getSecurityNote().isBlank()) {
            String existingNote = appointment.getSecurityNote() != null ? appointment.getSecurityNote() : "";
            String timestamp = now.toString();
            String newNote = existingNote + (existingNote.isBlank() ? "" : "\n\n") 
                + "[" + timestamp + "] Check-out note: " + request.getSecurityNote();
            appointment.setSecurityNote(newNote);
        }

        appointment = appointmentRepository.save(appointment);

        // Log check-out event
        AppointmentEvent event = AppointmentEvent.builder()
            .appointment(appointment)
            .eventType(AppointmentEventType.CHECKED_OUT)
            .performedBy(securityOfficer)
            .eventNote("Visitor checked out by security")
            .build();
        event.setDomainId(domainId);
        appointmentEventRepository.save(event);

        response.setValid(true);
        response.setValidationMessage("Check-out successful");
        response.setStatus(AppointmentStatus.USED);

        log.info("Successfully checked out appointment {} for visitor {}", 
                appointment.getId(), appointment.getVisitor().getFullName());

        return response;
    }
}

