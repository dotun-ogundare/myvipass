package com.myvipass.account.mapper;

import com.myvipass.account.dto.AccountResponse;
import com.myvipass.account.dto.CreateAccountRequest;
import com.myvipass.account.entity.Account;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

/**
 * MapStruct mapper for Account entity.
 * 
 * <p>Handles entity-DTO conversions for Account module.</p>
 */
@Mapper(componentModel = "spring")
public interface AccountMapper {

    /**
     * Map Account entity to AccountResponse DTO
     */
    AccountResponse toResponse(Account account);

    /**
     * Map CreateAccountRequest DTO to Account entity
     * 
     * <p>Password must be BCrypt encoded before persistence.</p>
     */
    @Mapping(target = "id", ignore = true)
    Account toEntity(CreateAccountRequest request);
}
