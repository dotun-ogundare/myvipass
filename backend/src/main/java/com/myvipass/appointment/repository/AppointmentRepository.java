package com.myvipass.appointment.repository;

import com.myvipass.appointment.entity.Appointment;
import com.myvipass.common.enums.AppointmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Repository for Appointment entity.
 * 
 * <p>All queries enforce domain isolation.</p>
 */
@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    /**
     * Find appointment by ID and domain (enforces domain isolation).
     */
    @Query("SELECT a FROM Appointment a " +
           "LEFT JOIN FETCH a.host h " +
           "LEFT JOIN FETCH h.account " +
           "LEFT JOIN FETCH h.userProfile " +
           "LEFT JOIN FETCH a.visitor v " +
           "WHERE a.id = :id AND a.domainId = :domainId")
    Optional<Appointment> findByIdAndDomainId(
        @Param("id") Long id,
        @Param("domainId") Long domainId
    );

    /**
     * Find all appointments in a domain with pagination.
     */
    @Query("SELECT a FROM Appointment a " +
           "WHERE a.domainId = :domainId " +
           "ORDER BY a.appointmentStart DESC")
    Page<Appointment> findByDomainId(
        @Param("domainId") Long domainId,
        Pageable pageable
    );

    /**
     * Find appointments created by a specific host.
     */
    @Query("SELECT a FROM Appointment a " +
           "WHERE a.domainId = :domainId " +
           "AND a.host.id = :hostMembershipId " +
           "ORDER BY a.appointmentStart DESC")
    Page<Appointment> findByDomainIdAndHostId(
        @Param("domainId") Long domainId,
        @Param("hostMembershipId") Long hostMembershipId,
        Pageable pageable
    );

    /**
     * Find appointments by status.
     */
    @Query("SELECT a FROM Appointment a " +
           "WHERE a.domainId = :domainId " +
           "AND a.status = :status " +
           "ORDER BY a.appointmentStart DESC")
    Page<Appointment> findByDomainIdAndStatus(
        @Param("domainId") Long domainId,
        @Param("status") AppointmentStatus status,
        Pageable pageable
    );

    /**
     * Find appointment by QR code payload.
     */
    @Query("SELECT a FROM Appointment a " +
           "LEFT JOIN FETCH a.visitor v " +
           "LEFT JOIN FETCH a.host h " +
           "WHERE a.qrUuidEncrypted = :qrPayload " +
           "AND a.domainId = :domainId")
    Optional<Appointment> findByQrPayloadAndDomainId(
        @Param("qrPayload") String qrPayload,
        @Param("domainId") Long domainId
    );

    /**
     * Find appointment by SMS code.
     */
    @Query("SELECT a FROM Appointment a " +
           "LEFT JOIN FETCH a.visitor v " +
           "LEFT JOIN FETCH a.host h " +
           "WHERE a.smsCode = :smsCode " +
           "AND a.domainId = :domainId " +
           "AND a.useSmsCode = true")
    Optional<Appointment> findBySmsCodeAndDomainId(
        @Param("smsCode") String smsCode,
        @Param("domainId") Long domainId
    );

    /**
     * Find appointments for a visitor.
     */
    @Query("SELECT a FROM Appointment a " +
           "WHERE a.domainId = :domainId " +
           "AND a.visitor.id = :visitorId " +
           "ORDER BY a.appointmentStart DESC")
    Page<Appointment> findByDomainIdAndVisitorId(
        @Param("domainId") Long domainId,
        @Param("visitorId") Long visitorId,
        Pageable pageable
    );

    /**
     * Find expired ACTIVE appointments that need to be marked as EXPIRED.
     */
    @Query("SELECT a FROM Appointment a " +
           "WHERE a.domainId = :domainId " +
           "AND a.status = 'ACTIVE' " +
           "AND a.appointmentEnd < :now")
    List<Appointment> findExpiredActiveAppointments(
        @Param("domainId") Long domainId,
        @Param("now") LocalDateTime now
    );

    /**
     * Count active appointments for a visitor in a domain.
     */
    @Query("SELECT COUNT(a) FROM Appointment a " +
           "WHERE a.domainId = :domainId " +
           "AND a.visitor.id = :visitorId " +
           "AND a.status = 'ACTIVE'")
    long countActiveAppointmentsForVisitor(
        @Param("domainId") Long domainId,
        @Param("visitorId") Long visitorId
    );

    /**
     * Find upcoming appointments (starting in the next 24 hours).
     */
    @Query("SELECT a FROM Appointment a " +
           "WHERE a.domainId = :domainId " +
           "AND a.status = 'ACTIVE' " +
           "AND a.appointmentStart BETWEEN :now AND :tomorrow " +
           "ORDER BY a.appointmentStart ASC")
    List<Appointment> findUpcomingAppointments(
        @Param("domainId") Long domainId,
        @Param("now") LocalDateTime now,
        @Param("tomorrow") LocalDateTime tomorrow
    );

    /**
     * Find all appointments for a visitor by email (across all domains).
     * Used to show a visitor all invitations they have received.
     */
    @Query("SELECT a FROM Appointment a " +
           "LEFT JOIN FETCH a.visitor v " +
           "LEFT JOIN FETCH a.host h " +
           "LEFT JOIN FETCH h.account " +
           "LEFT JOIN FETCH h.domain d " +
           "WHERE v.email = :visitorEmail " +
           "ORDER BY a.appointmentStart DESC")
    Page<Appointment> findByVisitorEmail(
        @Param("visitorEmail") String visitorEmail,
        Pageable pageable
    );
}
