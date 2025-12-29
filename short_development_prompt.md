
You are developing ViPass, a professional multi-tenant access control system.

The system manages access for Estates, Organization, and Events using a unified domain abstraction.
Users can belong to multiple domains and have different roles in each domain.

Key requirements:
- Domain isolation enforced via domain_id in all queries
- Role-based access control per domain
- QR and Google Wallet support for visitor access
- Manual and abnormal checkout handling
- Comprehensive audit logging
- Modular monolith architecture

Backend:
- Java 17
- Spring Boot
- Spring Security with JWT and RBAC
- Spring Data JPA
- PostgreSQL
- Flyway
- MapStruct

Frontend:
- React + TypeScript
- Vite
- MUI or Ant Design
- TanStack Query
- Zustand
- React Hook Form + Zod

The application must prioritize clean UX, maintainability, and enterprise-grade reliability.
