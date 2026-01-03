# Domain Onboarding API Reference

## Base URL

```
http://localhost:8080/api/v1
```

## Authentication

All endpoints except `/auth/complete-setup` require JWT Bearer token.

---

## Onboarding Endpoints

### 1. Onboard New Domain

**Endpoint:** `POST /domains/onboard`  
**Auth:** SUPER_ADMIN only  
**Content-Type:** `multipart/form-data`

**Request Parts:**

| Part | Type | Required | Description                             |
| ---- | ---- | -------- | --------------------------------------- |
| data | JSON | Yes      | Domain onboarding details               |
| logo | File | No       | Domain logo (max 2MB, jpg/jpeg/png/gif) |

**Data JSON Structure:**

```json
{
  "domainName": "My Organization",
  "adminEmail": "admin@organization.com",
  "address": "123 Main St, City, State",
  "info": "Brief description of the organization",
  "type": "ORGANIZATION",
  "contactPhone": "+1234567890",
  "sector": "Technology"
}
```

**Validation Rules:**

- `domainName`: Required, 2-100 characters
- `adminEmail`: Required, valid email format
- `type`: Must be one of: ESTATE, ORGANIZATION, EVENT
- All other fields optional

**Success Response (201 Created):**

```json
{
  "success": true,
  "message": "Domain onboarded successfully. Setup email sent.",
  "data": {
    "domainId": 123,
    "domainName": "My Organization",
    "adminEmail": "admin@organization.com",
    "message": "Domain onboarded successfully. Setup email sent to chief admin."
  }
}
```

**Error Responses:**

| Status | Error                       | Description                   |
| ------ | --------------------------- | ----------------------------- |
| 400    | Domain already exists       | Domain name already in use    |
| 400    | Setup email already pending | Admin email has pending setup |
| 400    | Validation error            | Invalid input data            |
| 401    | Unauthorized                | Missing or invalid token      |
| 403    | Forbidden                   | Not SUPER_ADMIN role          |
| 500    | Failed to send setup email  | Email service error           |

**cURL Example:**

```bash
curl -X POST http://localhost:8080/api/v1/domains/onboard \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F 'data={"domainName":"Test Estate","adminEmail":"admin@test.com","type":"ESTATE","address":"123 Test St","contactPhone":"+1234567890","info":"Test estate"};type=application/json' \
  -F 'logo=@/path/to/logo.png'
```

**JavaScript/TypeScript Example:**

```typescript
const formData = new FormData()

const request = {
  domainName: 'Test Estate',
  adminEmail: 'admin@test.com',
  type: 'ESTATE',
  address: '123 Test St',
  contactPhone: '+1234567890',
  info: 'Test estate description',
}

formData.append(
  'data',
  new Blob([JSON.stringify(request)], {
    type: 'application/json',
  })
)

if (logoFile) {
  formData.append('logo', logoFile)
}

const response = await fetch('http://localhost:8080/api/v1/domains/onboard', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
  },
  body: formData,
})
```

---

### 2. Complete Account Setup

**Endpoint:** `POST /auth/complete-setup`  
**Auth:** Public (no token required)  
**Content-Type:** `application/json`

**Request Body:**

```json
{
  "setupToken": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "fullName": "John Doe",
  "password": "SecurePassword123",
  "phone": "+1234567890"
}
```

**Validation Rules:**

- `setupToken`: Required
- `fullName`: Required, 2-100 characters
- `password`: Required, minimum 8 characters
- `phone`: Optional

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Account setup completed successfully. You can now login.",
  "data": null
}
```

**Error Responses:**

| Status | Error                             | Description               |
| ------ | --------------------------------- | ------------------------- |
| 400    | Invalid setup token               | Token not found           |
| 400    | Setup token has expired           | Token past 72-hour expiry |
| 400    | Setup token has already been used | Token already consumed    |
| 400    | Account already exists            | Email already registered  |
| 400    | Validation error                  | Invalid input data        |
| 500    | Domain not found                  | Associated domain missing |

**cURL Example:**

```bash
curl -X POST http://localhost:8080/api/v1/auth/complete-setup \
  -H "Content-Type: application/json" \
  -d '{
    "setupToken": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "fullName": "John Doe",
    "password": "SecurePassword123",
    "phone": "+1234567890"
  }'
```

**JavaScript/TypeScript Example:**

```typescript
const response = await fetch(
  'http://localhost:8080/api/v1/auth/complete-setup',
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      setupToken: tokenFromUrl,
      fullName: 'John Doe',
      password: 'SecurePassword123',
      phone: '+1234567890',
    }),
  }
)
```

---

### 3. Get All Domains

**Endpoint:** `GET /domains/all`  
**Auth:** SUPER_ADMIN only

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": null,
  "data": [
    {
      "id": 1,
      "domainName": "Estate One",
      "type": "ESTATE",
      "status": "ACTIVE",
      "address": "123 Main St",
      "info": "Residential estate",
      "contactPhone": "+1234567890",
      "sector": "Real Estate",
      "logoUrl": "uploads/logos/1/logo.png",
      "isActive": true,
      "activeMemberCount": 5,
      "createdAt": "2025-01-15T10:30:00",
      "updatedAt": "2025-01-15T10:30:00"
    },
    {
      "id": 2,
      "domainName": "Tech Corp",
      "type": "ORGANIZATION",
      "status": "INACTIVE",
      "address": "456 Tech Blvd",
      "info": "Technology company",
      "contactPhone": "+0987654321",
      "sector": "Technology",
      "logoUrl": null,
      "isActive": false,
      "activeMemberCount": 0,
      "createdAt": "2025-01-16T14:20:00",
      "updatedAt": "2025-01-16T14:20:00"
    }
  ]
}
```

**cURL Example:**

```bash
curl -X GET http://localhost:8080/api/v1/domains/all \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Setup Email Details

### Email Sent To

Chief admin email specified in onboarding request

### Email Subject

"Complete Your Account Setup - ViPass"

### Email Content

- Personalized greeting with domain name
- Setup link with embedded token
- 72-hour expiry notice
- Feature preview
- Professional HTML template

### Setup Link Format

```
{SETUP_URL}?token={UUID}
```

Example:

```
http://localhost:5173/setup-password?token=a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

---

## Domain Types

| Value        | Description                            |
| ------------ | -------------------------------------- |
| ESTATE       | Residential estates, gated communities |
| ORGANIZATION | Companies, institutions, organizations |
| EVENT        | Events, conferences, temporary venues  |

---

## File Upload Constraints

| Property           | Value                     |
| ------------------ | ------------------------- |
| Max File Size      | 2 MB                      |
| Allowed Extensions | jpg, jpeg, png, gif       |
| Storage Path       | uploads/logos/{domainId}/ |

---

## Token Lifecycle

1. **Generation**

   - UUID v4 format
   - Created during domain onboarding
   - Linked to admin email and domain

2. **Validity**

   - 72 hours from creation (configurable)
   - One-time use only
   - Verified on setup completion

3. **Expiry Checks**

   - `expiryDate` compared to current time
   - Expired tokens cannot be used

4. **Post-Use**
   - Marked as `used = true`
   - Cannot be reused
   - Remains in database for audit

---

## Error Response Format

All errors follow this structure:

```json
{
  "success": false,
  "message": "Error message description",
  "data": null,
  "timestamp": "2025-01-15T10:30:00",
  "errors": [
    {
      "field": "domainName",
      "message": "Domain name is required"
    }
  ]
}
```

---

## Rate Limiting

Not currently implemented. Recommended limits:

| Endpoint                  | Limit                |
| ------------------------- | -------------------- |
| POST /domains/onboard     | 10 per hour per user |
| POST /auth/complete-setup | 5 per hour per IP    |

---

## Monitoring & Logging

### Key Events Logged

1. Domain onboarding initiated
2. Setup token generated
3. Email sent successfully/failed
4. Account setup completed
5. Domain activated
6. Token validation failures

### Log Levels

- INFO: Successful operations
- WARN: Validation failures, expired tokens
- ERROR: Email send failures, system errors

### Sample Log Output

```
2025-01-15 10:30:00 - Starting onboarding for domain: Test Estate
2025-01-15 10:30:01 - Domain created with ID: 123
2025-01-15 10:30:02 - Logo stored for domain: 123
2025-01-15 10:30:03 - Setup token created for email: admin@test.com
2025-01-15 10:30:05 - Setup email sent to: admin@test.com
```

---

## Testing Tips

### Test Onboarding Flow

1. Use tools like Postman or curl
2. Include valid JWT token for SUPER_ADMIN
3. Prepare test logo file < 2MB
4. Check email inbox (or use mail catcher for dev)
5. Extract token from email link
6. Test setup completion with token

### Test Email Locally

Use MailHog or similar SMTP server:

```bash
docker run -d -p 1025:1025 -p 8025:8025 mailhog/mailhog
```

Update application.yml:

```yaml
spring.mail:
  host: localhost
  port: 1025
```

View emails at http://localhost:8025

### Test File Upload

```bash
# Create test image
convert -size 100x100 xc:blue test-logo.png

# Upload with curl
curl -X POST http://localhost:8080/api/v1/domains/onboard \
  -H "Authorization: Bearer $TOKEN" \
  -F 'data=...' \
  -F 'logo=@test-logo.png'
```

---

## Production Deployment Checklist

- [ ] Update email credentials (MAIL_HOST, MAIL_USERNAME, MAIL_PASSWORD)
- [ ] Set production SETUP_URL
- [ ] Configure file storage path with proper permissions
- [ ] Enable HTTPS for email links
- [ ] Set up email delivery monitoring
- [ ] Configure rate limiting
- [ ] Add request logging
- [ ] Test email delivery in production
- [ ] Set up backup email service
- [ ] Configure file storage backup
- [ ] Document token cleanup strategy
- [ ] Set up monitoring alerts

---

## Support & Troubleshooting

### Common Issues

**1. Email not received**

- Check spam folder
- Verify SMTP configuration
- Check application logs
- Test SMTP connection

**2. "Invalid setup token"**

- Verify token from email URL
- Check token not expired
- Ensure token not already used
- Confirm email matches token

**3. "Domain already exists"**

- Check for duplicate domain names
- Verify case sensitivity
- Review existing domains

**4. File upload fails**

- Verify file size < 2MB
- Check file extension allowed
- Ensure storage directory writable
- Check disk space

---

**Last Updated:** January 2025  
**API Version:** v1  
**Status:** Production Ready
