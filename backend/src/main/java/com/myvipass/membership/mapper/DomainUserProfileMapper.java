package com.myvipass.membership.mapper;

import com.myvipass.membership.entity.DomainUserProfile;
import com.myvipass.membership.dto.DomainUserProfileRequest;
import com.myvipass.membership.dto.DomainUserProfileResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

/**
 * MapStruct mapper for DomainUserProfile entity.
 * 
 * <p>Handles entity-DTO conversions for user profile module.</p>
 */
@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface DomainUserProfileMapper {

    /**
     * Map DomainUserProfile entity to DomainUserProfileResponse DTO
     */
    DomainUserProfileResponse toResponse(DomainUserProfile profile);

    /**
     * Map DomainUserProfileRequest DTO to DomainUserProfile entity
     */
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "membership", ignore = true)
    DomainUserProfile toEntity(DomainUserProfileRequest request);

    /**
     * Update existing DomainUserProfile entity from DomainUserProfileRequest DTO
     * 
     * <p>Only non-null fields in request will update the entity.</p>
     */
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "membership", ignore = true)
    void updateEntity(DomainUserProfileRequest request, @MappingTarget DomainUserProfile profile);
}
