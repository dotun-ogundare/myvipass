# ViPass Access Control - Backend

Multi-tenant visitor access control system backend built with Spring Boot.

## Prerequisites

- Java 17 or higher
- Maven 3.8+
- PostgreSQL 15+ (or use Docker Compose)
- Docker & Docker Compose (optional, for local development)

## Quick Start

### Using Docker Compose (Recommended for Development)

1. Start PostgreSQL database:

```bash
docker-compose up -d postgres
```

2. Run the application:

```bash
cd backend
mvn spring-boot:run
```

### Manual Setup

1. Install PostgreSQL and create database:

```sql
CREATE DATABASE vipass_db;
CREATE USER vipass_user WITH PASSWORD 'vipass_password';
GRANT ALL PRIVILEGES ON DATABASE vipass_db TO vipass_user;
```

2. Update `application.yml` with your database credentials

3. Run the application:

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

## Build

```bash
mvn clean package
```

The packaged JAR will be in `target/vipass-backend-1.0.0-SNAPSHOT.jar`

## Run Tests

```bash
mvn test
```

## API Documentation

Once the application is running, access:

- Swagger UI: http://localhost:8080/api/v1/swagger-ui.html
- OpenAPI Docs: http://localhost:8080/api/v1/api-docs

## Project Structure

```
backend/
├── src/
│   ├── main/
│   │   ├── java/com/myvipass/
│   │   │   ├── ViPassApplication.java
│   │   │   ├── auth/          # Authentication & JWT
│   │   │   ├── domain/        # Domain management
│   │   │   ├── membership/    # Domain memberships
│   │   │   ├── visitor/       # Visitor management
│   │   │   ├── appointment/   # Appointments
│   │   │   ├── access/        # Access control
│   │   │   ├── security/      # Security remarks
│   │   │   ├── messaging/     # Notifications & broadcasts
│   │   │   ├── audit/         # Audit logging
│   │   │   └── common/        # Shared utilities
│   │   └── resources/
│   │       ├── application.yml
│   │       └── db/migration/  # Flyway migrations
│   └── test/
├── pom.xml
└── README.md
```

## Environment Variables

Required for production:

- `JWT_SECRET_KEY`: Secret key for JWT signing (minimum 256 bits)
- `QR_SIGNATURE_SECRET`: Secret for QR code signing
- `MAIL_USERNAME`: SMTP username
- `MAIL_PASSWORD`: SMTP password

## Development

### Code Quality Standards

- All public APIs must have JavaDoc
- Use DTOs for all API requests/responses
- Use MapStruct for entity-DTO mapping
- Follow domain-driven design principles
- Enforce domain isolation in all queries

### Database Migrations

All schema changes must be done through Flyway migrations in `src/main/resources/db/migration/`

Migration naming: `V{version}__{description}.sql`
Example: `V001__create_core_tables.sql`

## License

Proprietary - ViPass Access Control System
