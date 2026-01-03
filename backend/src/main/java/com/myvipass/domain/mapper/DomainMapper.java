package com.myvipass.domain.mapper;

import com.myvipass.domain.dto.CreateDomainRequest;
import com.myvipass.domain.dto.DomainResponse;
import com.myvipass.domain.dto.UpdateDomainRequest;
import com.myvipass.domain.entity.Domain;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

/**
 * MapStruct mapper for Domain entity.
 * 
 * <p>Handles entity-DTO conversions for Domain module.</p>
 */
@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface DomainMapper {

    /**
     * Map Domain entity to DomainResponse DTO
     */
    @Mapping(target = "activeMemberCount", ignore = true)
    @Mapping(target = "chiefAdminName", ignore = true)
    @Mapping(target = "chiefAdminEmail", ignore = true)
    @Mapping(target = "chiefAdminPhone", ignore = true)
    @Mapping(source = "domainStatus", target = "status")
    @Mapping(source = "startDate", target = "eventStartDate")
    @Mapping(source = "endDate", target = "eventEndDate")
    DomainResponse toResponse(Domain domain);

    /**
     * Map CreateDomainRequest DTO to Domain entity
     */
    @Mapping(target = "id", ignore = true)
    Domain toEntity(CreateDomainRequest request);

    /**
     * Update existing Domain entity from UpdateDomainRequest DTO
     * 
     * <p>Only non-null fields in request will update the entity.</p>
     */
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "type", ignore = true)
    void updateEntity(UpdateDomainRequest request, @MappingTarget Domain domain);
}
