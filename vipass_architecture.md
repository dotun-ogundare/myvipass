
# ViPass – Software Architecture Document

This document describes the architecture of ViPass, an enterprise-grade, multi-tenant access control platform.

---

## Overview

ViPass is designed as a modular monolith that supports secure access control for Estates, Organizations, and Events.
Despite being a single deployable unit, the application is internally divided into well-defined modules. monolith with strict modular boundaries + domain-first execution model

---

## Role Hierarchy

- SUPER_ADMIN

- DOMAIN_CHIEF_ADMIN

- DOMAIN_ADMIN

- DOMAIN_USER

- DOMAIN_SECURITY_CONTROL

---

## Backend Architecture

### Stack

- Java 17
- Spring Boot
- Spring Security with JWT and RBAC
- Spring Data JPA with Hibernate
- PostgreSQL
- Flyway
- MapStruct

---

### Modular Structure

- auth: Authentication and token management
- domain: Domain lifecycle and metadata
- membership: Memberships, roles, and permissions
- user: Domain-specific user data
- visitor: Visitor management
- appointment: Appointment and invitation handling
- access: Entry and exit tracking
- security: Remarks and conduct assessment
- payment: to be implemented in future version to support paid events
- notification: Email and SMS delivery
- Broadcast: messaging
- common: Shared utilities and base components
- audit: System-wide audit logging

Modules communicate through service interfaces, not direct repository access. Each moodle should have Controller, Service, Repository, Domain model, DTOs. 

---

### Security Model

Authentication is account-based and global.
Authorization is always evaluated within a domain context.

All protected requests require:
- Valid JWT
- Active domain identifier
- Appropriate role within that domain

---

### Domain Isolation

Every query that accesses domain data must explicitly filter by domain_id.
This prevents cross-domain data leakage and enforces tenant isolation.

---

## Access Flow

- Access Flow
- Host creates appointment
- Host declares identity means
- Payment (if paid event)
- QR + Wallet + SMS generated
- Security validates identity + access token
- Entry logged
- Exit logged or manually overridden


## Frontend Architecture

### Stack

- React with TypeScript
- Vite
- MUI or Ant Design
- TanStack Query
- Zustand
- React Hook Form with Zod

---

### UX Principles

- Domain selection after login
- Persistent domain context indicator
- Easy domain switching
- Clear role visibility
- Enterprise-grade visual consistency

---

### QR and Google Wallet Integration

Appointments append appointment_id with signature using server secret before embedding in QR codes - BASE64 (appointment_id + “.” + HMAC(signature)).
Visitors can add these QR codes to Google Wallet for easy presentation at access points.

---

## Deployment

- Single backend service
- Stateless API
- PostgreSQL database
- Horizontal scaling via containers

---
End of Architecture Document.
