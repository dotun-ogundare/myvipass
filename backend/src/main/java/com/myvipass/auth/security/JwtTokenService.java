package com.myvipass.auth.security;

import com.myvipass.common.enums.Role;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * JWT Token Service - handles creation and validation of JWT tokens.
 * 
 * <p><b>Token Structure:</b></p>
 * <pre>
 * {
 *   "sub": "user@example.com",           // Subject (email)
 *   "accountId": 123,                    // Account ID
 *   "domainId": 456,                     // Active domain ID
 *   "membershipId": 789,                 // Membership ID in active domain
 *   "roles": ["DOMAIN_USER", "..."],     // Roles in active domain
 *   "iat": 1640000000,                   // Issued at
 *   "exp": 1640086400                    // Expiration
 * }
 * </pre>
 * 
 * <p><b>Security:</b></p>
 * <ul>
 *   <li>Tokens signed with HMAC-SHA256</li>
 *   <li>Secret key minimum 256 bits</li>
 *   <li>Configurable expiration time</li>
 *   <li>Signature validation on every request</li>
 * </ul>
 */
@Slf4j
@Service
public class JwtTokenService {

    private final SecretKey secretKey;
    private final long expirationMs;

    public JwtTokenService(
        @Value("${vipass.security.jwt.secret-key}") String secret,
        @Value("${vipass.security.jwt.expiration-ms}") long expirationMs
    ) {
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMs = expirationMs;
    }

    /**
     * Generates JWT token for authenticated user with domain context
     */
    public String generateToken(
        String email,
        Long accountId,
        Long domainId,
        Long membershipId,
        Set<Role> roles
    ) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expirationMs);

        return Jwts.builder()
            .setSubject(email)
            .claim("accountId", accountId)
            .claim("domainId", domainId)
            .claim("membershipId", membershipId)
            .claim("roles", roles.stream().map(Enum::name).collect(Collectors.toList()))
            .setIssuedAt(now)
            .setExpiration(expiryDate)
            .signWith(secretKey, SignatureAlgorithm.HS256)
            .compact();
    }

    /**
     * Generates JWT token for authenticated user WITHOUT domain context.
     * Used for users who have no domain memberships but still need to access
     * certain endpoints (e.g., viewing their invitations).
     */
    public String generateTokenWithoutDomain(String email, Long accountId) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expirationMs);

        return Jwts.builder()
            .setSubject(email)
            .claim("accountId", accountId)
            .claim("domainId", (Long) null)
            .claim("membershipId", (Long) null)
            .claim("roles", Set.of())
            .claim("noDomainAccess", true)
            .setIssuedAt(now)
            .setExpiration(expiryDate)
            .signWith(secretKey, SignatureAlgorithm.HS256)
            .compact();
    }

    /**
     * Extracts email from token
     */
    public String getEmailFromToken(String token) {
        Claims claims = parseToken(token);
        return claims.getSubject();
    }

    /**
     * Extracts account ID from token
     */
    public Long getAccountIdFromToken(String token) {
        Claims claims = parseToken(token);
        return claims.get("accountId", Long.class);
    }

    /**
     * Extracts domain ID from token
     */
    public Long getDomainIdFromToken(String token) {
        Claims claims = parseToken(token);
        return claims.get("domainId", Long.class);
    }

    /**
     * Extracts membership ID from token
     */
    public Long getMembershipIdFromToken(String token) {
        Claims claims = parseToken(token);
        return claims.get("membershipId", Long.class);
    }

    /**
     * Extracts roles from token
     */
    @SuppressWarnings("unchecked")
    public Set<Role> getRolesFromToken(String token) {
        Claims claims = parseToken(token);
        var roleNames = (java.util.List<String>) claims.get("roles");
        if (roleNames == null || roleNames.isEmpty()) {
            return Set.of();
        }
        return roleNames.stream()
            .map(Role::valueOf)
            .collect(Collectors.toSet());
    }

    /**
     * Validates token signature and expiration
     */
    public boolean validateToken(String token) {
        try {
            parseToken(token);
            return true;
        } catch (MalformedJwtException ex) {
            log.error("Invalid JWT token: {}", ex.getMessage());
        } catch (ExpiredJwtException ex) {
            log.error("Expired JWT token: {}", ex.getMessage());
        } catch (UnsupportedJwtException ex) {
            log.error("Unsupported JWT token: {}", ex.getMessage());
        } catch (IllegalArgumentException ex) {
            log.error("JWT claims string is empty: {}", ex.getMessage());
        } catch (Exception ex) {
            log.error("JWT validation error: {}", ex.getMessage());
        }
        return false;
    }

    /**
     * Parses and validates token
     */
    private Claims parseToken(String token) {
        return Jwts.parser()
            .verifyWith(secretKey)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }
}
