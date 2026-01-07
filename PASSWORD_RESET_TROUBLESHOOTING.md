# Password Reset Email Troubleshooting Guide

## Quick Checks

### 1. Check Backend Logs

Look for these messages when you click "Forgot Password":

```
Processing forgot password request for email: <your-email>
Password reset email sent to: <your-email>
```

Or these error messages:

```
Forgot password request for non-existent email: <your-email>
Forgot password request for locked account: <your-email>
Failed to send password reset email to: <your-email>
```

### 2. Verify Email Exists in Database

Run this SQL query:

```sql
SELECT email, is_locked FROM account WHERE email = 'your-email@example.com';
```

- If no results: The email doesn't exist in the system
- If `is_locked = true`: Account is locked, no email will be sent

### 3. Check Email Configuration

Backend configuration in `application.yml`:

```yaml
spring:
  mail:
    host: mail.smaragd.team
    port: 465
    username: myvipass@smaragd.team
    password: 2025viPass321
```

### 4. Check Token Was Created

Run this SQL query after requesting password reset:

```sql
SELECT * FROM password_reset_token
WHERE account_id = (SELECT id FROM account WHERE email = 'your-email@example.com')
ORDER BY created_at DESC
LIMIT 1;
```

If a token exists, the backend processed the request correctly.

## Common Issues

### Issue 1: Account Doesn't Exist

**Symptom**: No email received, logs show "non-existent email"  
**Solution**: Create an account first or use correct email

### Issue 2: Account is Locked

**Symptom**: No email received, logs show "locked account"  
**Solution**: Unlock the account:

```sql
UPDATE account SET is_locked = false WHERE email = 'your-email@example.com';
```

### Issue 3: Email Server Issues

**Symptom**: Error in logs about SMTP/connection failure  
**Solutions**:

- Check internet connection
- Verify email server credentials
- Check if port 465 is not blocked by firewall
- Test email server connection manually

### Issue 4: Email in Spam/Junk Folder

**Solution**: Check your spam folder for emails from myvipass@smaragd.team

### Issue 5: Async Email Not Working

**Symptom**: No errors but email never arrives  
**Solution**: Verify `@EnableAsync` is present in main application class

## Testing Email Manually

### Test 1: Check if Backend is Running

```bash
curl http://localhost:8080/api/v1/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"your-email@example.com"}'
```

Expected response:

```json
{
  "success": true,
  "message": "If an account exists with that email, you will receive password reset instructions.",
  "data": null
}
```

### Test 2: Check Database for Token

After calling the endpoint, check:

```sql
SELECT
  prt.token,
  prt.expires_at,
  prt.used,
  a.email
FROM password_reset_token prt
JOIN account a ON prt.account_id = a.id
WHERE a.email = 'your-email@example.com'
ORDER BY prt.created_at DESC
LIMIT 1;
```

### Test 3: Manual Reset URL

If token exists in database, you can manually construct the URL:

```
http://localhost:5173/reset-password?token=<token-from-database>
```

## Enable Debug Logging

Add to `application.yml`:

```yaml
logging:
  level:
    com.myvipass.auth.service.PasswordResetService: DEBUG
    com.myvipass.messaging.service.EmailService: DEBUG
    org.springframework.mail: DEBUG
```

## Quick Fix: Use Manual Token

1. Get token from database
2. Open URL: `http://localhost:5173/reset-password?token=<your-token>`
3. Set new password

## Contact Points

If none of the above works:

1. Check Spring Boot application is running
2. Check PostgreSQL database is accessible
3. Check email server (mail.smaragd.team) is accessible
4. Review full backend console logs for errors
