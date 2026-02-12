# ViPass – Database Schema (Full and Detailed)

This document defines the complete database schema for ViPass, a multi-tenant, multi-domain access control system.
The schema is designed to support Estates, Organizations, and Events under a unified abstraction called a Domain.

The design strictly enforces domain isolation. Every operation in the system is executed in the context of a specific domain,
and all data access must be constrained by domain_id.

---

## Core Design Principles

1. A single human being is represented by one global account.
2. A domain represents a tenant (Estate, Organization, or Event).
3. Accounts can belong to multiple domains.
4. Roles, permissions, and status are always domain-specific.
5. Accountability is mandatory; all memberships record who added whom.
6. The system supports QR-based access, including Google Wallet passes.

---

## account

Represents a real human user who can authenticate into the system.

Columns:

- id: Primary key.
- email: Globally unique email address used for authentication.
- password_hash: Secure hash of the user’s password.
- full_name: Full legal or preferred name of the user.
- phone: Contact phone number.
- is_locked: Indicates whether the account is globally disabled.
- last_login: Timestamp of the most recent successful login.
- created_at: Timestamp when the account was created.
- updated_at: Timestamp when the account was last modified.

---

## domain

Represents a tenant in the system. A domain may be an Estate, an Organization, or an Event.

Columns:

- id: Primary key.
- name: Official name of the domain.
- type: Category of the domain (ESTATE, ORGANIZATION, EVENT).
- address: Physical address associated with the domain.
- phone: Contact phone number for the domain.
- info: Descriptive information about the domain.
- logo_url: URL pointing to the domain’s logo.
- domain_status: Operational status of the domain (ACTIVE, SUSPENDED, ARCHIVED).
- start_date: Start date of the domain lifecycle (used mainly for events).
- end_date: End date of the domain lifecycle (used mainly for events).
- created_at: Timestamp of creation.
- updated_at: Timestamp of last update.

---

## domain_membership

Defines the relationship between an account and a domain.

Columns:

- id: Primary key.
- account_id: Reference to the account that belongs to the domain.
- domain_id: Reference to the domain.
- membership_status: Status of the account within this domain (ACTIVE or SUSPENDED).
- added_by: Reference to the account that granted this membership.
- created_at: Timestamp when the membership was created.
- updated_at: Timestamp of last update.

Constraints:

- Unique combination of account_id and domain_id.

---

## domain_role

Assigns a role to a domain membership.

Columns:

- id: Primary key.
- membership_id: Reference to domain_membership.
- role: Role within the domain (DOMAIN_CHIEF_ADMIN, DOMAIN_ADMIN, DOMAIN_USER, DOMAIN_SECURITY_CONTROL).

---

## domain_user_profile

Stores domain-specific professional or contextual information.

Columns:

- id: Primary key.
- membership_id: Reference to domain_membership.
- division: Division within the domain.
- location: Physical location.
- premises_number: Office or room number.
- position: designation within the domain.

---

## visitor

Represents a visitor invited into a domain.

Columns:

- id: Primary key.
- domain_id: Domain the visitor belongs to.
- full_name: Visitor’s full name.
- email: Visitor’s email address.
- phone: Visitor’s phone number.
- gender: Gender information if provided.
- is_blacklisted: Indicates whether the visitor is blocked in this domain.
- created_at: Timestamp of creation.
- updated_at: Timestamp of last update.

---

## appointment

Represents a scheduled visit.

Columns:

- id: Primary key.
- domain_id: Domain under which the appointment exists.
- host_membership_id: Domain membership of the host.
- visitor_id: Visitor being invited.
- appointment_start: Scheduled start time.
- appointment_end: Scheduled end time.
- purpose: Purpose of the visit.
- security_note: Notes visible to security personnel.
- visitor_note: Notes intended for the visitor.
- identity_means: Expected means of identification.
- permitted_companion_count: default is zero
- permit_vehicle: Boolean default is yes
- expected_vehicle_count: count of cars
- vehicle_description: description of the car
- is_paid_event: for event that requires payment
- payment_reference: ref is nullable
- use_sms_code: Indicates whether SMS code authentication is used.
- sms_code: Plain text code for SMS-based authentication.
- qr_uuid_encrypted: Encrypted identifier used for QR and Google Wallet.
- status: Appointment status (ACTIVE, CANCELLED, EXPIRED, CURRENT, USED).
- created_at: Timestamp of creation.
- updated_at: Timestamp of last update.

---

## access_session

Tracks access events for appointments.

Columns:

- id: Primary key.
- appointment_id: Appointment being accessed.
- check_in_time: Timestamp when visitor entered.
- check_out_time: Timestamp when visitor exited.
- check_in_by: Domain security member that grants access.
- check_out_by: Domain security member that grants exit.
- checkout_mode: Indicates NORMAL or MANUAL checkout.
- created_at: Timestamp of record creation.

---

## security_remark

Records security observations and conduct assessments.

Columns:

- id: Primary key.
- appointment_id: Related appointment.
- conduct: Behavior assessment (NORMAL or BAD or ALARM).
- remark: Detailed explanation by security personnel is mandatory if ALARM.
- share_with_host: Indicates whether the remark is shared with the host.
- created_by: Domain membership of the security officer.
- created_at: Timestamp of creation.

---

## domain_broadcast_message

Chief admin announcements

id: primary key.
domain_id: domain context as foreign key
sender_membership_id: sender
target_audience: SECURITY_ONLY or ADMIN_ONLY or USERS_ONLY or ALL
subject: message subject
message_body: content
created_at:

---

## audit_log

Provides a complete audit trail of sensitive operations.

Columns:

- id: Primary key.
- domain_id: Domain context of the action.
- actor_membership_id: Domain membership performing the action.
- action: Description of the action.
- entity_type: Type of entity affected.
- entity_id: Identifier of the affected entity.
- metadata: Additional structured contextual data.
- created_at: Timestamp of action.

---

## appointment_event

Tracks all key events in lifecycle of an appointment

Columns:

- id: Primary key.
- domain_id: Domain where the appointment exist
- appointment_id: references the appointment
- event_type: CREATED, UPDATED, CHECKEDIN, CHECKEDOUT, CANCELED, EXPIRED
- performed_by: domain membership that triggered event (nullable for system events)
- created_at: time event occurred
- event_note: optional human-readable context

---

## contact

Represents cross-domain contacts owned by accounts. Unlike most entities in this system,
contacts are NOT domain-scoped. They belong to accounts (users) and follow them across
all domains they participate in.

Columns:

- id: Primary key.
- contact_name: Contact's full name (from visitor name in appointment).
- email: Contact's email address (optional).
- gender: Gender information if provided.
- phone: Contact's phone number (optional).
- created_at: Timestamp of creation.
- updated_at: Timestamp of last update.

Uniqueness Rules:

- Email + Phone pair: When both exist, the combination must be unique.
- Email only: When phone is NULL, email must be unique among contacts without phone.
- Phone only: When email is NULL, phone must be unique among contacts without email.

---

## account_contact

Join table establishing many-to-many relationship between accounts and contacts.
Multiple accounts can share the same contact, and an account can have multiple contacts.
Nicknames are relationship-specific - different accounts can have different nicknames
for the same contact.

Columns:

- id: Primary key.
- account_id: Reference to the account owning the contact relationship.
- contact_id: Reference to the contact.
- nickname: User-defined nickname for this contact (optional, relationship-specific).
- created_at: Timestamp when the relationship was created.

Constraints:

- Unique combination of account_id and contact_id.

---

End of Database Schema Document.
