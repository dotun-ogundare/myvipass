package com.myvipass.appointment.mapper;

import com.myvipass.appointment.dto.AppointmentResponse;
import com.myvipass.appointment.dto.CreateAppointmentRequest;
import com.myvipass.appointment.dto.UpdateAppointmentRequest;
import com.myvipass.appointment.entity.Appointment;
import com.myvipass.membership.entity.DomainMembership;
import com.myvipass.visitor.entity.Visitor;
import org.mapstruct.*;

/**
 * MapStruct mapper for Appointment entity and DTOs.
 */
@Mapper(
    componentModel = "spring",
    unmappedTargetPolicy = ReportingPolicy.IGNORE,
    nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE
)
public interface AppointmentMapper {

    /**
     * Maps Appointment entity to response DTO.
     */
    @Mapping(source = "host.id", target = "hostMembershipId")
    @Mapping(source = "host.account.fullName", target = "hostName")
    @Mapping(source = "host.account.email", target = "hostEmail")
    @Mapping(source = "host.account.phone", target = "hostPhone")
    @Mapping(source = "host.userProfile.position", target = "hostPosition")
    @Mapping(source = "host.userProfile.location", target = "hostLocation")
    @Mapping(source = "visitor.id", target = "visitorId")
    @Mapping(source = "visitor.fullName", target = "visitorName")
    @Mapping(source = "visitor.email", target = "visitorEmail")
    @Mapping(source = "visitor.phone", target = "visitorPhone")
    @Mapping(source = "visitor.gender", target = "visitorGender")
    AppointmentResponse toResponse(Appointment appointment);

    /**
     * Partial update of appointment from update request.
     */
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void updateAppointmentFromRequest(UpdateAppointmentRequest request, @MappingTarget Appointment appointment);
}
