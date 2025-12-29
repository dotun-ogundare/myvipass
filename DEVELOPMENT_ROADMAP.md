# ViPass Development Roadmap

**Project:** ViPass Access Control  
**Tagline:** Your most trusted access management solution  
**Domain:** www.myvipass.com  
**Base Package:** com.myvipass

---

## Development Philosophy

The ViPass system is developed in iterative phases. Each phase:

- Delivers working, testable functionality
- Is accompanied by comprehensive technical documentation
- Builds incrementally on previous phases
- Maintains strict domain isolation and security standards

---

## Phase 1: Foundation & Core Infrastructure (CURRENT)

**Objective:** Establish the foundational backend architecture with database, security, and core domain models.

### Deliverables:

1. **Backend Project Setup**

   - Spring Boot 3.x project with Java 17
   - Maven/Gradle configuration
   - Application properties for dev/prod profiles
   - Docker Compose for local PostgreSQL

2. **Database Layer**

   - Complete Flyway migration scripts
   - All tables from schema document
   - Indexes for performance
   - Constraints for data integrity

3. **Core Entities**

   - Account entity
   - Domain entity
   - DomainMembership entity
   - DomainRole entity
   - DomainUserProfile entity
   - Base audit entities with @MappedSuperclass

4. **Security Infrastructure**

   - JWT token generation and validation
   - Custom authentication provider
   - Domain context holder (ThreadLocal)
   - Role-based access control annotations
   - Security configuration

5. **Common Infrastructure**
   - Exception handling framework
   - API response wrappers
   - Base DTOs and mappers (MapStruct)
   - Utility classes
   - Constants and enums

### Technical Documentation:

- Phase 1 Technical Guide (comprehensive)

---

## Phase 2: Authentication & Domain Management

**Objective:** Implement user authentication, domain selection, and domain membership management.

### Deliverables:

1. **Authentication Module**

   - Login API (email/password)
   - Domain selection after login
   - JWT with domain context
   - Logout and token refresh

2. **Domain Module**

   - Domain CRUD operations (SUPER_ADMIN only)
   - Domain lifecycle management (ACTIVE, SUSPENDED, ARCHIVED)
   - Domain type-specific validation (ESTATE, ORGANIZATION, EVENT)

3. **Membership Module**

   - Add users to domains
   - Role assignment within domains
   - Membership activation/suspension
   - Domain user profile management

4. **Account Management**
   - Account registration (by SUPER_ADMIN or DOMAIN_CHIEF_ADMIN)
   - Password change
   - Account lock/unlock

### Technical Documentation:

- Phase 2 Technical Guide

---

## Phase 3: Visitor & Appointment Management

**Objective:** Build the core visitor management and appointment scheduling system.

### Deliverables:

1. **Visitor Module**

   - Visitor CRUD within domain context
   - Blacklist management (DOMAIN_CHIEF_ADMIN)
   - Visitor search and filtering
   - Duplicate visitor detection

2. **Appointment Module**

   - Appointment creation by DOMAIN_USER
   - QR code generation (UUID + HMAC signature)
   - SMS code generation for non-smartphone users
   - Car and companion specification
   - Identity means declaration
   - Appointment lifecycle (ACTIVE → CURRENT → USED)
   - Appointment cancellation
   - Appointment expiration handling

3. **QR Code Service**
   - Secure QR generation with server-side signature
   - Google Wallet pass integration
   - QR verification logic

### Technical Documentation:

- Phase 3 Technical Guide

---

## Phase 4: Access Control & Security Operations

**Objective:** Implement visitor check-in/check-out and security personnel workflows.

### Deliverables:

1. **Access Session Module**

   - Check-in process (QR/SMS verification)
   - Status transition (ACTIVE → CURRENT)
   - Check-out process (NORMAL/MANUAL)
   - Status transition (CURRENT → USED)
   - Access session logging

2. **Security Remark Module**

   - Conduct assessment (NORMAL, BAD, ALARM)
   - Remark creation and management
   - Host notification on shared remarks
   - Alarm escalation to DOMAIN_CHIEF_ADMIN

3. **Blacklist Enforcement**
   - Pre-appointment validation against blacklist
   - Notification on blacklist events

### Technical Documentation:

- Phase 4 Technical Guide

---

## Phase 5: Messaging & Notifications

**Objective:** Implement domain broadcast messaging and notification system.

### Deliverables:

1. **Broadcast Module**

   - Message creation by DOMAIN_CHIEF_ADMIN
   - Audience targeting (SECURITY, ADMIN, USERS, ALL)
   - Email delivery integration

2. **Notification Service**
   - Email notification templates
   - SMS notification templates
   - Notification scheduling and delivery
   - Notification history

### Technical Documentation:

- Phase 5 Technical Guide

---

## Phase 6: Auditing & Reporting

**Objective:** Complete audit trail and implement reporting capabilities.

### Deliverables:

1. **Audit Module**

   - Comprehensive audit logging for all sensitive actions
   - Audit log querying and filtering
   - Audit trail export

2. **Appointment Event Tracking**

   - Event logging for all appointment lifecycle changes
   - Event timeline view

3. **Reporting**
   - Access reports by date range
   - Security incident reports
   - Domain activity dashboards
   - Visitor frequency reports

### Technical Documentation:

- Phase 6 Technical Guide

---

## Phase 7: Frontend Foundation

**Objective:** Build React frontend with authentication and domain selection.

### Deliverables:

1. **Frontend Project Setup**

   - Vite + React + TypeScript
   - MUI/Ant Design component library
   - TanStack Query setup
   - Zustand store configuration
   - React Hook Form + Zod

2. **Authentication UI**

   - Login page
   - Domain selection screen
   - JWT token management
   - Protected route wrapper

3. **Layout & Navigation**
   - Main application layout
   - Domain switcher component
   - Role-based navigation menu
   - User profile dropdown

### Technical Documentation:

- Phase 7 Technical Guide (Frontend)

---

## Phase 8: Frontend - Domain User Features

**Objective:** Implement visitor and appointment management UI for domain users.

### Deliverables:

1. **Visitor Management UI**

   - Visitor list and search
   - Add/edit visitor forms
   - Visitor detail view

2. **Appointment Management UI**
   - Create appointment wizard
   - Appointment list with status indicators
   - Appointment detail view
   - QR code display
   - SMS code display
   - Cancel appointment
   - Google Wallet integration

### Technical Documentation:

- Phase 8 Technical Guide (Frontend)

---

## Phase 9: Frontend - Security & Admin Features

**Objective:** Build UI for security personnel and administrators.

### Deliverables:

1. **Security UI**

   - QR/SMS code scanner
   - Check-in interface
   - Check-out interface
   - Conduct assessment form
   - Active visitors dashboard

2. **Admin UI**

   - User management
   - Role assignment
   - Domain settings
   - Blacklist management

3. **Chief Admin UI**
   - Broadcast messaging
   - Alarm dashboard
   - Domain statistics

### Technical Documentation:

- Phase 9 Technical Guide (Frontend)

---

## Phase 10: Testing & Deployment

**Objective:** Comprehensive testing and production deployment setup.

### Deliverables:

1. **Testing**

   - Unit tests for business logic
   - Integration tests for API endpoints
   - End-to-end tests for critical flows
   - Security testing

2. **Deployment**

   - Production database configuration
   - CI/CD pipeline
   - Docker containerization
   - Environment configuration
   - Monitoring and logging setup

3. **User Documentation**
   - User guide for DOMAIN_USER
   - User guide for DOMAIN_SECURITY_CONTROL
   - User guide for DOMAIN_ADMIN
   - User guide for DOMAIN_CHIEF_ADMIN
   - User guide for SUPER_ADMIN

### Technical Documentation:

- Phase 10 Technical Guide
- Deployment Guide
- Operations Manual

---

## Phase 11: Future Enhancements

**Objective:** Advanced features and optimizations.

### Potential Features:

1. Payment integration for paid events
2. Mobile app for security personnel
3. Analytics dashboard
4. Multi-language support
5. Advanced reporting and data export
6. Visitor self-service portal
7. Integration with physical access control systems
8. Facial recognition integration
9. Vehicle plate recognition

---

## Current Status

**Active Phase:** Phase 1 - Foundation & Core Infrastructure  
**Last Updated:** December 28, 2025

---

## Development Standards

### Code Quality

- Comprehensive JavaDoc for all public APIs
- DTOs for all API requests/responses
- MapStruct for entity-DTO mapping
- Consistent error handling
- Input validation on all endpoints

### Security Standards

- All endpoints require authentication (except login)
- Domain context validation on every request
- RBAC enforcement at method level
- SQL injection prevention via JPA
- XSS prevention in frontend

### Documentation Standards

- Technical documentation for each phase
- Code comments for complex business logic
- API documentation (OpenAPI/Swagger)
- Database migration comments
- Architecture decision records

---

**Next Steps:** Begin Phase 1 implementation
