package com.myvipass.appointment.service;

import com.myvipass.appointment.dto.AppointmentEventResponse;
import com.myvipass.appointment.dto.AppointmentResponse;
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
    private final VisitorService visitorService;
    private final QrCodeService qrCodeService;
    private final EmailService emailService;
    private final AppointmentMapper appointmentMapper;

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
}
