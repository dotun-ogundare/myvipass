package com.myvipass.membership.mapper;

import com.myvipass.common.enums.Role;
import com.myvipass.membership.entity.DomainMembership;
import com.myvipass.membership.entity.DomainRole;
import com.myvipass.membership.dto.MembershipResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.Set;
import java.util.stream.Collectors;

/**
 * MapStruct mapper for DomainMembership entity.
 * 
 * <p>Handles entity-DTO conversions for Membership module.</p>
 */
@Mapper(componentModel = "spring", uses = {DomainUserProfileMapper.class})
public interface MembershipMapper {

    /**
     * Map DomainMembership entity to MembershipResponse DTO
     */
    @Mapping(source = "account.id", target = "accountId")
    @Mapping(source = "account.email", target = "accountEmail")
    @Mapping(source = "account.fullName", target = "accountFullName")
    @Mapping(source = "domain.id", target = "domainId")
    @Mapping(source = "domain.name", target = "domainName")
    @Mapping(source = "roles", target = "roles")
    @Mapping(source = "userProfile", target = "profile")
    @Mapping(source = "membershipStatus", target = "status")
    @Mapping(source = "membershipPosition", target = "membershipPosition")
    @Mapping(source = "membershipUnit", target = "membershipUnit")
    @Mapping(source = "addedBy.fullName", target = "addedByName")
    MembershipResponse toResponse(DomainMembership membership);

    /**
     * Convert Set of DomainRole to Set of Role
     */
    default Set<Role> mapRoles(Set<DomainRole> domainRoles) {
        if (domainRoles == null) {
            return null;
        }
        return domainRoles.stream()
                .map(DomainRole::getRole)
                .collect(Collectors.toSet());
    }
}
