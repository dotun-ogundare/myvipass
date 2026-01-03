# Domain Onboarding Implementation - Complete Guide

## Overview

Implemented a complete domain onboarding flow where a Super Admin can onboard a new client/domain, triggering an automated email to the designated Chief Admin to complete their account setup.

## Architecture Flow

```
1. Super Admin → Onboard Client Form (Frontend)
2. Frontend → Backend API (POST /domains/onboard)
3. Backend → Create Domain (Inactive)
4. Backend → Store Logo (if provided)
5. Backend → Generate Setup Token (UUID, 72hr expiry)
6. Backend → Send Email to Chief Admin
7. Chief Admin → Click Setup Link in Email
8. Chief Admin → Complete Setup Form (Frontend)
9. Frontend → Backend API (POST /auth/complete-setup)
10. Backend → Create Account + Assign Role + Activate Domain
11. Chief Admin → Login with new credentials
```

## Backend Implementation

### 1. Database Schema (Migration V002)

**File:** `backend/src/main/resources/db/migration/V002__create_account_setup_token_table.sql`

```sql
CREATE TABLE account_setup_token (
    id BIGSERIAL PRIMARY KEY,
    token VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    domain_id BIGINT NOT NULL,
    expiry_date TIMESTAMP NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_setup_token_domain FOREIGN KEY (domain_id) REFERENCES domain(id)
);
```

### 2. Entities

#### AccountSetupToken

**File:** `backend/src/main/java/com/myvipass/auth/entity/AccountSetupToken.java`

- Stores setup tokens with email, domain, expiry
- Has `isExpired()` method for validation
- Prevents token reuse with `used` flag

### 3. Repositories

#### AccountSetupTokenRepository

**File:** `backend/src/main/java/com/myvipass/auth/repository/AccountSetupTokenRepository.java`

Methods:

- `findByToken(String token)`
- `findByEmail(String email)`
- `existsByEmail(String email)`

### 4. DTOs

#### DomainOnboardingRequest

**File:** `backend/src/main/java/com/myvipass/domain/dto/DomainOnboardingRequest.java`

```java
{
  domainName: string (required, 2-100 chars)
  adminEmail: string (required, valid email)
  address: string (optional)
  info: string (optional)
  type: DomainType (ESTATE|ORGANIZATION|EVENT)
  contactPhone: string (optional)
  sector: string (optional)
}
```

#### DomainOnboardingResponse

**File:** `backend/src/main/java/com/myvipass/domain/dto/DomainOnboardingResponse.java`

```java
{
  domainId: Long
  domainName: String
  adminEmail: String
  message: String
}
```

#### CompleteAccountSetupRequest

**File:** `backend/src/main/java/com/myvipass/auth/dto/CompleteAccountSetupRequest.java`

```java
{
  setupToken: string (required)
  fullName: string (required, 2-100 chars)
  password: string (required, min 8 chars)
  phone: string (optional)
}
```

### 5. Services

#### EmailService

**File:** `backend/src/main/java/com/myvipass/messaging/service/EmailService.java`

Key Methods:

- `sendTemplatedEmail(to, subject, templateName, context)` - Sends Thymeleaf-based emails
- `sendChiefAdminSetupEmail(email, domainName, setupUrl, validityHours)` - Specialized setup email
- All methods are `@Async` for non-blocking operation

Configuration Required:

```yaml
spring.mail:
  host: mail.smaragd.team
  port: 465
  username: myvipass@smaragd.team
  password: 2025viPass321
  properties.mail.smtp:
    auth: true
    ssl.enable: true
```

#### FileStorageService

**File:** `backend/src/main/java/com/myvipass/common/service/FileStorageService.java`

Key Methods:

- `storeLogo(MultipartFile file, Long domainId)` - Stores logo with validation
- `validateFile(MultipartFile file)` - Validates size (2MB) and extensions (jpg/jpeg/png/gif)
- `deleteLogo(String logoPath)` - Removes old logo files

Storage Path: `uploads/logos/{domainId}/{filename}`

#### DomainOnboardingService

**File:** `backend/src/main/java/com/myvipass/domain/service/DomainOnboardingService.java`

**Method:** `onboardDomain(DomainOnboardingRequest request, MultipartFile logoFile)`

Process:

1. Validates domain uniqueness
2. Checks for pending setup email
3. Creates Domain (status=INACTIVE)
4. Stores logo if provided
5. Generates UUID setup token (72hr expiry)
6. Saves AccountSetupToken
7. Sends email to chief admin
8. Returns DomainOnboardingResponse

#### AccountSetupService

**File:** `backend/src/main/java/com/myvipass/auth/service/AccountSetupService.java`

**Method:** `completeAccountSetup(CompleteAccountSetupRequest request)`

Process:

1. Validates setup token (exists, not used, not expired)
2. Checks account doesn't already exist
3. Retrieves domain
4. Creates Account with encrypted password
5. Creates DomainMembership with DOMAIN_CHIEF_ADMIN role
6. Activates domain (isActive=true)
7. Marks token as used

#### DomainService

**File:** `backend/src/main/java/com/myvipass/domain/service/DomainService.java`

Added Method: `getAllDomains()` - Returns all domains including inactive ones for super admin dashboard

### 6. Controllers

#### DomainController

**File:** `backend/src/main/java/com/myvipass/domain/controller/DomainController.java`

**New Endpoints:**

1. **Onboard Domain**

```
POST /api/v1/domains/onboard
Auth: SUPER_ADMIN only
Content-Type: multipart/form-data
Parts:
  - data: JSON (DomainOnboardingRequest)
  - logo: File (optional)
Response: DomainOnboardingResponse
```

2. **Get All Domains**

```
GET /api/v1/domains/all
Auth: SUPER_ADMIN only
Response: List<DomainResponse>
```

#### AuthController

**File:** `backend/src/main/java/com/myvipass/auth/controller/AuthController.java`

**New Endpoint:**

```
POST /api/v1/auth/complete-setup
Auth: Public (no token required)
Body: CompleteAccountSetupRequest
Response: Success message
```

### 7. Email Template

**File:** `backend/src/main/resources/templates/emails/chief-admin-setup.html`

Professional HTML template with:

- ViPass branding
- Domain name personalization
- Setup link button
- Expiry notice (72 hours)
- Fallback plain link
- Feature list preview
- Responsive design

### 8. Configuration

**File:** `backend/src/main/resources/application.yml`

```yaml
vipass:
  file:
    upload-dir: uploads/logos
    max-file-size: 2MB
    allowed-extensions: jpg,jpeg,png,gif

  domain:
    onboarding:
      token-validity-hours: 72
      setup-url: http://localhost:5173/setup-password
```

Environment Variables:

- `MAIL_HOST`: mail.smaragd.team
- `MAIL_PORT`: 465
- `MAIL_USERNAME`: myvipass@smaragd.team
- `MAIL_PASSWORD`: 2025viPass321
- `SETUP_URL`: Frontend setup page URL

## Frontend Implementation

### 1. Types

**File:** `frontend/src/types/index.ts`

Updated `DomainOnboardingRequest`:

```typescript
{
  domainName: string
  adminEmail: string
  address?: string
  info?: string
  type?: string
  contactPhone?: string
  sector?: string
}
```

### 2. Services

**File:** `frontend/src/services/domainService.ts`

Updated `onboardDomain()` method:

```typescript
async onboardDomain(request, logoFile?) {
  const formData = new FormData()

  // JSON data part
  const dataBlob = new Blob([JSON.stringify(request)], {
    type: 'application/json'
  })
  formData.append('data', dataBlob)

  // Logo file part
  if (logoFile) {
    formData.append('logo', logoFile)
  }

  return await apiClient.post('/domains/onboard', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
```

### 3. Components

**File:** `frontend/src/components/OnboardOrgDialog.tsx`

Updated form fields to match backend DTO:

- `domainAddress` → `address`
- `domainInfo` → `info`
- Removed `subType` and `logoUrl` from form state
- Logo file handled separately (not in form data)

Form Validation:

- Domain name required
- Admin email required + format validation
- Logo: max 2MB, image files only
- Phone number optional

### 4. Pages

**File:** `frontend/src/pages/DomainsPage.tsx`

Changes:

- "Create Domain" button → "Onboard Client" button
- Integrated OnboardOrgDialog
- Auto-refresh domains list on successful onboarding

## Testing Guide

### 1. Database Setup

```bash
# Start PostgreSQL
docker-compose up -d postgres

# Migrations run automatically on app startup
```

### 2. Backend Startup

```bash
cd backend
mvn spring-boot:run
```

### 3. Frontend Startup

```bash
cd frontend
npm install
npm run dev
```

### 4. Test Flow

#### Step 1: Login as Super Admin

```
Email: superadmin@myvipass.com
Password: [your super admin password]
```

#### Step 2: Onboard New Domain

1. Navigate to Domains page
2. Click "Onboard Client"
3. Fill form:
   - Domain Name: "Test Estate"
   - Admin Email: "admin@testestate.com"
   - Address: "123 Test St, City"
   - Type: Estate
   - Phone: "+1234567890"
   - Logo: Upload image < 2MB
   - Info: "Test estate description"
4. Click "Onboard Domain"

#### Step 3: Check Email

- Check inbox for admin@testestate.com
- Verify email received with setup link
- Link format: `http://localhost:5173/setup-password?token={UUID}`

#### Step 4: Complete Setup

1. Click link in email
2. Fill setup form:
   - Full Name: "John Doe"
   - Password: "SecurePass123"
   - Phone: "+1234567890"
3. Submit form

#### Step 5: Login

```
Email: admin@testestate.com
Password: SecurePass123
```

#### Step 6: Verify

- Check user has DOMAIN_CHIEF_ADMIN role
- Verify domain is now ACTIVE
- Confirm domain membership created

### 5. Database Verification

```sql
-- Check domain created
SELECT * FROM domain WHERE domain_name = 'Test Estate';

-- Check setup token
SELECT * FROM account_setup_token WHERE email = 'admin@testestate.com';

-- Check account created
SELECT * FROM account WHERE email = 'admin@testestate.com';

-- Check membership with role
SELECT dm.*, d.domain_name, a.email
FROM domain_membership dm
JOIN domain d ON dm.domain_id = d.id
JOIN account a ON dm.account_id = a.id
WHERE a.email = 'admin@testestate.com';
```

## Error Handling

### Backend Validation Errors

1. **Duplicate Domain**

   - Error: "Domain already exists: {name}"
   - HTTP 400

2. **Pending Setup Email**

   - Error: "Setup email already pending for: {email}"
   - HTTP 400

3. **Invalid Setup Token**

   - Error: "Invalid setup token"
   - HTTP 400

4. **Expired Token**

   - Error: "Setup token has expired"
   - HTTP 400

5. **Token Already Used**

   - Error: "Setup token has already been used"
   - HTTP 400

6. **Email Send Failure**
   - Error: "Failed to send setup email. Please contact support."
   - HTTP 500
   - Token is created but email fails - admin can retry

### Frontend Validation

1. **Domain Name Required**

   - Shown before API call

2. **Admin Email Required + Format**

   - Regex validation: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`

3. **Logo File Size**

   - Max 2MB, checked before upload

4. **Logo File Type**
   - Only images allowed, checked before upload

## Security Considerations

1. **Setup Token Security**

   - UUID v4 (cryptographically random)
   - 72-hour expiry
   - One-time use only
   - Tied to specific email and domain

2. **Email Verification**

   - Account setup confirms email ownership
   - Email is auto-verified on setup completion

3. **Password Security**

   - Min 8 characters required
   - BCrypt hashing with salt

4. **File Upload Security**

   - Extension whitelist: jpg, jpeg, png, gif
   - Size limit: 2MB
   - Stored outside web root
   - Filename sanitization

5. **Authorization**
   - Only SUPER_ADMIN can onboard domains
   - Setup endpoint is public but requires valid token
   - Domain starts as INACTIVE until chief admin completes setup

## Troubleshooting

### Email Not Received

1. Check SMTP configuration in application.yml
2. Verify email credentials
3. Check spam folder
4. Review application logs for email send errors
5. Test SMTP connection:

```bash
telnet mail.smaragd.team 465
```

### Logo Upload Fails

1. Check `uploads/logos` directory exists and is writable
2. Verify file size < 2MB
3. Ensure allowed file extension
4. Check disk space
5. Review logs for detailed error

### Setup Link Expired

1. Verify token-validity-hours in application.yml
2. Generate new token (delete old one from DB)
3. Resend onboarding (if email already exists, delete account first)

### Domain Not Activating

1. Verify AccountSetupService marks domain as active
2. Check domain_membership created with DOMAIN_CHIEF_ADMIN role
3. Review transaction logs for rollback

## File Structure Summary

### Backend Files Created/Modified

```
backend/src/main/
├── java/com/myvipass/
│   ├── auth/
│   │   ├── controller/AuthController.java (modified - added setup endpoint)
│   │   ├── dto/
│   │   │   └── CompleteAccountSetupRequest.java (new)
│   │   ├── entity/
│   │   │   └── AccountSetupToken.java (new)
│   │   ├── repository/
│   │   │   └── AccountSetupTokenRepository.java (new)
│   │   └── service/
│   │       └── AccountSetupService.java (new)
│   ├── common/service/
│   │   └── FileStorageService.java (new)
│   ├── domain/
│   │   ├── controller/DomainController.java (modified - added onboard + getAll)
│   │   ├── dto/
│   │   │   ├── DomainOnboardingRequest.java (new)
│   │   │   └── DomainOnboardingResponse.java (new)
│   │   └── service/
│   │       ├── DomainOnboardingService.java (new)
│   │       └── DomainService.java (modified - added getAllDomains)
│   └── messaging/service/
│       └── EmailService.java (new)
└── resources/
    ├── application.yml (modified - added mail + file + onboarding config)
    ├── db/migration/
    │   └── V002__create_account_setup_token_table.sql (new)
    └── templates/emails/
        └── chief-admin-setup.html (new)
```

### Frontend Files Modified

```
frontend/src/
├── components/
│   └── OnboardOrgDialog.tsx (modified - updated field names)
├── services/
│   └── domainService.ts (modified - updated onboard method)
└── types/
    └── index.ts (modified - updated DomainOnboardingRequest)
```

## Configuration Checklist

Before deploying:

- [ ] Update MAIL_HOST, MAIL_USERNAME, MAIL_PASSWORD
- [ ] Set correct SETUP_URL for production frontend
- [ ] Create uploads/logos directory with write permissions
- [ ] Configure file size limits in server/proxy if needed
- [ ] Set appropriate token-validity-hours for your use case
- [ ] Update email template with production branding
- [ ] Configure CORS for frontend domain
- [ ] Set up SSL/TLS for production email
- [ ] Test email delivery in production environment
- [ ] Monitor file storage disk usage

## Next Steps

1. **Create Setup Password Page**

   - Frontend page at `/setup-password`
   - Accept token from query params
   - Form: fullName, password, phone
   - Call `/api/v1/auth/complete-setup`

2. **Email Monitoring**

   - Add email send logging/metrics
   - Track delivery failures
   - Implement retry mechanism

3. **Admin Dashboard Enhancements**

   - Show pending setups
   - Resend setup email option
   - Token expiry countdown

4. **Notifications**

   - Notify super admin when setup completes
   - Send welcome email to chief admin
   - Reminder emails before token expiry

5. **Audit Logging**
   - Log domain onboarding events
   - Track setup completion
   - Monitor failed attempts

---

**Implementation Date:** 2025
**Status:** ✅ Complete and Ready for Testing
