# ViPass - Phase 1 Technical Documentation

## Foundation & Core Infrastructure

**Version:** 1.0.0  
**Date:** December 28, 2025  
**Phase:** 1 of 11  
**Author:** ViPass Development Team

---

## Table of Contents

1. [Overview](#1-overview)
2. [Project Structure](#2-project-structure)
3. [Database Architecture](#3-database-architecture)
4. [Entity Layer](#4-entity-layer)
5. [Security Infrastructure](#5-security-infrastructure)
6. [Common Components](#6-common-components)
7. [Configuration](#7-configuration)
8. [Development Workflow](#8-development-workflow)
9. [Next Steps](#9-next-steps)

---

## 1. Overview

### 1.1 What is Phase 1?

Phase 1 establishes the foundational architecture for the ViPass system. It includes:

- Complete database schema with Flyway migrations
- JPA entity layer with relationships
- Security infrastructure (JWT, RBAC, domain context)
- Common utilities and exception handling
- Project structure and build configuration

### 1.2 What Phase 1 Does NOT Include

- API endpoints (coming in Phase 2)
- Business logic services (coming in Phases 2-6)
- Frontend application (coming in Phases 7-9)
- Authentication endpoints (coming in Phase 2)

### 1.3 Why This Approach?

Building the foundation first ensures:

- Consistent architecture across all modules
- Reusable base components
- Domain isolation enforced from the start
- Clear separation of concerns

---

## 2. Project Structure

### 2.1 Directory Layout

```
backend/
├── src/
│   ├── main/
│   │   ├── java/com/myvipass/
│   │   │   ├── ViPassApplication.java        # Main entry point
│   │   │   │
│   │   │   ├── account/                      # Account module
│   │   │   │   └── entity/
│   │   │   │       └── Account.java
│   │   │   │
│   │   │   ├── domain/                       # Domain module
│   │   │   │   └── entity/
│   │   │   │       └── Domain.java
│   │   │   │
│   │   │   ├── membership/                   # Membership module
│   │   │   │   └── entity/
│   │   │   │       ├── DomainMembership.java
│   │   │   │       ├── DomainRole.java
│   │   │   │       └── DomainUserProfile.java
│   │   │   │
│   │   │   ├── visitor/                      # Visitor module
│   │   │   │   └── entity/
│   │   │   │       └── Visitor.java
│   │   │   │
│   │   │   ├── appointment/                  # Appointment module
│   │   │   │   └── entity/
│   │   │   │       ├── Appointment.java
│   │   │   │       └── AppointmentEvent.java
│   │   │   │
│   │   │   ├── access/                       # Access control module
│   │   │   │   └── entity/
│   │   │   │       └── AccessSession.java
│   │   │   │
│   │   │   ├── security/                     # Security remarks module
│   │   │   │   └── entity/
│   │   │   │       └── SecurityRemark.java
│   │   │   │
│   │   │   ├── messaging/                    # Messaging module
│   │   │   │   └── entity/
│   │   │   │       └── DomainBroadcastMessage.java
│   │   │   │
│   │   │   ├── audit/                        # Audit module
│   │   │   │   └── entity/
│   │   │   │       └── AuditLog.java
│   │   │   │
│   │   │   ├── auth/                         # Authentication module
│   │   │   │   └── security/
│   │   │   │       ├── JwtTokenService.java
│   │   │   │       ├── JwtAuthenticationFilter.java
│   │   │   │       ├── JwtAuthenticationEntryPoint.java
│   │   │   │       └── SecurityConfig.java
│   │   │   │
│   │   │   └── common/                       # Common utilities
│   │   │       ├── entity/
│   │   │       │   ├── BaseEntity.java
│   │   │       │   └── DomainScopedEntity.java
│   │   │       ├── enums/
│   │   │       │   ├── Role.java
│   │   │       │   ├── DomainType.java
│   │   │       │   ├── DomainStatus.java
│   │   │       │   ├── MembershipStatus.java
│   │   │       │   ├── AppointmentStatus.java
│   │   │       │   ├── Conduct.java
│   │   │       │   ├── CheckoutMode.java
│   │   │       │   ├── BroadcastAudience.java
│   │   │       │   ├── AppointmentEventType.java
│   │   │       │   └── Gender.java
│   │   │       ├── exception/
│   │   │       │   ├── ViPassException.java
│   │   │       │   ├── ResourceNotFoundException.java
│   │   │       │   ├── UnauthorizedException.java
│   │   │       │   ├── BusinessRuleException.java
│   │   │       │   ├── DomainContextException.java
│   │   │       │   ├── GlobalExceptionHandler.java
│   │   │       │   └── ErrorResponse.java
│   │   │       ├── dto/
│   │   │       │   ├── ApiResponse.java
│   │   │       │   └── PageResponse.java
│   │   │       └── security/
│   │   │           ├── DomainContext.java
│   │   │           ├── DomainContextHolder.java
│   │   │           └── SecurityAnnotations.java
│   │   │
│   │   └── resources/
│   │       ├── application.yml               # Application configuration
│   │       └── db/migration/
│   │           └── V001__create_core_tables.sql
│   │
│   └── test/
│       └── java/com/myvipass/
│
├── pom.xml                                   # Maven dependencies
└── README.md
```

### 2.2 Module Organization

Each module follows a consistent structure:

```
module/
├── entity/        # JPA entities
├── repository/    # Data access (Phase 2+)
├── service/       # Business logic (Phase 2+)
├── dto/           # Data transfer objects (Phase 2+)
├── mapper/        # MapStruct mappers (Phase 2+)
└── controller/    # REST endpoints (Phase 2+)
```

**Key Principle:** Modules communicate through service interfaces, NOT direct repository access.

---

## 3. Database Architecture

### 3.1 Entity Relationship Overview

```
account (global)
  ↓ 1:N
domain_membership (links account to domain)
  ↓ 1:N
domain_role (roles within domain)

domain (tenant)
  ↓ 1:N
visitor (domain-scoped)
  ↓ 1:N
appointment (scheduled visit)
  ↓ 1:1
access_session (check-in/check-out)
  ↓ 1:N
security_remark (conduct assessment)
```

### 3.2 Core Tables

#### 3.2.1 account

**Purpose:** Represents a real human user (global, not domain-scoped)

**Key Columns:**

- `id` - Primary key
- `email` - Globally unique, used for login
- `password_hash` - BCrypt hashed password
- `full_name` - User's name
- `is_locked` - Global lock flag
- `last_login` - Login tracking

**Business Rules:**

- Email must be globally unique
- Password must be BCrypt hashed (never plain text)
- Account lock prevents ALL access across all domains
- One person = one account (can belong to multiple domains)

#### 3.2.2 domain

**Purpose:** Represents a tenant (Estate, Organization, or Event)

**Key Columns:**

- `id` - Primary key
- `name` - Domain name
- `type` - ESTATE | ORGANIZATION | EVENT
- `domain_status` - ACTIVE | SUSPENDED | ARCHIVED
- `start_date`, `end_date` - For EVENT domains

**Business Rules:**

- Type determines certain features (events have dates, may require payment)
- Status controls operational state
- Suspended domains cannot be accessed by members
- Archived domains are read-only

#### 3.2.3 domain_membership

**Purpose:** Links an account to a domain with status

**Key Columns:**

- `id` - Primary key
- `account_id` - Reference to account
- `domain_id` - Reference to domain
- `membership_status` - ACTIVE | SUSPENDED
- `added_by` - Who granted this membership

**Business Rules:**

- UNIQUE constraint on (account_id, domain_id)
- An account can have multiple memberships (different domains)
- Membership status is independent of account lock status
- Tracks who added whom (accountability)

#### 3.2.4 domain_role

**Purpose:** Assigns roles to memberships

**Key Columns:**

- `id` - Primary key
- `membership_id` - Reference to membership
- `role` - SUPER_ADMIN | DOMAIN_CHIEF_ADMIN | DOMAIN_ADMIN | DOMAIN_USER | DOMAIN_SECURITY_CONTROL

**Business Rules:**

- UNIQUE constraint on (membership_id, role)
- A membership can have multiple roles
- Roles are NEVER global (always tied to a membership/domain)
- SUPER_ADMIN is the only cross-domain role

#### 3.2.5 visitor

**Purpose:** Represents a visitor within a domain (domain-scoped)

**Key Columns:**

- `id` - Primary key
- `domain_id` - **CRITICAL**: Domain isolation
- `full_name` - Visitor name
- `email`, `phone` - Contact info (optional)
- `is_blacklisted` - Blacklist flag

**Business Rules:**

- Same real person can exist as different visitors in different domains
- Blacklisting is domain-specific (not global)
- Blacklisted visitors cannot have new appointments created
- Existing appointments are NOT automatically canceled

#### 3.2.6 appointment

**Purpose:** Scheduled visit within a domain

**Key Columns:**

- `id` - Primary key
- `domain_id` - **CRITICAL**: Domain isolation
- `host_membership_id` - Who created appointment
- `visitor_id` - Who is visiting
- `appointment_start`, `appointment_end` - Time window
- `qr_uuid_encrypted` - Secure QR code
- `sms_code` - Plain text SMS code (optional)
- `status` - ACTIVE | CURRENT | CANCELED | EXPIRED | USED

**Business Rules:**

- Status transitions are strictly enforced
- QR code is always generated (encrypted UUID + HMAC signature)
- SMS code is optional for non-smartphone users
- Companions and vehicles allowed but identities not stored

#### 3.2.7 access_session

**Purpose:** Tracks check-in and check-out events

**Key Columns:**

- `id` - Primary key
- `appointment_id` - Which appointment
- `check_in_time` - Entry timestamp
- `check_out_time` - Exit timestamp (nullable)
- `check_in_by`, `check_out_by` - Security personnel
- `checkout_mode` - NORMAL | MANUAL

**Business Rules:**

- Created when visitor checks in (ACTIVE → CURRENT)
- Updated when visitor checks out (CURRENT → USED)
- Tracks which security officer handled entry/exit
- Manual checkout for cases where visitor didn't scan out

### 3.3 Flyway Migration

**File:** `V001__create_core_tables.sql`

**Why Flyway?**

- Version-controlled schema changes
- Automatic migration on startup
- Idempotent (safe to re-run)
- Production-ready database evolution

**Migration Naming Convention:**

```
V{version}__{description}.sql

Examples:
V001__create_core_tables.sql
V002__add_payment_tables.sql
V003__add_visitor_photo_column.sql
```

**How It Works:**

1. Application starts
2. Flyway checks `flyway_schema_history` table
3. Runs any new migrations in order
4. Records successful migrations
5. Application proceeds with validated schema

---

## 4. Entity Layer

### 4.1 Base Entities

#### 4.1.1 BaseEntity

**Purpose:** Provides automatic audit timestamps for ALL entities

**File:** `common/entity/BaseEntity.java`

```java
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
public abstract class BaseEntity {

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
```

**How It Works:**

- `@MappedSuperclass` - Not a table itself, but columns inherited by subclasses
- `@EntityListeners(AuditingEntityListener.class)` - Enables automatic auditing
- `@CreatedDate` - Auto-set on first save
- `@LastModifiedDate` - Auto-updated on every save
- Requires `@EnableJpaAuditing` on main application class

**Usage:**

```java
@Entity
public class Account extends BaseEntity {
    // Automatically gets createdAt and updatedAt
}
```

#### 4.1.2 DomainScopedEntity

**Purpose:** Base for all domain-scoped entities (enforces multi-tenancy)

**File:** `common/entity/DomainScopedEntity.java`

```java
@MappedSuperclass
public abstract class DomainScopedEntity extends BaseEntity {

    @Column(name = "domain_id", nullable = false, updatable = false)
    private Long domainId;
}
```

**CRITICAL:** Any entity that belongs to a domain MUST extend this class.

**Why `updatable = false`?**

- Prevents accidentally moving entities between domains
- Domain is set once and never changed
- Ensures data integrity

**Usage:**

```java
@Entity
public class Visitor extends DomainScopedEntity {
    // Automatically gets domainId + timestamps
}
```

### 4.2 Entity Relationships

#### 4.2.1 Account → DomainMembership (One-to-Many)

```java
// In Account entity (not explicitly mapped to avoid loading all memberships)
// Access via repository query when needed

// In DomainMembership entity
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "account_id", nullable = false)
private Account account;
```

**Why LAZY fetch?**

- Avoids N+1 query problems
- Loads related entities only when accessed
- Better performance

#### 4.2.2 DomainMembership → DomainRole (One-to-Many with cascade)

```java
// In DomainMembership
@OneToMany(mappedBy = "membership", cascade = CascadeType.ALL, orphanRemoval = true)
private Set<DomainRole> roles = new HashSet<>();
```

**Cascade Explained:**

- `CascadeType.ALL` - Save/update/delete membership also affects roles
- `orphanRemoval = true` - Removing role from set deletes it from database

**Why Set instead of List?**

- Roles should be unique (no duplicates)
- Better performance for contains() checks
- Matches database UNIQUE constraint

#### 4.2.3 Appointment → Visitor (Many-to-One)

```java
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "visitor_id", nullable = false)
private Visitor visitor;
```

**Business Meaning:**

- One visitor can have many appointments
- Each appointment has exactly one primary visitor
- Companions are counted but not individually tracked

### 4.3 Entity Lifecycle Methods

#### 4.3.1 State Transitions in Appointment

```java
public void checkIn() {
    if (this.status != AppointmentStatus.ACTIVE) {
        throw new IllegalStateException("Can only check in ACTIVE appointments");
    }
    this.status = AppointmentStatus.CURRENT;
}
```

**Why in the entity?**

- Business rules close to data
- Prevents invalid state transitions
- Self-documenting code
- Easy to test

#### 4.3.2 @PrePersist Validation

```java
@PrePersist
protected void onCreate() {
    this.createdAt = LocalDateTime.now();
    validateRemarkRules();
}
```

**When it runs:**

- Before entity is first saved to database
- Perfect for validation and default values

**Example in SecurityRemark:**

```java
private void validateRemarkRules() {
    if (this.conduct == Conduct.ALARM) {
        if (this.remark == null || this.remark.trim().isEmpty()) {
            throw new IllegalStateException("Remark mandatory for ALARM");
        }
        this.shareWithHost = false; // Force security-only
    }
}
```

### 4.4 Indexes

**Why indexes matter:**

- Speed up queries (especially with millions of records)
- Enforce uniqueness
- Support foreign key relationships

**Example from Appointment:**

```java
@Table(
    name = "appointment",
    indexes = {
        @Index(name = "idx_appointment_domain_id", columnList = "domain_id"),
        @Index(name = "idx_appointment_status", columnList = "status"),
        @Index(name = "idx_appointment_domain_status",
               columnList = "domain_id, status") // Composite index
    }
)
```

**Composite Index Explained:**

```sql
-- This query benefits from composite index:
SELECT * FROM appointment
WHERE domain_id = ? AND status = 'ACTIVE';

-- Index (domain_id, status) allows fast lookup on both columns
```

---

## 5. Security Infrastructure

### 5.1 Domain Context System

**The Problem:**

- ViPass is multi-tenant (multiple isolated domains)
- Need to ensure users only see data from their active domain
- Traditional approach: pass domain_id to every method (messy, error-prone)

**The Solution:**

- ThreadLocal storage of domain context
- Set once per request, available everywhere
- Automatically cleared after request

#### 5.1.1 DomainContext

**File:** `common/security/DomainContext.java`

```java
@Data
@Builder
public class DomainContext {
    private Long accountId;
    private String email;
    private Long domainId;
    private Long membershipId;
    private Set<Role> roles;

    public boolean hasRole(Role role) {
        return roles != null && roles.contains(role);
    }
}
```

**What it contains:**

- `accountId` - Who is authenticated
- `domainId` - Which domain they're accessing
- `membershipId` - Their membership record in that domain
- `roles` - What they can do in that domain

#### 5.1.2 DomainContextHolder

**File:** `common/security/DomainContextHolder.java`

```java
public class DomainContextHolder {
    private static final ThreadLocal<DomainContext> contextHolder = new ThreadLocal<>();

    public static void setContext(DomainContext context) {
        contextHolder.set(context);
    }

    public static Long getActiveDomainId() {
        return getContext().getDomainId();
    }

    public static void clear() {
        contextHolder.remove();
    }
}
```

**ThreadLocal Explained:**

- Each request thread has its own copy
- No interference between concurrent requests
- Automatically isolated per user

**Usage in Repositories (Phase 2+):**

```java
@Query("SELECT a FROM Appointment a WHERE a.domainId = :domainId")
List<Appointment> findByDomainId(@Param("domainId") Long domainId);

// In service:
Long domainId = DomainContextHolder.getActiveDomainId();
appointments = repository.findByDomainId(domainId);
```

### 5.2 JWT Token System

#### 5.2.1 Token Structure

```json
{
  "sub": "user@example.com",
  "accountId": 123,
  "domainId": 456,
  "membershipId": 789,
  "roles": ["DOMAIN_USER", "DOMAIN_ADMIN"],
  "iat": 1640000000,
  "exp": 1640086400
}
```

**Signature:** HMAC-SHA256 with secret key

**Why include domain in token?**

- User selects domain after login
- Subsequent requests don't need to specify domain
- Domain context embedded in token
- Prevents domain-switching attacks

#### 5.2.2 JwtTokenService

**File:** `auth/security/JwtTokenService.java`

**Key Methods:**

```java
public String generateToken(
    String email,
    Long accountId,
    Long domainId,
    Long membershipId,
    Set<Role> roles
) {
    return Jwts.builder()
        .setSubject(email)
        .claim("accountId", accountId)
        .claim("domainId", domainId)
        .claim("membershipId", membershipId)
        .claim("roles", roles.stream().map(Enum::name).collect(Collectors.toList()))
        .setIssuedAt(new Date())
        .setExpiration(new Date(System.currentTimeMillis() + expirationMs))
        .signWith(secretKey, SignatureAlgorithm.HS256)
        .compact();
}

public boolean validateToken(String token) {
    try {
        parseToken(token);
        return true;
    } catch (JwtException ex) {
        return false;
    }
}
```

**Security Features:**

- Tamper-proof (signature verification)
- Time-limited (expiration)
- Contains all necessary context
- Stateless (no server-side session storage)

#### 5.2.3 JwtAuthenticationFilter

**File:** `auth/security/JwtAuthenticationFilter.java`

**Flow:**

```
1. Extract "Bearer {token}" from Authorization header
2. Validate token signature and expiration
3. Extract: email, accountId, domainId, membershipId, roles
4. Create DomainContext
5. Set in ThreadLocal (DomainContextHolder)
6. Create Spring Security Authentication
7. Continue request processing
8. Clear context (finally block)
```

**Critical Code:**

```java
@Override
protected void doFilterInternal(...) {
    try {
        String jwt = extractJwtFromRequest(request);
        if (jwt != null && jwtTokenService.validateToken(jwt)) {
            setAuthenticationAndDomainContext(jwt, request);
        }
    } catch (Exception ex) {
        log.error("Authentication error", ex);
    }

    try {
        filterChain.doFilter(request, response);
    } finally {
        DomainContextHolder.clear(); // CRITICAL!
    }
}
```

**Why finally block for clear()?**

- Executes even if exception occurs
- Prevents context leaking to next request
- Essential for ThreadLocal safety

### 5.3 Role-Based Access Control

#### 5.3.1 SecurityConfig

**File:** `auth/security/SecurityConfig.java`

**Public Endpoints:**

```java
.requestMatchers("/auth/login", "/auth/select-domain").permitAll()
.requestMatchers("/health").permitAll()
.requestMatchers("/swagger-ui/**", "/api-docs/**").permitAll()
```

**Protected Endpoints:**

```java
.anyRequest().authenticated()
```

**Session Management:**

```java
.sessionManagement(session ->
    session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
```

**Why stateless?**

- No server-side session storage
- Scales horizontally (any server can handle any request)
- JWT contains all necessary information

#### 5.3.2 Security Annotations

**File:** `common/security/SecurityAnnotations.java`

**Usage Examples:**

```java
@RestController
public class AppointmentController {

    @RequiresDomainUser
    @PostMapping("/appointments")
    public ApiResponse<AppointmentDto> create(...) {
        // Only DOMAIN_USER can create appointments
    }

    @RequiresDomainChiefAdmin
    @PostMapping("/visitors/{id}/blacklist")
    public ApiResponse<Void> blacklist(...) {
        // Only DOMAIN_CHIEF_ADMIN can blacklist
    }

    @RequiresDomainSecurity
    @PostMapping("/access/check-in")
    public ApiResponse<Void> checkIn(...) {
        // Only DOMAIN_SECURITY_CONTROL can check in
    }
}
```

**How it works:**

```java
@PreAuthorize("hasRole('DOMAIN_USER')")
public @interface RequiresDomainUser {}
```

Spring Security evaluates the expression before method execution.

---

## 6. Common Components

### 6.1 Exception Handling

#### 6.1.1 Exception Hierarchy

```
RuntimeException
  └── ViPassException
       ├── ResourceNotFoundException (404)
       ├── UnauthorizedException (403)
       ├── BusinessRuleException (400)
       └── DomainContextException (400)
```

**Why custom exceptions?**

- Consistent error responses
- HTTP status codes embedded
- Application-specific error codes
- Better logging

#### 6.1.2 GlobalExceptionHandler

**File:** `common/exception/GlobalExceptionHandler.java`

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handle(ResourceNotFoundException ex) {
        ErrorResponse response = ErrorResponse.builder()
            .timestamp(LocalDateTime.now())
            .status(404)
            .error("Not Found")
            .message(ex.getMessage())
            .errorCode("RESOURCE_NOT_FOUND")
            .build();
        return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
    }

    // ... other handlers
}
```

**Benefits:**

- Centralized error handling
- Consistent JSON error format
- Automatic conversion of exceptions to HTTP responses
- No try-catch in controllers

### 6.2 API Response Wrappers

#### 6.2.1 ApiResponse

**File:** `common/dto/ApiResponse.java`

```java
@Data
@Builder
public class ApiResponse<T> {
    private boolean success;
    private String message;
    private T data;

    public static <T> ApiResponse<T> success(T data) {
        return ApiResponse.<T>builder()
            .success(true)
            .data(data)
            .build();
    }
}
```

**Usage:**

```java
@GetMapping("/{id}")
public ApiResponse<AppointmentDto> getAppointment(@PathVariable Long id) {
    AppointmentDto appointment = service.findById(id);
    return ApiResponse.success(appointment);
}
```

**Response JSON:**

```json
{
  "success": true,
  "data": {
    "id": 123,
    "visitor": "John Doe",
    ...
  }
}
```

#### 6.2.2 PageResponse

**File:** `common/dto/PageResponse.java`

For paginated results:

```java
@Data
@Builder
public class PageResponse<T> {
    private List<T> content;
    private int pageNumber;
    private int pageSize;
    private long totalElements;
    private int totalPages;
    private boolean hasNext;
}
```

### 6.3 Enums

All enums are in `common/enums/` package.

**Why enums over strings?**

- Type safety (compile-time validation)
- No typos (IDE autocomplete)
- Clear allowed values
- Easy to refactor

**Example - Role enum:**

```java
public enum Role {
    SUPER_ADMIN,
    DOMAIN_CHIEF_ADMIN,
    DOMAIN_ADMIN,
    DOMAIN_USER,
    DOMAIN_SECURITY_CONTROL
}
```

**Database mapping:**

```java
@Enumerated(EnumType.STRING)
@Column(nullable = false)
private Role role;
```

**Why STRING instead of ORDINAL?**

- ORDINAL uses position (0, 1, 2, ...)
- Adding enum values changes ordinals
- STRING stores actual name ("DOMAIN_USER")
- Safe to reorder or add values

---

## 7. Configuration

### 7.1 Application Configuration

**File:** `application.yml`

#### 7.1.1 Database Configuration

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/vipass_db
    username: vipass_user
    password: vipass_password
    driver-class-name: org.postgresql.Driver
```

#### 7.1.2 JPA Configuration

```yaml
spring:
  jpa:
    hibernate:
      ddl-auto: validate # NEVER use 'update' or 'create' in production
    show-sql: false # Set true for debugging
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
        format_sql: true
```

**ddl-auto options:**

- `validate` - Validates schema matches entities (use in production)
- `update` - Auto-updates schema (risky, use only in dev)
- `create` - Drops and recreates tables (NEVER in production)
- `none` - No action

#### 7.1.3 Flyway Configuration

```yaml
spring:
  flyway:
    enabled: true
    baseline-on-migrate: true
    locations: classpath:db/migration
    validate-on-migrate: true
```

**baseline-on-migrate explained:**

- Creates baseline if flyway_schema_history doesn't exist
- Useful when adding Flyway to existing database

#### 7.1.4 Security Configuration

```yaml
vipass:
  security:
    jwt:
      secret-key: ${JWT_SECRET_KEY:default-secret-key-change-in-production}
      expiration-ms: 86400000 # 24 hours
```

**Best Practice:**

- Use environment variables for secrets
- Never commit real secrets to source control
- Rotate keys periodically in production

### 7.2 Maven Dependencies

**File:** `pom.xml`

**Key Dependencies:**

1. **Spring Boot Starters**

   - `spring-boot-starter-web` - REST APIs
   - `spring-boot-starter-data-jpa` - Database access
   - `spring-boot-starter-security` - Authentication & authorization
   - `spring-boot-starter-validation` - Input validation

2. **Database**

   - `postgresql` - PostgreSQL JDBC driver
   - `flyway-core` - Database migrations

3. **Security**

   - `jjwt-api`, `jjwt-impl`, `jjwt-jackson` - JWT handling

4. **Utilities**

   - `mapstruct` - DTO mapping
   - `lombok` - Reduce boilerplate
   - `springdoc-openapi` - API documentation

5. **QR Code**
   - `com.google.zxing` - QR code generation

### 7.3 Maven Compiler Plugin

**Important Configuration:**

```xml
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-compiler-plugin</artifactId>
    <configuration>
        <annotationProcessorPaths>
            <path>
                <groupId>org.projectlombok</groupId>
                <artifactId>lombok</artifactId>
            </path>
            <path>
                <groupId>org.mapstruct</groupId>
                <artifactId>mapstruct-processor</artifactId>
            </path>
            <path>
                <groupId>org.projectlombok</groupId>
                <artifactId>lombok-mapstruct-binding</artifactId>
            </path>
        </annotationProcessorPaths>
    </configuration>
</plugin>
```

**Why lombok-mapstruct-binding?**

- Ensures Lombok and MapStruct work together
- Lombok runs first (generates getters/setters)
- MapStruct uses generated code
- Without binding, MapStruct can't see Lombok-generated methods

---

## 8. Development Workflow

### 8.1 Running Locally

#### Step 1: Start PostgreSQL

```bash
docker-compose up -d postgres
```

#### Step 2: Build Project

```bash
cd backend
mvn clean install
```

#### Step 3: Run Application

```bash
mvn spring-boot:run
```

#### Step 4: Verify

- Application starts on port 8080
- Flyway runs migrations
- Swagger UI: http://localhost:8080/api/v1/swagger-ui.html

### 8.2 Database Management

#### Connect to PostgreSQL

```bash
docker exec -it vipass-postgres psql -U vipass_user -d vipass_db
```

#### Useful SQL Commands

```sql
-- List all tables
\dt

-- Describe table
\d appointment

-- Check Flyway history
SELECT * FROM flyway_schema_history;

-- Count records
SELECT COUNT(*) FROM account;
```

#### PgAdmin (Web UI)

- URL: http://localhost:5050
- Email: admin@myvipass.com
- Password: admin

### 8.3 Adding a New Entity (Future Development)

**Example: Adding a "Notification" entity**

1. **Create Migration**

   ```sql
   -- V002__create_notification_table.sql
   CREATE TABLE notification (
       id BIGSERIAL PRIMARY KEY,
       domain_id BIGINT NOT NULL REFERENCES domain(id),
       recipient_membership_id BIGINT NOT NULL,
       message TEXT NOT NULL,
       read_at TIMESTAMP,
       created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
   );
   ```

2. **Create Entity**

   ```java
   @Entity
   @Table(name = "notification")
   public class Notification extends DomainScopedEntity {

       @Id
       @GeneratedValue(strategy = GenerationType.IDENTITY)
       private Long id;

       @ManyToOne(fetch = FetchType.LAZY)
       @JoinColumn(name = "recipient_membership_id", nullable = false)
       private DomainMembership recipient;

       @Column(nullable = false, columnDefinition = "TEXT")
       private String message;

       @Column(name = "read_at")
       private LocalDateTime readAt;

       public boolean isRead() {
           return readAt != null;
       }

       public void markAsRead() {
           this.readAt = LocalDateTime.now();
       }
   }
   ```

3. **Create Repository** (Phase 2+)

   ```java
   public interface NotificationRepository
       extends JpaRepository<Notification, Long> {

       @Query("SELECT n FROM Notification n WHERE n.domainId = :domainId")
       List<Notification> findByDomainId(@Param("domainId") Long domainId);
   }
   ```

4. **Create Service** (Phase 2+)
5. **Create DTOs and Mappers** (Phase 2+)
6. **Create Controller** (Phase 2+)

---

## 9. Next Steps

### 9.1 Phase 2: Authentication & Domain Management

**What's Next:**

1. **Authentication Controller**

   - POST /auth/login - Email/password authentication
   - POST /auth/select-domain - Select active domain after login
   - POST /auth/refresh - Refresh JWT token

2. **Domain Repository & Service**

   - CRUD operations for domains
   - Domain lifecycle management

3. **Membership Repository & Service**

   - Add users to domains
   - Assign roles
   - Manage membership status

4. **Account Repository & Service**
   - Account creation
   - Password management
   - Account lock/unlock

### 9.2 Testing Strategy

**Unit Tests:**

- Entity business methods
- Service layer logic
- Utility classes

**Integration Tests:**

- API endpoints
- Database queries
- Security rules

**Example Test Structure:**

```java
@SpringBootTest
class AppointmentServiceTest {

    @Autowired
    private AppointmentService service;

    @Test
    void shouldCreateAppointment() {
        // Arrange
        AppointmentDto dto = createTestAppointmentDto();

        // Act
        AppointmentDto result = service.create(dto);

        // Assert
        assertNotNull(result.getId());
        assertEquals(AppointmentStatus.ACTIVE, result.getStatus());
    }
}
```

### 9.3 Code Quality Checklist

Before moving to Phase 2, ensure:

- [ ] All entities have proper relationships
- [ ] Indexes are defined on foreign keys
- [ ] Enums use STRING mapping
- [ ] DomainScopedEntity used where appropriate
- [ ] Business rules enforced in entities
- [ ] JavaDoc on all public classes/methods
- [ ] No hardcoded secrets in code
- [ ] Flyway migration tested

### 9.4 Architecture Decisions

**Decision Log:**

1. **Why modular monolith instead of microservices?**

   - Simpler deployment and operations
   - Easier to develop and test
   - Can split into microservices later if needed
   - Transaction consistency guaranteed

2. **Why ThreadLocal for domain context?**

   - Avoids passing domain_id to every method
   - Type-safe and compile-time checked
   - Better than AOP-based solutions
   - Standard pattern for request-scoped data

3. **Why JWT instead of session cookies?**

   - Stateless (scales horizontally)
   - Contains all necessary context
   - Mobile app friendly
   - Industry standard

4. **Why Flyway instead of Liquibase?**
   - Simpler SQL-based migrations
   - Easier to understand for junior developers
   - Better PostgreSQL support
   - Lightweight

---

## Appendix A: Glossary

**Account:** Global user identity, used for authentication

**Domain:** Tenant in the system (Estate, Organization, or Event)

**Membership:** Link between an account and a domain

**Role:** Permission set within a domain (domain-scoped, not global)

**Visitor:** Person being invited to a domain (domain-scoped)

**Appointment:** Scheduled visit with time window and access credentials

**Access Session:** Check-in/check-out tracking record

**Domain Context:** ThreadLocal storage of active domain information

**JWT:** JSON Web Token - signed token containing authentication claims

**RBAC:** Role-Based Access Control - authorization based on roles

**Flyway:** Database migration tool for version-controlled schema evolution

**MapStruct:** Annotation processor for generating type-safe bean mappers

**Lombok:** Library to reduce boilerplate code (getters, setters, constructors)

---

## Appendix B: Common Issues & Solutions

### Issue 1: Flyway Migration Fails

**Symptom:** Application won't start, Flyway error in logs

**Causes:**

- PostgreSQL not running
- Database credentials incorrect
- Migration file has syntax error
- Schema already exists with different structure

**Solutions:**

```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Connect and drop database to reset
docker exec -it vipass-postgres psql -U vipass_user -d postgres
DROP DATABASE vipass_db;
CREATE DATABASE vipass_db;
\q

# Restart application
mvn spring-boot:run
```

### Issue 2: JPA LazyInitializationException

**Symptom:** Exception when accessing lazy-loaded entity

**Cause:** Trying to access lazy entity outside transaction

**Solution:**

```java
// Option 1: Mark service method as @Transactional
@Transactional(readOnly = true)
public AppointmentDto findById(Long id) {
    Appointment appointment = repository.findById(id)
        .orElseThrow(() -> ResourceNotFoundException.of("Appointment", id));

    // Can access lazy relationships here
    String visitorName = appointment.getVisitor().getFullName();

    return mapper.toDto(appointment);
}

// Option 2: Use JOIN FETCH in query
@Query("SELECT a FROM Appointment a JOIN FETCH a.visitor WHERE a.id = :id")
Optional<Appointment> findByIdWithVisitor(@Param("id") Long id);
```

### Issue 3: Domain Context Missing

**Symptom:** DomainContextException thrown

**Cause:** Accessing DomainContextHolder from non-authenticated request

**Solution:**
Ensure endpoint is protected and user is authenticated:

```java
@RestController
@RequestMapping("/appointments")
public class AppointmentController {

    // This works - authenticated endpoint
    @RequiresDomainUser
    @GetMapping
    public List<AppointmentDto> getAll() {
        Long domainId = DomainContextHolder.getActiveDomainId(); // OK
        return service.findAll();
    }

    // This fails - public endpoint
    @GetMapping("/public")
    public String publicEndpoint() {
        Long domainId = DomainContextHolder.getActiveDomainId(); // FAILS!
        return "public";
    }
}
```

---

## Appendix C: Resources

### Official Documentation

- [Spring Boot](https://spring.io/projects/spring-boot)
- [Spring Security](https://spring.io/projects/spring-security)
- [Spring Data JPA](https://spring.io/projects/spring-data-jpa)
- [Flyway](https://flywaydb.org/documentation/)
- [MapStruct](https://mapstruct.org/)
- [PostgreSQL](https://www.postgresql.org/docs/)

### Tools

- [Postman](https://www.postman.com/) - API testing
- [DBeaver](https://dbeaver.io/) - Database client
- [IntelliJ IDEA](https://www.jetbrains.com/idea/) - IDE

---

**End of Phase 1 Technical Documentation**

**Next:** [Phase 2 Technical Documentation](./Phase_2_Technical_Documentation.md) (Coming soon)
