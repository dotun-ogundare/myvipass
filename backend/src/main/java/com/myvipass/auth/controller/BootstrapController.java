package com.myvipass.auth.controller;

import com.myvipass.account.entity.Account;
import com.myvipass.account.repository.AccountRepository;
import com.myvipass.common.dto.ApiResponse;
import com.myvipass.common.enums.DomainType;
import com.myvipass.common.enums.MembershipStatus;
import com.myvipass.common.enums.Role;
import com.myvipass.domain.entity.Domain;
import com.myvipass.domain.repository.DomainRepository;
import com.myvipass.membership.entity.DomainMembership;
import com.myvipass.membership.entity.DomainRole;
import com.myvipass.membership.repository.DomainMembershipRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashSet;

/**
 * Bootstrap Controller - for initial setup only.
 * Creates the first super admin account with a default domain.
 */
@RestController
@RequestMapping("/bootstrap")
@RequiredArgsConstructor
public class BootstrapController {

    private final AccountRepository accountRepository;
    private final DomainRepository domainRepository;
    private final DomainMembershipRepository membershipRepository;
    private final PasswordEncoder passwordEncoder;

    /**
     * Creates initial super admin account with default domain.
     * Only works if no accounts exist in the system.
     * 
     * @return Created account details
     */
    @PostMapping("/create-admin")
    @Transactional
    public ResponseEntity<ApiResponse<String>> createSuperAdmin(
            @RequestParam(defaultValue = "admin@myvipass.com") String email,
            @RequestParam(defaultValue = "Admin@123") String password,
            @RequestParam(defaultValue = "Super Administrator") String fullName,
            @RequestParam(defaultValue = "+2348012345678") String phone
    ) {
        // Check if any accounts exist
        long accountCount = accountRepository.count();
        if (accountCount > 0) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.<String>builder()
                    .success(false)
                    .message("System already has accounts. Cannot create initial admin.")
                    .build());
        }

        // Create super admin account
        Account admin = new Account();
        admin.setEmail(email);
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setFullName(fullName);
        admin.setPhone(phone);
        admin.setIsLocked(false);
        admin = accountRepository.save(admin);

        // Create global system domain for SUPER_ADMIN
        // Note: SUPER_ADMIN operates globally across all domains
        Domain systemDomain = new Domain();
        systemDomain.setName("Global System Access");
        systemDomain.setType(DomainType.GLOBAL);
        systemDomain.setAddress("Global");
        systemDomain = domainRepository.save(systemDomain);

        // Create membership with SUPER_ADMIN role
        DomainMembership membership = new DomainMembership();
        membership.setAccount(admin);
        membership.setDomain(systemDomain);
        membership.setMembershipStatus(MembershipStatus.ACTIVE);
        membership.setAddedBy(admin);
        membership.setRoles(new HashSet<>());
        membership = membershipRepository.save(membership);

        // Add SUPER_ADMIN role
        DomainRole superAdminRole = new DomainRole();
        superAdminRole.setMembership(membership);
        superAdminRole.setRole(Role.SUPER_ADMIN);
        membership.getRoles().add(superAdminRole);
        membershipRepository.save(membership);

        return ResponseEntity.ok(ApiResponse.success(
            "Super admin created successfully! Email: " + email + ", Password: " + password + ". System domain created.",
            "Use these credentials to login at /auth/login"
        ));
    }

    /**
     * Simple health check for bootstrap endpoint
     */
    @GetMapping("/status")
    public ResponseEntity<ApiResponse<String>> status() {
        long accountCount = accountRepository.count();
        String message = accountCount == 0 
            ? "No accounts exist. You can create the initial admin account."
            : "System has " + accountCount + " account(s). Initial setup complete.";
        
        return ResponseEntity.ok(ApiResponse.success(message, null));
    }
}
