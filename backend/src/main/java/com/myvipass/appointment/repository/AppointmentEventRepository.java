package com.myvipass.appointment.repository;

import com.myvipass.appointment.entity.AppointmentEvent;
import com.myvipass.common.enums.AppointmentEventType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for AppointmentEvent entity.
 */
@Repository
public interface AppointmentEventRepository extends JpaRepository<AppointmentEvent, Long> {

    /**
     * Find all events for an appointment.
     */
    @Query("SELECT e FROM AppointmentEvent e " +
           "LEFT JOIN FETCH e.performedBy pm " +
           "LEFT JOIN FETCH pm.account " +
           "WHERE e.appointment.id = :appointmentId " +
           "AND e.domainId = :domainId " +
           "ORDER BY e.createdAt ASC")
    List<AppointmentEvent> findByAppointmentIdAndDomainId(
        @Param("appointmentId") Long appointmentId,
        @Param("domainId") Long domainId
    );

    /**
     * Find events by type in a domain.
     */
    @Query("SELECT e FROM AppointmentEvent e " +
           "WHERE e.domainId = :domainId " +
           "AND e.eventType = :eventType " +
           "ORDER BY e.createdAt DESC")
    Page<AppointmentEvent> findByDomainIdAndEventType(
        @Param("domainId") Long domainId,
        @Param("eventType") AppointmentEventType eventType,
        Pageable pageable
    );
}
