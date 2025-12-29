# ViPass - Quick Reference Guide

## Phase 1 Summary

### What Was Built

✅ **Complete backend foundation:**

- Spring Boot project with Maven
- PostgreSQL database with Flyway migrations
- 12 JPA entities with relationships
- JWT authentication infrastructure
- Domain context isolation system
- Role-based access control
- Exception handling framework
- Common utilities and base classes

### Project Structure

```
backend/
├── account/              # Account entity
├── domain/               # Domain entity
├── membership/           # DomainMembership, DomainRole, DomainUserProfile
├── visitor/              # Visitor entity
├── appointment/          # Appointment, AppointmentEvent entities
├── access/               # AccessSession entity
├── security/             # SecurityRemark entity
├── messaging/            # DomainBroadcastMessage entity
├── audit/                # AuditLog entity
├── auth/                 # JWT security configuration
└── common/               # Shared components
    ├── entity/           # BaseEntity, DomainScopedEntity
    ├── enums/            # All enumerations
    ├── exception/        # Exception hierarchy
    ├── dto/              # Response wrappers
    └── security/         # DomainContext, SecurityAnnotations
```

## Quick Commands

### Start Development Environment

```bash
# Start PostgreSQL
docker-compose up -d postgres

# Run application
cd backend
mvn spring-boot:run
```

### Access Points

- **Application:** http://localhost:8080/api/v1
- **Swagger UI:** http://localhost:8080/api/v1/swagger-ui.html
- **PgAdmin:** http://localhost:5050 (admin@myvipass.com / admin)

### Database Access

```bash
# Connect to database
docker exec -it vipass-postgres psql -U vipass_user -d vipass_db

# Useful queries
\dt                                    # List tables
\d table_name                          # Describe table
SELECT * FROM flyway_schema_history;   # Migration history
```

## Key Concepts

### Domain Isolation

```java
// ALWAYS filter by domain_id
@Query("SELECT a FROM Appointment a WHERE a.domainId = :domainId")
List<Appointment> findByDomainId(@Param("domainId") Long domainId);

// Get active domain from context
Long domainId = DomainContextHolder.getActiveDomainId();
```

### Entity Relationships

```
Account (global)
  └─→ DomainMembership (account in domain)
       └─→ DomainRole (roles in domain)

Domain (tenant)
  └─→ Visitor (domain-scoped)
       └─→ Appointment
            ├─→ AccessSession
            ├─→ SecurityRemark
            └─→ AppointmentEvent
```

### Security Annotations

```java
@RequiresSuperAdmin              // Only SUPER_ADMIN
@RequiresDomainChiefAdmin        // Only DOMAIN_CHIEF_ADMIN
@RequiresDomainAdmin             // DOMAIN_ADMIN or DOMAIN_CHIEF_ADMIN
@RequiresDomainUser              // Only DOMAIN_USER
@RequiresDomainSecurity          // Only DOMAIN_SECURITY_CONTROL
@RequiresAuthentication          // Any authenticated user
```

## Common Patterns

### Creating an Entity

```java
@Entity
@Table(name = "example")
public class Example extends DomainScopedEntity {  // For domain-scoped entities

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private Parent parent;

    // Business methods
    public void doSomething() {
        // Business logic
    }
}
```

### API Response Pattern

```java
@RestController
@RequestMapping("/examples")
public class ExampleController {

    @RequiresDomainUser
    @PostMapping
    public ApiResponse<ExampleDto> create(@RequestBody ExampleDto dto) {
        ExampleDto created = service.create(dto);
        return ApiResponse.success("Created successfully", created);
    }

    @GetMapping("/{id}")
    public ApiResponse<ExampleDto> get(@PathVariable Long id) {
        ExampleDto example = service.findById(id);
        return ApiResponse.success(example);
    }
}
```

### Exception Handling

```java
// Throw custom exceptions
if (visitor.isBlacklisted()) {
    throw new BusinessRuleException("Visitor is blacklisted");
}

if (!appointment.isActive()) {
    throw new IllegalStateException("Appointment must be ACTIVE");
}

Visitor visitor = repository.findById(id)
    .orElseThrow(() -> ResourceNotFoundException.of("Visitor", id));
```

## Database Schema

### Core Tables

- `account` - User accounts (global)
- `domain` - Tenants (estates, organizations, events)
- `domain_membership` - Account-to-domain links
- `domain_role` - Roles assigned to memberships
- `visitor` - Domain-scoped visitors
- `appointment` - Scheduled visits
- `access_session` - Check-in/check-out records
- `security_remark` - Security observations
- `audit_log` - Complete audit trail

### Indexes

All tables have proper indexes on:

- Primary keys (automatic)
- Foreign keys
- domain_id (for multi-tenancy)
- Status fields
- Composite indexes for common queries

## Environment Variables

### Required for Production

```bash
export JWT_SECRET_KEY="your-256-bit-secret-key"
export QR_SIGNATURE_SECRET="your-qr-signing-secret"
export MAIL_USERNAME="smtp-username"
export MAIL_PASSWORD="smtp-password"
```

### Database Configuration

```bash
export DB_URL="jdbc:postgresql://host:5432/vipass_db"
export DB_USERNAME="vipass_user"
export DB_PASSWORD="vipass_password"
```

## Next Steps (Phase 2)

### Authentication APIs

- [ ] POST /auth/login - User login
- [ ] POST /auth/select-domain - Domain selection
- [ ] POST /auth/refresh - Token refresh

### Domain Management

- [ ] CRUD operations for domains
- [ ] Domain lifecycle management
- [ ] Domain onboarding workflow

### Membership Management

- [ ] Add users to domains
- [ ] Assign/remove roles
- [ ] Manage membership status

## Troubleshooting

### Application Won't Start

1. Check PostgreSQL is running: `docker ps`
2. Verify database connection in application.yml
3. Check Flyway migrations: Look for errors in logs
4. Clear target folder: `mvn clean`

### LazyInitializationException

Add @Transactional or use JOIN FETCH:

```java
@Transactional(readOnly = true)
public AppointmentDto findById(Long id) {
    // Can access lazy relationships
}
```

### Domain Context Missing

Ensure endpoint requires authentication:

```java
@RequiresAuthentication
@GetMapping
public List<ExampleDto> getAll() {
    Long domainId = DomainContextHolder.getActiveDomainId();
    // ...
}
```

## Resources

- **Technical Documentation:** `technical documentation/Phase_1_Technical_Documentation.md`
- **Architecture:** `vipass_architecture.md`
- **Database Schema:** `vipass_database_schema.md`
- **Development Roadmap:** `DEVELOPMENT_ROADMAP.md`

## File Locations

### Configuration

- `backend/src/main/resources/application.yml`
- `backend/pom.xml`
- `docker-compose.yml`

### Database

- `backend/src/main/resources/db/migration/V001__create_core_tables.sql`

### Entities

- `backend/src/main/java/com/myvipass/{module}/entity/`

### Security

- `backend/src/main/java/com/myvipass/auth/security/`
- `backend/src/main/java/com/myvipass/common/security/`

## Testing

### Unit Test Template

```java
@SpringBootTest
class ExampleServiceTest {

    @Autowired
    private ExampleService service;

    @Test
    void shouldCreateExample() {
        // Arrange
        ExampleDto dto = createTestDto();

        // Act
        ExampleDto result = service.create(dto);

        // Assert
        assertNotNull(result.getId());
        assertEquals("Expected", result.getName());
    }
}
```

## Maven Commands

```bash
# Clean and build
mvn clean install

# Run tests
mvn test

# Run application
mvn spring-boot:run

# Package JAR
mvn package

# Skip tests
mvn clean install -DskipTests
```

## Git Workflow

```bash
# Initial commit
git add .
git commit -m "Phase 1: Foundation & Core Infrastructure"

# Create feature branch for Phase 2
git checkout -b feature/phase-2-authentication

# After Phase 2 complete
git checkout main
git merge feature/phase-2-authentication
git tag v1.1.0-phase2
```

---

**Phase 1 Complete!** ✅

Ready to move to Phase 2: Authentication & Domain Management
