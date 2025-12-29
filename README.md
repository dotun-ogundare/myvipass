# ViPass Access Control

Your most trusted access management solution.

## Project Overview

ViPass is a multi-tenant, multi-domain visitor access control system designed to serve Estates, Organizations, and Events with strict domain isolation.

## Features

- **Multi-Domain Support**: Single account, multiple domains with different roles
- **Strict Isolation**: Domain-scoped data with enforced tenant boundaries
- **Flexible Access**: QR codes, SMS codes, and Google Wallet integration
- **Role-Based Security**: Comprehensive RBAC with domain-specific permissions
- **Audit Trail**: Complete tracking of all sensitive operations
- **Real-time Access Control**: Check-in/check-out with security assessments

## Project Structure

```
myvipass/
├── backend/                    # Spring Boot application
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/myvipass/
│   │   │   │   ├── account/           # Account management
│   │   │   │   ├── domain/            # Domain management
│   │   │   │   ├── membership/        # Domain memberships & roles
│   │   │   │   ├── visitor/           # Visitor management
│   │   │   │   ├── appointment/       # Appointments & events
│   │   │   │   ├── access/            # Access sessions
│   │   │   │   ├── security/          # Security remarks
│   │   │   │   ├── messaging/         # Notifications & broadcasts
│   │   │   │   ├── audit/             # Audit logging
│   │   │   │   ├── auth/              # Authentication & JWT
│   │   │   │   └── common/            # Shared utilities
│   │   │   └── resources/
│   │   │       ├── application.yml
│   │   │       └── db/migration/      # Flyway migrations
│   │   └── test/
│   └── pom.xml
├── frontend/                   # React application (coming in Phase 7)
├── technical documentation/     # Developer documentation
├── docker-compose.yml          # Local development database
├── DEVELOPMENT_ROADMAP.md      # Development plan
└── README.md
```

## Technology Stack

### Backend

- Java 17
- Spring Boot 3.2.1
- Spring Security with JWT
- Spring Data JPA (Hibernate)
- PostgreSQL 15
- Flyway (database migrations)
- MapStruct (DTO mapping)

### Frontend (Phase 7+)

- React + TypeScript
- Vite
- MUI / Ant Design
- TanStack Query
- Zustand
- React Hook Form + Zod

## Quick Start

See [backend/README.md](backend/README.md) for detailed setup instructions.

### Prerequisites

- Java 17+
- Maven 3.8+
- Docker & Docker Compose (recommended)

### Running Locally

1. Start PostgreSQL:

```bash
docker-compose up -d postgres
```

2. Run backend:

```bash
cd backend
mvn spring-boot:run
```

3. Access Swagger UI:

```
http://localhost:8080/api/v1/swagger-ui.html
```

## Development Status

**Current Phase:** Phase 1 - Foundation & Core Infrastructure ✅

See [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) for the complete development plan.

### Completed

- ✅ Project structure and build configuration
- ✅ Database schema and Flyway migrations
- ✅ JPA entities with relationships
- ✅ Security infrastructure (JWT, RBAC, domain context)
- ✅ Common utilities and exception handling

### Next Steps

- Phase 2: Authentication & Domain Management
- Phase 3: Visitor & Appointment Management
- Phase 4: Access Control & Security Operations
- Phase 5: Messaging & Notifications
- Phase 6: Auditing & Reporting
- Phase 7+: Frontend Development

## Core Concepts

### Domain Isolation

Every operation in ViPass executes within a domain context. All queries conceptually read as:

```sql
SELECT * FROM entity WHERE domain_id = :activeDomainId AND ...
```

### Accounts vs Memberships

- **Account**: Represents a real person (global, used for login)
- **Membership**: Links an account to a domain with specific roles

### Role Hierarchy

1. **SUPER_ADMIN** - Global system owner
2. **DOMAIN_CHIEF_ADMIN** - Full domain control
3. **DOMAIN_ADMIN** - User management
4. **DOMAIN_USER** - Create appointments
5. **DOMAIN_SECURITY_CONTROL** - Verify visitors

### Appointment Lifecycle

```
ACTIVE → CURRENT → USED
  ↓         ↓
CANCELED  EXPIRED
```

## Documentation

- [Development Roadmap](DEVELOPMENT_ROADMAP.md)
- [Architecture](vipass_architecture.md)
- [Database Schema](vipass_database_schema.md)
- [Technical Documentation](technical%20documentation/)
- [Backend README](backend/README.md)

## Contributing

This is a proprietary project. For development guidelines, see the technical documentation.

## License

Proprietary - ViPass Access Control System  
© 2025 MyViPass. All rights reserved.

## Contact

Website: [www.myvipass.com](https://www.myvipass.com)
