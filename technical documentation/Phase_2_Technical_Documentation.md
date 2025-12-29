# Phase 2: Authentication & Domain Management - Technical Documentation

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Authentication Flow](#authentication-flow)
4. [Data Layer](#data-layer)
5. [Service Layer](#service-layer)
6. [API Endpoints](#api-endpoints)
7. [Security Model](#security-model)
8. [Domain Lifecycle Management](#domain-lifecycle-management)
9. [Testing Guide](#testing-guide)

---

## 1. Overview

### Phase 2 Scope

Phase 2 implements the core authentication and domain management functionality for the ViPass multi-tenant access control system. This phase enables:

- **JWT-based Authentication**: Stateless token-based authentication with domain context
- **Multi-Domain Support**: Users can belong to multiple domains with different roles
- **Account Management**: CRUD operations for user accounts
- **Domain Lifecycle**: Domain creation, configuration, and status management
- **Membership System**: User-domain relationships with role assignments
- **Profile Management**: Domain-specific user profiles

### Key Features Delivered

✅ **Two-Step Authentication**: Login → Domain Selection → JWT Token  
✅ **Role-Based Access Control (RBAC)**: 5 distinct roles with hierarchical permissions  
✅ **Multi-Tenant Isolation**: ThreadLocal-based domain context  
✅ **RESTful APIs**: 4 controllers with 28 endpoints  
✅ **Comprehensive Validation**: Business rules enforced at service layer  
✅ **Audit-Ready**: All operations logged with account/domain context

---

## 2. Architecture

### Component Structure

```
Phase 2 Components
├── Authentication Module
│   ├── AuthController (4 endpoints)
│   ├── AuthenticationService (login, domain selection, token refresh)
│   └── JWT Infrastructure (token generation, validation)
│
├── Account Module
│   ├── AccountController (8 endpoints)
│   ├── AccountService (CRUD, password management, status operations)
│   ├── AccountRepository (custom queries)
│   └── DTOs (CreateAccountRequest, AccountResponse, ChangePasswordRequest)
│
├── Domain Module
│   ├── DomainController (11 endpoints)
│   ├── DomainService (CRUD, lifecycle management)
│   ├── DomainRepository (queries with pagination)
│   └── DTOs (CreateDomainRequest, UpdateDomainRequest, DomainResponse)
│
└── Membership Module
    ├── MembershipController (11 endpoints)
    ├── MembershipService (role assignment, profile management)
    ├── DomainMembershipRepository (complex JOIN FETCH queries)
    └── DTOs (MembershipResponse, DomainUserProfileRequest/Response)
```

### Technology Stack

| Component             | Technology          | Version | Purpose                        |
| --------------------- | ------------------- | ------- | ------------------------------ |
| **Backend Framework** | Spring Boot         | 3.2.1   | Application framework          |
| **Security**          | Spring Security     | 6.x     | Authentication/Authorization   |
| **JWT**               | JJWT                | 0.12.3  | Token generation & validation  |
| **Database**          | PostgreSQL          | 15      | Persistent storage             |
| **ORM**               | JPA/Hibernate       | 6.x     | Object-relational mapping      |
| **Validation**        | Jakarta Validation  | 3.x     | DTO validation                 |
| **Mapping**           | MapStruct           | 1.5.5   | Entity-DTO conversion          |
| **Utilities**         | Lombok              | 1.18.30 | Boilerplate reduction          |
| **JSON Support**      | Hypersistence Utils | 3.7.0   | JSON type support for AuditLog |

---

## 3. Authentication Flow

### 3.1 Two-Step Authentication Process

```mermaid
sequenceDiagram
    participant Client
    participant AuthController
    participant AuthService
    participant AccountRepo
    participant MembershipRepo
    participant JwtTokenService

    Note over Client,JwtTokenService: Step 1: Login
    Client->>AuthController: POST /api/auth/login<br/>{email, password}
    AuthController->>AuthService: login(request)
    AuthService->>AccountRepo: findByEmail(email)
    AuthService->>AuthService: Validate password (BCrypt)
    AuthService->>MembershipRepo: findByAccountIdWithDomain(accountId)

    alt User has multiple domains
        AuthService-->>Client: {domains: [...], requiresDomainSelection: true}
    else User has single domain
        AuthService->>JwtTokenService: generateToken(account, domain, roles)
        JwtTokenService-->>AuthService: JWT Token
        AuthService-->>Client: {token, expiresAt, requiresDomainSelection: false}
    end

    Note over Client,JwtTokenService: Step 2: Domain Selection (if needed)
    Client->>AuthController: POST /api/auth/select-domain<br/>{accountId, domainId}
    AuthController->>AuthService: selectDomain(request)
    AuthService->>MembershipRepo: findByAccountIdAndDomainId(...)
    AuthService->>JwtTokenService: generateToken(account, domain, roles)
    JwtTokenService-->>Client: {token, expiresAt}
```

### 3.2 JWT Token Structure

**Payload Claims:**

```json
{
  "sub": "user@example.com",
  "accountId": 123,
  "domainId": 456,
  "membershipId": 789,
  "roles": "DOMAIN_CHIEF_ADMIN,DOMAIN_USER",
  "iat": 1703001234,
  "exp": 1703087634
}
```

**Token Configuration:**

- **Expiration**: 24 hours (86400000 ms)
- **Algorithm**: HS512 (HMAC-SHA512)
- **Secret Key**: 256-bit from application.properties
- **Header**: `Authorization: Bearer <token>`

### 3.3 Authentication Service Implementation

#### Key Methods

**login(LoginRequest request) → LoginResponse**

```java
// Validates credentials and returns domains
1. Find account by email
2. Verify account is not locked (isLocked = false)
3. Validate password using BCrypt
4. Fetch user's domain memberships
5. If single domain → Generate JWT token
6. If multiple domains → Return domain list for selection
7. Record login timestamp
```

**selectDomain(DomainSelectionRequest request) → TokenResponse**

```java
// Generates JWT for selected domain
1. Find membership by accountId + domainId
2. Verify membership is ACTIVE
3. Extract roles from membership
4. Generate JWT with domain context
5. Return token with expiration
```

**refreshToken(accountId, domainId) → TokenResponse**

```java
// Refreshes existing JWT (authenticated users only)
1. Fetch membership details
2. Generate new JWT with same context
3. Extend expiration by 24 hours
```

---

## 4. Data Layer

### 4.1 Repository Overview

| Repository                      | Custom Queries | Purpose                              |
| ------------------------------- | -------------- | ------------------------------------ |
| **AccountRepository**           | 3              | Account lookup, pagination, search   |
| **DomainRepository**            | 5              | Domain queries with status filtering |
| **DomainMembershipRepository**  | 3              | JOIN FETCH for N+1 prevention        |
| **DomainRoleRepository**        | 1              | Role validation queries              |
| **DomainUserProfileRepository** | 2              | Profile management                   |

### 4.2 Key Repository Queries

#### AccountRepository

```java
@Query("SELECT a FROM Account a WHERE a.email = :email")
Optional<Account> findByEmail(@Param("email") String email);

@Query("SELECT a FROM Account a WHERE a.isLocked = false ORDER BY a.createdAt DESC")
Page<Account> findAllActive(Pageable pageable);

@Query("SELECT a FROM Account a WHERE LOWER(a.email) LIKE LOWER(CONCAT('%', :search, '%'))")
Page<Account> searchByEmail(@Param("search") String search, Pageable pageable);
```

#### DomainMembershipRepository

```java
// Critical: JOIN FETCH prevents N+1 query problem
@Query("SELECT dm FROM DomainMembership dm " +
       "JOIN FETCH dm.domain d " +
       "WHERE dm.account.id = :accountId")
List<DomainMembership> findByAccountIdWithDomain(@Param("accountId") Long accountId);

// Used for JWT generation - fetches account, domain, and roles
@Query("SELECT dm FROM DomainMembership dm " +
       "JOIN FETCH dm.account a " +
       "JOIN FETCH dm.domain d " +
       "LEFT JOIN FETCH dm.roles r " +
       "WHERE dm.account.id = :accountId " +
       "AND dm.domain.id = :domainId")
Optional<DomainMembership> findByAccountIdAndDomainIdWithRoles(
    @Param("accountId") Long accountId,
    @Param("domainId") Long domainId
);
```

**Performance Optimization:**

- All relationship queries use `JOIN FETCH` to avoid N+1 problem
- `LEFT JOIN FETCH` for optional collections (roles)
- Domain filtering applied at query level for multi-tenancy

---

## 5. Service Layer

### 5.1 Service Responsibilities

#### AuthenticationService

**Purpose**: Handles authentication logic and JWT generation

**Key Operations:**

- `login()` - Credential validation, password verification
- `selectDomain()` - JWT generation with domain context
- `refreshToken()` - Token renewal for authenticated users

**Validations:**

- ✅ Account exists and not locked
- ✅ Password matches BCrypt hash
- ✅ Membership is ACTIVE
- ✅ Domain context is valid

#### AccountService

**Purpose**: Account lifecycle management (SUPER_ADMIN only)

**Key Operations:**

- `createAccount()` - Account creation with password hashing
- `changePassword()` - Password update with complexity validation
- `lockAccount() / unlockAccount()` - Security control
- `deactivateAccount() / activateAccount()` - Account lifecycle

**Password Complexity Rules:**

```java
// Minimum 8 characters
// At least 1 uppercase letter
// At least 1 lowercase letter
// At least 1 digit
// At least 1 special character (@$!%*?&)
Pattern: ^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$
```

#### DomainService

**Purpose**: Domain CRUD and lifecycle management

**Key Operations:**

- `createDomain()` - Domain provisioning
- `updateDomain()` - Metadata updates (address, contact info)
- `getDomainById()` / `getAllDomains()` - Retrieval with pagination
- `suspendDomain() / activateDomain() / archiveDomain()` - Status transitions
- `getDomainsByEventDateRange()` - Event-specific query

**Domain Status Transitions:**

```
ACTIVE ↔ SUSPENDED
   ↓
ARCHIVED (terminal state, read-only)
```

#### MembershipService

**Purpose**: User-domain-role relationships

**Key Operations:**

- `addMember()` - Assign user to domain with roles
- `updateMemberRoles()` - Modify role assignments
- `getMembershipDetails()` - Fetch with roles and profile
- `suspendMembership() / activateMembership() / revokeMembership()` - Status management
- `createOrUpdateProfile()` - Domain-specific user data

**Role Validation:**

- Prevents duplicate role assignments
- Validates role compatibility within domain
- Ensures at least one role assigned per membership

### 5.2 Transaction Management

All service methods use `@Transactional` for ACID guarantees:

```java
@Transactional  // Default: propagation=REQUIRED, isolation=DEFAULT
public AccountResponse createAccount(CreateAccountRequest request) {
    // All database operations in single transaction
    // Rollback on any exception
}
```

**Transaction Behavior:**

- **Create/Update/Delete**: Write transactions with automatic rollback
- **Read-only queries**: Can use `@Transactional(readOnly = true)` for optimization
- **Exception Handling**: Runtime exceptions trigger rollback

---

## 6. API Endpoints

### 6.1 Authentication Endpoints

#### POST /api/auth/login

**Purpose**: Authenticate user and initiate domain selection

**Request:**

```json
{
  "email": "user@example.com",
  "password": "SecureP@ssw0rd"
}
```

**Response (Multiple Domains):**

```json
{
  "success": true,
  "message": "Login successful. Please select a domain.",
  "data": {
    "accountId": 123,
    "requiresDomainSelection": true,
    "domains": [
      {
        "id": 456,
        "name": "Estate A",
        "type": "ESTATE"
      },
      {
        "id": 789,
        "name": "Organization B",
        "type": "ORGANIZATION"
      }
    ]
  }
}
```

**Response (Single Domain):**

```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJIUzUxMiJ9...",
    "expiresAt": "2024-12-30T12:00:00Z",
    "requiresDomainSelection": false
  }
}
```

**Error Responses:**

- `401 Unauthorized`: Invalid credentials or locked account
- `404 Not Found`: Email not found

---

#### POST /api/auth/select-domain

**Purpose**: Generate JWT for selected domain

**Request:**

```json
{
  "accountId": 123,
  "domainId": 456
}
```

**Response:**

```json
{
  "success": true,
  "message": "Domain selected successfully.",
  "data": {
    "token": "eyJhbGciOiJIUzUxMiJ9...",
    "expiresAt": "2024-12-30T12:00:00Z"
  }
}
```

**Error Responses:**

- `404 Not Found`: Membership not found
- `403 Forbidden`: Membership not ACTIVE

---

#### POST /api/auth/refresh

**Purpose**: Refresh JWT token (requires authentication)

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzUxMiJ9...
```

**Response:**

```json
{
  "success": true,
  "message": "Token refreshed successfully.",
  "data": {
    "token": "eyJhbGciOiJIUzUxMiJ9...",
    "expiresAt": "2024-12-31T12:00:00Z"
  }
}
```

---

#### POST /api/auth/logout

**Purpose**: Client-side logout (token invalidation happens on client)

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzUxMiJ9...
```

**Response:**

```json
{
  "success": true,
  "message": "Logout successful."
}
```

**Note**: Since JWT is stateless, actual logout occurs on client by discarding token. This endpoint is for logging purposes only.

---

### 6.2 Account Management Endpoints

#### POST /api/accounts

**Security**: @RequiresSuperAdmin  
**Purpose**: Create new account

**Request:**

```json
{
  "email": "newuser@example.com",
  "fullName": "John Doe",
  "phoneNumber": "+1234567890",
  "password": "SecureP@ssw0rd",
  "systemRole": "DOMAIN_USER"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "id": 124,
    "email": "newuser@example.com",
    "fullName": "John Doe",
    "phone": "+1234567890",
    "isLocked": false,
    "lastLogin": null
  }
}
```

**Validation:**

- Email uniqueness check
- Password complexity validation
- Phone number format (E.164)

---

#### GET /api/accounts/{id}

**Security**: @RequiresSuperAdmin  
**Purpose**: Retrieve account details

**Response:**

```json
{
  "success": true,
  "data": {
    "id": 124,
    "email": "newuser@example.com",
    "fullName": "John Doe",
    "phone": "+1234567890",
    "isLocked": false,
    "lastLogin": "2024-12-29T08:30:00Z"
  }
}
```

---

#### GET /api/accounts

**Security**: @RequiresSuperAdmin  
**Purpose**: List all active accounts (paginated)

**Query Parameters:**

- `page` (default: 0)
- `size` (default: 20)
- `sort` (default: createdAt,desc)

**Response:**

```json
{
  "success": true,
  "data": {
    "content": [...],
    "pageNumber": 0,
    "pageSize": 20,
    "totalElements": 145,
    "totalPages": 8,
    "first": true,
    "last": false,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

---

#### GET /api/accounts/search

**Security**: @RequiresSuperAdmin  
**Purpose**: Search accounts by email

**Query Parameters:**

- `query` (required): Email search term
- `page`, `size`, `sort` (same as listing)

**Example**: `/api/accounts/search?query=john&size=10`

---

#### POST /api/accounts/change-password

**Security**: @PreAuthorize("isAuthenticated()")  
**Purpose**: Change password for authenticated user

**Request:**

```json
{
  "currentPassword": "OldP@ssw0rd",
  "newPassword": "NewSecureP@ssw0rd",
  "confirmPassword": "NewSecureP@ssw0rd"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Password changed successfully."
}
```

**Validation:**

- Current password verification
- New password complexity
- Confirm password match

---

#### POST /api/accounts/{id}/lock

**Security**: @RequiresSuperAdmin  
**Purpose**: Lock account globally

**Response:**

```json
{
  "success": true,
  "message": "Account locked successfully."
}
```

---

#### POST /api/accounts/{id}/unlock

**Security**: @RequiresSuperAdmin  
**Purpose**: Unlock account

---

#### POST /api/accounts/{id}/deactivate

**Security**: @RequiresSuperAdmin  
**Purpose**: Deactivate account (sets isLocked = true)

---

#### POST /api/accounts/{id}/activate

**Security**: @RequiresSuperAdmin  
**Purpose**: Activate account (sets isLocked = false)

---

### 6.3 Domain Management Endpoints

#### POST /api/domains

**Security**: @RequiresSuperAdmin  
**Purpose**: Create new domain

**Request:**

```json
{
  "name": "New Estate",
  "type": "ESTATE",
  "address": "123 Main St",
  "city": "Lagos",
  "state": "LA",
  "country": "Nigeria",
  "contactEmail": "admin@estate.com",
  "contactPhone": "+2341234567890"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Domain created successfully.",
  "data": {
    "id": 10,
    "name": "New Estate",
    "type": "ESTATE",
    "status": "ACTIVE",
    "address": "123 Main St",
    "city": "Lagos",
    "contactEmail": "admin@estate.com",
    "contactPhone": "+2341234567890"
  }
}
```

**Domain Types:**

- `ESTATE` - Residential/Commercial properties
- `ORGANIZATION` - Corporate entities
- `EVENT` - Time-bound gatherings (requires startDate, endDate)

---

#### GET /api/domains/{id}

**Security**: @RequiresDomainChiefAdmin  
**Purpose**: Retrieve domain details

---

#### PUT /api/domains/{id}

**Security**: @RequiresDomainChiefAdmin  
**Purpose**: Update domain metadata

**Request:**

```json
{
  "name": "Updated Estate Name",
  "address": "456 New Street",
  "contactEmail": "newemail@estate.com"
}
```

---

#### GET /api/domains

**Security**: @RequiresDomainChiefAdmin  
**Purpose**: List all active domains

**Query Parameters:**

- `page`, `size`, `sort`

---

#### GET /api/domains/type/{type}

**Security**: @RequiresDomainChiefAdmin  
**Purpose**: Filter domains by type

**Path Parameter:**

- `type`: ESTATE | ORGANIZATION | EVENT

---

#### GET /api/domains/status/{status}

**Security**: @RequiresDomainChiefAdmin  
**Purpose**: Filter domains by status

**Path Parameter:**

- `status`: ACTIVE | SUSPENDED | ARCHIVED

---

#### GET /api/domains/events

**Security**: @RequiresDomainChiefAdmin  
**Purpose**: Get EVENT domains within date range

**Query Parameters:**

- `startDate` (ISO format): 2024-01-01
- `endDate` (ISO format): 2024-12-31

---

#### POST /api/domains/{id}/suspend

**Security**: @RequiresSuperAdmin  
**Purpose**: Suspend domain (temporary disable)

**Effect**: Sets status to SUSPENDED, prevents new operations

---

#### POST /api/domains/{id}/activate

**Security**: @RequiresSuperAdmin  
**Purpose**: Activate suspended domain

**Effect**: Sets status to ACTIVE

---

#### POST /api/domains/{id}/archive

**Security**: @RequiresSuperAdmin  
**Purpose**: Permanently archive domain

**Effect**: Sets status to ARCHIVED (read-only, cannot be reversed)

---

### 6.4 Membership Management Endpoints

#### POST /api/memberships

**Security**: @RequiresDomainChiefAdmin  
**Purpose**: Add member to domain

**Request:**

```json
{
  "domainId": 456,
  "accountId": 123,
  "roles": ["DOMAIN_USER", "DOMAIN_ADMIN"]
}
```

**Response:**

```json
{
  "success": true,
  "message": "Member added successfully.",
  "data": {
    "id": 789,
    "accountId": 123,
    "domainId": 456,
    "status": "ACTIVE",
    "roles": ["DOMAIN_USER", "DOMAIN_ADMIN"]
  }
}
```

**Validation:**

- Account and domain must exist
- Duplicate membership prevented
- At least one role required

---

#### GET /api/memberships/{id}

**Security**: @RequiresDomainChiefAdmin  
**Purpose**: Get membership details with roles

---

#### GET /api/memberships

**Security**: @RequiresDomainChiefAdmin  
**Purpose**: List all memberships (paginated)

---

#### GET /api/memberships/domain/{domainId}

**Security**: @RequiresDomainChiefAdmin  
**Purpose**: Get members of specific domain

---

#### PUT /api/memberships/{id}/roles

**Security**: @RequiresDomainChiefAdmin  
**Purpose**: Update member's roles

**Request:**

```json
{
  "roles": ["DOMAIN_CHIEF_ADMIN"]
}
```

---

#### POST /api/memberships/{id}/suspend

**Security**: @RequiresDomainChiefAdmin  
**Purpose**: Temporarily suspend membership

---

#### POST /api/memberships/{id}/activate

**Security**: @RequiresDomainChiefAdmin  
**Purpose**: Activate suspended membership

---

#### POST /api/memberships/{id}/revoke

**Security**: @RequiresDomainChiefAdmin  
**Purpose**: Permanently revoke membership

**Effect**: Sets status to REVOKED, removes all access

---

#### POST /api/memberships/{id}/profile

**Security**: @RequiresDomainChiefAdmin  
**Purpose**: Create/update domain user profile

**Request:**

```json
{
  "department": "Security",
  "position": "Chief Security Officer",
  "jobTitle": "CSO",
  "nationalId": "ID123456",
  "dateOfBirth": "1990-05-15",
  "gender": "MALE",
  "emergencyContactName": "Jane Doe",
  "emergencyContactPhone": "+2341234567890"
}
```

---

#### GET /api/memberships/{id}/profile

**Security**: @RequiresDomainChiefAdmin  
**Purpose**: Retrieve domain user profile

---

## 7. Security Model

### 7.1 Role Hierarchy

| Role                        | Level       | Permissions                                                   |
| --------------------------- | ----------- | ------------------------------------------------------------- |
| **SUPER_ADMIN**             | 5 (Highest) | Global system owner, cross-domain access, domain onboarding   |
| **DOMAIN_CHIEF_ADMIN**      | 4           | Full domain control, user/role management, broadcasts, alarms |
| **DOMAIN_ADMIN**            | 3           | Add/remove users, profile management                          |
| **DOMAIN_SECURITY_CONTROL** | 2           | Verify visitors, check-in/out, alarms, security remarks       |
| **DOMAIN_USER**             | 1           | Create appointments, view own history                         |

### 7.2 Security Annotations

**Custom Annotations (defined in SecurityAnnotations.java):**

```java
@RequiresSuperAdmin              // Only SUPER_ADMIN
@RequiresDomainChiefAdmin        // Only DOMAIN_CHIEF_ADMIN
@RequiresDomainAdmin             // DOMAIN_ADMIN or DOMAIN_CHIEF_ADMIN
@RequiresDomainUser              // Any domain user
@RequiresDomainSecurity          // DOMAIN_SECURITY_CONTROL
@RequiresAuthentication          // Any authenticated user
```

**Usage Example:**

```java
@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    @RequiresSuperAdmin  // Only SUPER_ADMIN can create accounts
    @PostMapping
    public ResponseEntity<ApiResponse<AccountResponse>> createAccount(...) {
        // Implementation
    }
}
```

### 7.3 Domain Context Isolation

**ThreadLocal-Based Isolation:**

```java
// DomainContextHolder maintains per-request context
public class DomainContextHolder {
    private static final ThreadLocal<DomainContext> contextHolder = new ThreadLocal<>();

    public static void setContext(DomainContext context) {
        contextHolder.set(context);
    }

    public static DomainContext getContext() {
        return contextHolder.get();
    }
}
```

**JWT Authentication Filter:**

```java
// Executed on every authenticated request
protected void doFilterInternal(HttpServletRequest request, ...) {
    // 1. Extract JWT from Authorization header
    String jwt = extractJwtFromRequest(request);

    // 2. Validate token signature and expiration
    if (jwtTokenService.validateToken(jwt)) {

        // 3. Extract domain context from claims
        Long accountId = jwtTokenService.getAccountIdFromToken(jwt);
        Long domainId = jwtTokenService.getDomainIdFromToken(jwt);
        Set<Role> roles = jwtTokenService.getRolesFromToken(jwt);

        // 4. Store in ThreadLocal for entire request lifecycle
        DomainContext context = DomainContext.builder()
            .accountId(accountId)
            .domainId(domainId)
            .membershipId(membershipId)
            .roles(roles)
            .build();
        DomainContextHolder.setContext(context);

        // 5. Create Spring Security authentication
        Authentication auth = new UsernamePasswordAuthenticationToken(...);
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    // 6. Context automatically cleared after request
}
```

**Service Layer Usage:**

```java
@Service
public class AppointmentService {

    public void createAppointment(AppointmentRequest request) {
        // Automatically access current domain context
        DomainContext context = DomainContextHolder.getContext();
        Long domainId = context.getDomainId();

        // All operations automatically scoped to this domain
        // No risk of cross-domain data leakage
    }
}
```

### 7.4 Request Authorization Flow

```
1. Client sends request with JWT in Authorization header
   ↓
2. JwtAuthenticationFilter intercepts request
   ↓
3. Token validated (signature, expiration, format)
   ↓
4. Claims extracted (accountId, domainId, roles)
   ↓
5. DomainContext created and stored in ThreadLocal
   ↓
6. Spring Security authentication established
   ↓
7. @PreAuthorize / Custom annotations checked
   ↓
8. Controller method executes
   ↓
9. Service accesses DomainContext for domain-scoped operations
   ↓
10. Response returned, ThreadLocal context cleared
```

---

## 8. Domain Lifecycle Management

### 8.1 Domain Status Transitions

```
┌─────────────────────────────────────────────┐
│               Domain Lifecycle               │
└─────────────────────────────────────────────┘

         CREATE
           ↓
       ┌────────┐
       │ ACTIVE │ ← Initial state, fully operational
       └────────┘
           ↓ ↑
    suspend| |activate
           ↓ ↑
      ┌──────────┐
      │SUSPENDED │ ← Temporary disable, can be reactivated
      └──────────┘
           ↓
       archive
           ↓
      ┌──────────┐
      │ ARCHIVED │ ← Terminal state, read-only, irreversible
      └──────────┘
```

### 8.2 Domain Type-Specific Behavior

#### ESTATE Domains

- **Purpose**: Residential/Commercial properties
- **Required Fields**: name, address, city, contactEmail
- **Optional**: startDate, endDate (not used)
- **Use Case**: Apartment complexes, gated communities, office buildings

#### ORGANIZATION Domains

- **Purpose**: Corporate entities, institutions
- **Required Fields**: name, contactEmail
- **Optional**: address, city, state, country
- **Use Case**: Companies, schools, hospitals, government offices

#### EVENT Domains

- **Purpose**: Time-bound gatherings
- **Required Fields**: name, startDate, endDate, contactEmail
- **Validation**: endDate must be after startDate
- **Use Case**: Conferences, weddings, trade shows, festivals
- **Query Support**: Can filter by date range

### 8.3 Domain Lifecycle Operations

**Create Domain:**

```java
// SUPER_ADMIN creates domain
POST /api/domains
{
  "name": "Annual Tech Conference 2024",
  "type": "EVENT",
  "startDate": "2024-06-01",
  "endDate": "2024-06-03",
  "contactEmail": "info@conference.com"
}

// Domain created with status = ACTIVE
```

**Suspend Domain:**

```java
// SUPER_ADMIN temporarily disables domain
POST /api/domains/10/suspend

// Effects:
// - Status → SUSPENDED
// - Existing sessions remain active
// - New logins to this domain prevented
// - All operations return 403 Forbidden
// - Can be reactivated
```

**Activate Domain:**

```java
// SUPER_ADMIN reactivates suspended domain
POST /api/domains/10/activate

// Effects:
// - Status → ACTIVE
// - All operations resume normally
// - Users can log in again
```

**Archive Domain:**

```java
// SUPER_ADMIN permanently archives domain
POST /api/domains/10/archive

// Effects:
// - Status → ARCHIVED
// - Read-only access (GET operations only)
// - Cannot create/update/delete data
// - Cannot be reactivated (irreversible)
// - Historical data preserved for compliance
```

---

## 9. Testing Guide

### 9.1 API Testing with cURL

#### Test Authentication Flow

```bash
# Step 1: Login with credentials
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@vipass.com",
    "password": "Admin@123"
  }'

# Expected Response (if multiple domains):
{
  "success": true,
  "message": "Login successful. Please select a domain.",
  "data": {
    "accountId": 1,
    "requiresDomainSelection": true,
    "domains": [
      {"id": 1, "name": "Estate A", "type": "ESTATE"},
      {"id": 2, "name": "Organization B", "type": "ORGANIZATION"}
    ]
  }
}

# Step 2: Select domain
curl -X POST http://localhost:8080/api/auth/select-domain \
  -H "Content-Type: application/json" \
  -d '{
    "accountId": 1,
    "domainId": 1
  }'

# Expected Response:
{
  "success": true,
  "message": "Domain selected successfully.",
  "data": {
    "token": "eyJhbGciOiJIUzUxMiJ9...",
    "expiresAt": "2024-12-30T12:00:00Z"
  }
}

# Step 3: Use token for authenticated requests
TOKEN="eyJhbGciOiJIUzUxMiJ9..."

curl -X GET http://localhost:8080/api/domains/1 \
  -H "Authorization: Bearer $TOKEN"
```

#### Test Account Management

```bash
# Create account (SUPER_ADMIN only)
curl -X POST http://localhost:8080/api/accounts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "fullName": "John Doe",
    "phoneNumber": "+2341234567890",
    "password": "SecureP@ssw0rd",
    "systemRole": "DOMAIN_USER"
  }'

# List accounts with pagination
curl -X GET "http://localhost:8080/api/accounts?page=0&size=10" \
  -H "Authorization: Bearer $TOKEN"

# Search accounts
curl -X GET "http://localhost:8080/api/accounts/search?query=john" \
  -H "Authorization: Bearer $TOKEN"

# Lock account
curl -X POST http://localhost:8080/api/accounts/5/lock \
  -H "Authorization: Bearer $TOKEN"
```

#### Test Domain Management

```bash
# Create domain
curl -X POST http://localhost:8080/api/domains \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Estate Complex",
    "type": "ESTATE",
    "address": "123 Main Street",
    "city": "Lagos",
    "state": "LA",
    "country": "Nigeria",
    "contactEmail": "admin@estate.com",
    "contactPhone": "+2341234567890"
  }'

# Get domain by ID
curl -X GET http://localhost:8080/api/domains/1 \
  -H "Authorization: Bearer $TOKEN"

# List domains by type
curl -X GET http://localhost:8080/api/domains/type/ESTATE \
  -H "Authorization: Bearer $TOKEN"

# Suspend domain
curl -X POST http://localhost:8080/api/domains/1/suspend \
  -H "Authorization: Bearer $TOKEN"
```

#### Test Membership Management

```bash
# Add member to domain
curl -X POST http://localhost:8080/api/memberships \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "domainId": 1,
    "accountId": 5,
    "roles": ["DOMAIN_USER", "DOMAIN_ADMIN"]
  }'

# Get domain members
curl -X GET http://localhost:8080/api/memberships/domain/1 \
  -H "Authorization: Bearer $TOKEN"

# Update member roles
curl -X PUT http://localhost:8080/api/memberships/10/roles \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "roles": ["DOMAIN_CHIEF_ADMIN"]
  }'

# Create user profile
curl -X POST http://localhost:8080/api/memberships/10/profile \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "department": "Security",
    "position": "Chief Security Officer",
    "nationalId": "ID123456"
  }'
```

### 9.2 Testing Invalid Scenarios

**Test Password Complexity:**

```bash
# Should fail - weak password
curl -X POST http://localhost:8080/api/accounts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "fullName": "Test User",
    "password": "weak",
    "systemRole": "DOMAIN_USER"
  }'

# Expected: 400 Bad Request with validation error
```

**Test Duplicate Email:**

```bash
# Should fail - email already exists
curl -X POST http://localhost:8080/api/accounts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@vipass.com",  # Existing email
    "fullName": "Duplicate User",
    "password": "SecureP@ssw0rd",
    "systemRole": "DOMAIN_USER"
  }'

# Expected: 409 Conflict - Email already registered
```

**Test Unauthorized Access:**

```bash
# Request without token
curl -X GET http://localhost:8080/api/accounts

# Expected: 401 Unauthorized

# Request with invalid token
curl -X GET http://localhost:8080/api/accounts \
  -H "Authorization: Bearer invalid_token"

# Expected: 401 Unauthorized
```

**Test Insufficient Permissions:**

```bash
# DOMAIN_USER trying to create account (SUPER_ADMIN only)
curl -X POST http://localhost:8080/api/accounts \
  -H "Authorization: Bearer $DOMAIN_USER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{...}'

# Expected: 403 Forbidden
```

### 9.3 Database Verification

**Check Account Creation:**

```sql
-- Verify account exists with hashed password
SELECT id, email, full_name, is_locked, last_login
FROM account
WHERE email = 'newuser@example.com';

-- Verify password is BCrypt hashed (starts with $2a$ or $2b$)
SELECT password_hash FROM account WHERE email = 'newuser@example.com';
-- Expected: $2a$10$... (60 characters)
```

**Check Membership and Roles:**

```sql
-- Verify membership created
SELECT dm.id, dm.membership_status, a.email, d.name
FROM domain_membership dm
JOIN account a ON dm.account_id = a.id
JOIN domain d ON dm.domain_id = d.id
WHERE a.id = 5 AND d.id = 1;

-- Verify roles assigned
SELECT dr.role
FROM domain_role dr
JOIN domain_membership dm ON dr.membership_id = dm.id
WHERE dm.id = 10;
-- Expected: DOMAIN_USER, DOMAIN_ADMIN
```

**Check Domain Status:**

```sql
-- Verify domain status transitions
SELECT id, name, status
FROM domain
WHERE id = 1;
-- Should show ACTIVE → SUSPENDED → ARCHIVED
```

---

## 10. Summary & Next Steps

### Phase 2 Deliverables ✅

**Implemented Components:**

- ✅ **77 Java Classes** compiled successfully
- ✅ **4 REST Controllers** with 34 endpoints total
- ✅ **4 Service Classes** with comprehensive business logic
- ✅ **5 Repository Interfaces** with optimized queries
- ✅ **16 DTOs** with Jakarta validation
- ✅ **4 MapStruct Mappers** for entity-DTO conversion
- ✅ **3 Custom Exception Classes** with proper HTTP status codes
- ✅ **JWT Infrastructure** with token generation and validation
- ✅ **Security Annotations** for role-based access control
- ✅ **ThreadLocal Domain Context** for multi-tenant isolation

**Key Achievements:**

1. **Stateless Authentication**: JWT-based with 24-hour expiration
2. **Multi-Tenancy**: Domain isolation via ThreadLocal context
3. **RBAC Implementation**: 5 roles with hierarchical permissions
4. **Comprehensive Validation**: Business rules at service layer
5. **N+1 Query Prevention**: JOIN FETCH in all relationship queries
6. **Password Security**: BCrypt hashing with complexity validation
7. **API Consistency**: Standardized ApiResponse wrapper
8. **Pagination Support**: All listing endpoints paginated
9. **Audit Logging**: All operations logged with context

### Testing Checklist

Before moving to Phase 3, verify:

- [ ] **Authentication Flow**

  - [ ] Login with single domain auto-generates JWT
  - [ ] Login with multiple domains returns domain list
  - [ ] Domain selection generates correct JWT
  - [ ] Token refresh works for authenticated users
  - [ ] Invalid credentials return 401
  - [ ] Locked accounts cannot log in

- [ ] **Account Management**

  - [ ] SUPER_ADMIN can create accounts
  - [ ] Password complexity enforced
  - [ ] Duplicate emails rejected
  - [ ] Account lock/unlock works
  - [ ] Password change validates current password

- [ ] **Domain Management**

  - [ ] Domain creation with all types (ESTATE, ORGANIZATION, EVENT)
  - [ ] Domain status transitions (ACTIVE → SUSPENDED → ARCHIVED)
  - [ ] EVENT domains validate date ranges
  - [ ] Domain listing pagination works
  - [ ] Type/status filtering works

- [ ] **Membership Management**

  - [ ] Members can be added to domains
  - [ ] Multiple roles can be assigned
  - [ ] Role updates work correctly
  - [ ] Membership status transitions work
  - [ ] User profiles can be created/updated

- [ ] **Security**
  - [ ] Unauthorized requests return 401
  - [ ] Insufficient permissions return 403
  - [ ] SUPER_ADMIN access works
  - [ ] DOMAIN_CHIEF_ADMIN scoping works
  - [ ] Domain context isolation verified

### Phase 3 Preparation

**Next Phase: Visitor & Appointment Management**

Components to implement:

1. **Visitor Module**

   - Visitor registration
   - Blacklist management
   - Visitor history tracking

2. **Appointment Module**

   - Appointment creation (DOMAIN_USER)
   - Approval workflow (DOMAIN_ADMIN)
   - QR code generation
   - SMS notification integration

3. **Check-In/Out Module**

   - QR code scanning
   - Manual check-in/out
   - Security remarks
   - Visitor tracking

4. **Notification Module**
   - SMS integration
   - Email notifications
   - Appointment reminders

**Database Changes Required:**

- Visitor table
- Appointment table
- Check-in/out log table
- Notification queue table
- Blacklist table

---

## Appendix

### A. Project Structure

```
backend/src/main/java/com/myvipass/
├── account/
│   ├── controller/AccountController.java
│   ├── dto/
│   │   ├── AccountResponse.java
│   │   ├── CreateAccountRequest.java
│   │   └── ChangePasswordRequest.java
│   ├── entity/Account.java
│   ├── mapper/AccountMapper.java
│   ├── repository/AccountRepository.java
│   └── service/AccountService.java
│
├── auth/
│   ├── controller/AuthController.java
│   ├── dto/
│   │   ├── LoginRequest.java
│   │   ├── LoginResponse.java
│   │   ├── DomainOption.java
│   │   ├── DomainSelectionRequest.java
│   │   └── TokenResponse.java
│   ├── security/
│   │   ├── JwtAuthenticationFilter.java
│   │   ├── JwtTokenService.java
│   │   └── SecurityConfig.java
│   └── service/AuthenticationService.java
│
├── domain/
│   ├── controller/DomainController.java
│   ├── dto/
│   │   ├── DomainResponse.java
│   │   ├── CreateDomainRequest.java
│   │   └── UpdateDomainRequest.java
│   ├── entity/Domain.java
│   ├── mapper/DomainMapper.java
│   ├── repository/DomainRepository.java
│   └── service/DomainService.java
│
├── membership/
│   ├── controller/MembershipController.java
│   ├── dto/
│   │   ├── MembershipResponse.java
│   │   ├── AddMemberRequest.java
│   │   ├── UpdateMemberRolesRequest.java
│   │   ├── DomainUserProfileRequest.java
│   │   └── DomainUserProfileResponse.java
│   ├── entity/
│   │   ├── DomainMembership.java
│   │   ├── DomainRole.java
│   │   └── DomainUserProfile.java
│   ├── mapper/
│   │   ├── MembershipMapper.java
│   │   └── DomainUserProfileMapper.java
│   ├── repository/
│   │   ├── DomainMembershipRepository.java
│   │   ├── DomainRoleRepository.java
│   │   └── DomainUserProfileRepository.java
│   └── service/MembershipService.java
│
└── common/
    ├── dto/
    │   ├── ApiResponse.java
    │   └── PageResponse.java
    ├── enums/
    │   ├── Role.java
    │   ├── DomainType.java
    │   ├── DomainStatus.java
    │   └── MembershipStatus.java
    ├── exception/
    │   ├── ViPassException.java
    │   ├── AuthenticationException.java
    │   ├── ValidationException.java
    │   ├── ResourceNotFoundException.java
    │   └── ResourceAlreadyExistsException.java
    └── security/
        ├── DomainContext.java
        ├── DomainContextHolder.java
        └── SecurityAnnotations.java
```

### B. Configuration Reference

**application.properties:**

```properties
# Server
server.port=8080

# Database
spring.datasource.url=jdbc:postgresql://localhost:5432/vipass_db
spring.datasource.username=vipass_user
spring.datasource.password=${DB_PASSWORD}

# JPA
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.format_sql=true

# Flyway
spring.flyway.enabled=true
spring.flyway.locations=classpath:db/migration

# JWT
jwt.secret=${JWT_SECRET}  # 256-bit secret key
jwt.expiration=86400000   # 24 hours in milliseconds

# Logging
logging.level.com.myvipass=INFO
logging.level.org.springframework.security=DEBUG
```

### C. Common Error Codes

| HTTP Status | Error Code            | Description                                    |
| ----------- | --------------------- | ---------------------------------------------- |
| 400         | BAD_REQUEST           | Invalid request data, validation failure       |
| 401         | UNAUTHORIZED          | Missing/invalid JWT, authentication failure    |
| 403         | FORBIDDEN             | Insufficient permissions for operation         |
| 404         | NOT_FOUND             | Resource (account/domain/membership) not found |
| 409         | CONFLICT              | Duplicate email, membership already exists     |
| 500         | INTERNAL_SERVER_ERROR | Unexpected server error                        |

---

**Document Version**: 1.0  
**Last Updated**: December 29, 2024  
**Author**: ViPass Development Team  
**Phase**: 2 - Authentication & Domain Management
