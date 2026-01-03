package com.myvipass.auth.repository;

import com.myvipass.auth.entity.AccountSetupToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository for account setup tokens.
 */
@Repository
public interface AccountSetupTokenRepository extends JpaRepository<AccountSetupToken, Long> {

    Optional<AccountSetupToken> findByToken(String token);

    Optional<AccountSetupToken> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<AccountSetupToken> findByDomainIdAndUsed(Long domainId, boolean used);
}
