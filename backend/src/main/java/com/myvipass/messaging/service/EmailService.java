package com.myvipass.messaging.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

/**
 * Email service for sending notifications.
 */
@Slf4j
@Service
public class EmailService {

    private final JavaMailSender mailSender;
    private final String fromEmail;

    public EmailService(JavaMailSender mailSender, @Value("${spring.mail.from}") String fromEmail) {
        this.mailSender = mailSender;
        this.fromEmail = fromEmail;
    }

    /**
     * Formats the identity means message for email notifications.
     * 
     * <p>Handles different identity means formats:</p>
     * <ul>
     *   <li>"National Identity Card" → "Please bring your National Identity Card for identification"</li>
     *   <li>"International Passport" → "Please bring your International Passport for identification"</li>
     *   <li>"ID from other Organization: XYZ Corp" → "Please bring your ID from XYZ Corp for identification"</li>
     *   <li>"Other: Driver's License" → "Please bring Driver's License for identification"</li>
     * </ul>
     * 
     * @param identityMeans The raw identity means string from the appointment
     * @return Formatted HTML list item for the email, or empty string if null
     */
    private String formatIdentityMeansMessage(String identityMeans) {
        if (identityMeans == null || identityMeans.isBlank()) {
            return "";
        }
        
        String message;
        
        if (identityMeans.startsWith("ID from other Organization:")) {
            // Extract the organization name after the prefix
            String orgName = identityMeans.substring("ID from other Organization:".length()).trim();
            if (orgName.isEmpty()) {
                message = "Please bring your ID from another organization for identification";
            } else {
                message = String.format("Please bring your ID from %s for identification", orgName);
            }
        } else if (identityMeans.startsWith("Other:")) {
            // Extract the custom means after the prefix
            String customMeans = identityMeans.substring("Other:".length()).trim();
            if (customMeans.isEmpty()) {
                message = "Please bring your identification document";
            } else {
                message = String.format("Please bring %s for identification", customMeans);
            }
        } else {
            // Standard identity means (National Identity Card, International Passport, etc.)
            message = String.format("Please bring your %s for identification", identityMeans);
        }
        
        return String.format("<li>%s</li>", message);
    }

    /**
     * Formats the purpose of visit for display in emails.
     * 
     * <p>Strips the "Other:" prefix when present to show only the custom purpose text.</p>
     * 
     * @param purpose The raw purpose string from the appointment
     * @return Cleaned purpose string without "Other:" prefix, or original if not applicable
     */
    private String formatPurpose(String purpose) {
        if (purpose == null || purpose.isBlank()) {
            return null;
        }
        
        if (purpose.startsWith("Other:")) {
            String customPurpose = purpose.substring("Other:".length()).trim();
            return customPurpose.isEmpty() ? null : customPurpose;
        }
        
        return purpose;
    }

    /**
     * Send HTML email.
     */
    @Async
    public void sendHtmlEmail(String to, String subject, String htmlContent) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(to);
            helper.setSubject(subject);
            helper.setFrom(fromEmail);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("Email sent successfully to: {}", to);
        } catch (MessagingException e) {
            log.error("Failed to send email to: {}", to, e);
            throw new RuntimeException("Failed to send email", e);
        }
    }

    /**
     * Send account setup notification to chief admin.
     */
    @Async
    public void sendChiefAdminSetupEmail(String email, String domainName, String domainType, String setupUrl, String validityHours) {
        log.info("Sending chief admin setup email to: {} for domain: {}", email, domainName);

        // Convert domain type to customer-facing term
        String domainTypeName = getDomainTypeName(domainType);
        
        String htmlContent = String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Complete Your Account Setup - ViPass</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); padding: 40px 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">ViPass Access Control</h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">Welcome to ViPass!</h2>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            Your %s <strong style="color: #667eea;">%s</strong> has been successfully onboarded to ViPass. 
                                            You've been designated as the Chief Administrator.
                                        </p>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 30px 0; font-size: 16px;">
                                            To complete your account setup and gain access to your %s, please click the button below:
                                        </p>
                                        
                                        <table width="100%%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td align="center" style="padding: 20px 0;">
                                                    <a href="%s" style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); color: #ffffff; padding: 14px 40px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(102, 126, 234, 0.4);">Complete Account Setup</a>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <p style="color: #999999; line-height: 1.6; margin: 20px 0 0 0; font-size: 14px;">
                                            Or copy and paste this link into your browser:<br>
                                            <a href="%s" style="color: #667eea; word-break: break-all;">%s</a>
                                        </p>
                                        
                                        <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 30px 0; border-radius: 4px;">
                                            <p style="color: #856404; margin: 0; font-size: 14px;">
                                                <strong>⚠️ Important:</strong> This link will expire in <strong>%s hours</strong>. 
                                                Please complete your setup as soon as possible.
                                            </p>
                                        </div>
                                        
                                        <div style="border-top: 2px solid #f0f0f0; margin: 30px 0; padding-top: 30px;">
                                            <h3 style="color: #333333; margin: 0 0 15px 0; font-size: 18px;">What's Next?</h3>
                                            <ul style="color: #666666; line-height: 1.8; margin: 0; padding-left: 20px;">
                                                <li>Complete your account setup with a secure password</li>
                                                <li>Access your %s dashboard</li>
                                                <li>Invite team members and assign roles</li>
                                                <li>Configure security settings and access rules</li>
                                                <li>Start managing visitor appointments</li>
                                            </ul>
                                        </div>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
                                        <p style="color: #999999; margin: 0 0 10px 0; font-size: 14px;">
                                            Questions? Contact us at <a href="mailto:support@myvipass.com" style="color: #667eea; text-decoration: none;">support@myvipass.com</a>
                                        </p>
                                        <p style="color: #999999; margin: 0; font-size: 12px;">
                                            © 2026 ViPass Access Control. All rights reserved.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """, domainTypeName, domainName, domainTypeName, setupUrl, setupUrl, setupUrl, validityHours, domainTypeName);

        sendHtmlEmail(
            email,
            "Complete Your Account Setup - ViPass",
            htmlContent
        );
    }
    
    /**
     * Convert domain type enum to customer-facing term.
     */
    private String getDomainTypeName(String domainType) {
        if (domainType == null) {
            return "organization";
        }
        return switch (domainType.toUpperCase()) {
            case "ORGANIZATION" -> "organization";
            case "ESTATE" -> "estate";
            case "EVENT" -> "event";
            default -> "organization";
        };
    }

    /**
     * Send notification to existing admin about new domain assignment.
     */
    @Async
    public void sendExistingAdminDomainNotification(String email, String fullName, String domainName, String domainType) {
        log.info("Sending domain assignment notification to existing admin: {} for domain: {}", email, domainName);

        // Convert domain type to customer-facing term
        String domainTypeName = getDomainTypeName(domainType);

        String htmlContent = String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>New Domain Access - ViPass</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); padding: 40px 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">ViPass Access Control</h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">You have been added to a new Domain</h2>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            Hello <strong>%s</strong>,
                                        </p>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            You have been added as the <strong style="color: #667eea;">Chief Administrator</strong> for the %s:
                                        </p>
                                        
                                        <div style="background: linear-gradient(135deg, #f5f7fa 0%%, #c3cfe2 100%%); border-left: 4px solid #667eea; padding: 20px; margin: 25px 0; border-radius: 4px;">
                                            <p style="color: #333333; margin: 0; font-size: 18px; font-weight: 600;">%s</p>
                                        </div>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            <strong>You can access this new domain using your existing credentials.</strong> Simply log in to your ViPass account, and the new domain will appear in your domain selection list.
                                        </p>
                                        
                                        <div style="background-color: #e8f5e9; border-left: 4px solid #4caf50; padding: 15px; margin: 30px 0; border-radius: 4px;">
                                            <p style="color: #2e7d32; margin: 0 0 10px 0; font-size: 14px; font-weight: 600;">
                                                ✓ No password reset needed
                                            </p>
                                            <p style="color: #2e7d32; margin: 0 0 10px 0; font-size: 14px; font-weight: 600;">
                                                ✓ Use your current login credentials
                                            </p>
                                            <p style="color: #2e7d32; margin: 0; font-size: 14px; font-weight: 600;">
                                                ✓ Select the new domain after login
                                            </p>
                                        </div>
                                        
                                        <h3 style="color: #333333; margin: 30px 0 15px 0; font-size: 18px;">Your Administrative Privileges</h3>
                                        <ul style="color: #666666; line-height: 1.8; margin: 0 0 20px 0; font-size: 15px; padding-left: 20px;">
                                            <li>Manage organization members and their roles</li>
                                            <li>Configure access control settings</li>
                                            <li>Generate and manage QR codes</li>
                                            <li>View access logs and analytics</li>
                                            <li>Full administrative control over the domain</li>
                                        </ul>
                                        
                                        <table width="100%%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td align="center" style="padding: 20px 0;">
                                                    <a href="http://localhost:5173/login" style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); color: #ffffff; padding: 14px 40px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(102, 126, 234, 0.4);">Log In to ViPass</a>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e0e0e0;">
                                        <p style="color: #999999; margin: 0 0 10px 0; font-size: 12px;">
                                            If you have any questions or did not expect this notification, please contact your system administrator.
                                        </p>
                                        <p style="color: #999999; margin: 0; font-size: 12px;">
                                            This is an automated message from ViPass Access Control System.
                                        </p>
                                        <p style="color: #999999; margin: 10px 0 0 0; font-size: 12px;">
                                            © 2026 ViPass. All rights reserved.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """,
            fullName,
            domainTypeName,
            domainName
        );

        sendHtmlEmail(
            email,
            "You have been added to a new Domain - ViPass",
            htmlContent
        );
    }

    /**
     * Send member added notification email.
     * 
     * @param email recipient email
     * @param firstName recipient first name
     * @param domainName domain name
     * @param role assigned role
     * @param setupUrl setup URL
     * @param validityHours token validity in hours
     */
    @Async
    public void sendMemberAddedEmail(String email, String firstName, String domainName, 
                                     String domainType, String role, String setupUrl, int validityHours) {
        log.info("Sending member added email to: {} for domain: {} with role: {}", email, domainName, role);

        // Convert domain type to customer-facing term
        String domainTypeName = getDomainTypeName(domainType);
        String domainTypeNameCapitalized = Character.toUpperCase(domainTypeName.charAt(0)) + domainTypeName.substring(1);
        
        String htmlContent = String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Welcome to %s - ViPass</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); padding: 40px 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">ViPass Access Control</h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">Welcome, %s!</h2>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            You have been added to a new %s on ViPass: <strong style="color: #667eea;">%s</strong>.
                                        </p>
                                        
                                        <div style="background-color: #e8eaf6; padding: 20px; border-radius: 6px; margin: 20px 0;">
                                            <table width="100%%" cellpadding="0" cellspacing="0">
                                                <tr>
                                                    <td style="color: #666666; font-size: 14px; padding: 5px 0;">
                                                        <strong>%s:</strong>
                                                    </td>
                                                    <td style="color: #333333; font-size: 14px; padding: 5px 0; text-align: right;">
                                                        %s
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style="color: #666666; font-size: 14px; padding: 5px 0;">
                                                        <strong>Your Role:</strong>
                                                    </td>
                                                    <td style="color: #667eea; font-size: 14px; padding: 5px 0; text-align: right; font-weight: 600;">
                                                        %s
                                                    </td>
                                                </tr>
                                            </table>
                                        </div>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 30px 0; font-size: 16px;">
                                            To complete your account setup and gain access, please click the button below:
                                        </p>
                                        
                                        <table width="100%%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td align="center" style="padding: 20px 0;">
                                                    <a href="%s" style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); color: #ffffff; padding: 14px 40px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(102, 126, 234, 0.4);">Complete Account Setup</a>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <p style="color: #999999; line-height: 1.6; margin: 20px 0 0 0; font-size: 14px;">
                                            Or copy and paste this link into your browser:<br>
                                            <a href="%s" style="color: #667eea; word-break: break-all;">%s</a>
                                        </p>
                                        
                                        <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 30px 0; border-radius: 4px;">
                                            <p style="color: #856404; margin: 0; font-size: 14px;">
                                                <strong>⚠️ Important:</strong> This link will expire in <strong>%d hours</strong>. 
                                                Please complete your setup as soon as possible.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
                                        <p style="color: #999999; margin: 0 0 10px 0; font-size: 14px;">
                                            Questions? Contact us at <a href="mailto:support@myvipass.com" style="color: #667eea; text-decoration: none;">support@myvipass.com</a>
                                        </p>
                                        <p style="color: #999999; margin: 0; font-size: 12px;">
                                            © 2026 ViPass Access Control. All rights reserved.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """, domainName, firstName, domainTypeName, domainName, domainTypeNameCapitalized, domainName, role, setupUrl, setupUrl, setupUrl, validityHours);

        sendHtmlEmail(
            email,
            String.format("Welcome to %s - ViPass", domainName),
            htmlContent
        );
    }

    /**
     * Send notification to existing user being added to a new domain.
     * 
     * @param email recipient email
     * @param fullName recipient full name
     * @param domainName domain name
     * @param role assigned role
     */
    @Async
    public void sendExistingMemberDomainNotification(String email, String fullName, String domainName, String domainType, String role) {
        log.info("Sending domain assignment notification to existing member: {} for domain: {} with role: {}", email, domainName, role);

        // Convert domain type to customer-facing term
        String domainTypeName = getDomainTypeName(domainType);
        String domainTypeNameCapitalized = Character.toUpperCase(domainTypeName.charAt(0)) + domainTypeName.substring(1);
        
        String htmlContent = String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>New %s Access - ViPass</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); padding: 40px 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">ViPass Access Control</h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">You have been added to a new %s</h2>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            Hello <strong>%s</strong>,
                                        </p>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            You have been added to a new %s on ViPass: <strong style="color: #667eea;">%s</strong>.
                                        </p>
                                        
                                        <div style="background-color: #e8eaf6; padding: 20px; border-radius: 6px; margin: 20px 0;">
                                            <table width="100%%" cellpadding="0" cellspacing="0">
                                                <tr>
                                                    <td style="color: #666666; font-size: 14px; padding: 5px 0;">
                                                        <strong>Domain:</strong>
                                                    </td>
                                                    <td style="color: #333333; font-size: 14px; padding: 5px 0; text-align: right;">
                                                        %s
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style="color: #666666; font-size: 14px; padding: 5px 0;">
                                                        <strong>Your Role:</strong>
                                                    </td>
                                                    <td style="color: #667eea; font-size: 14px; padding: 5px 0; text-align: right; font-weight: 600;">
                                                        %s
                                                    </td>
                                                </tr>
                                            </table>
                                        </div>
                                        
                                        <div style="background-color: #e8f5e9; border-left: 4px solid #4caf50; padding: 15px; margin: 30px 0; border-radius: 4px;">
                                            <p style="color: #2e7d32; margin: 0 0 10px 0; font-size: 14px; font-weight: 600;">
                                                ✓ No password reset needed
                                            </p>
                                            <p style="color: #2e7d32; margin: 0 0 10px 0; font-size: 14px; font-weight: 600;">
                                                ✓ Use your existing login credentials
                                            </p>
                                            <p style="color: #2e7d32; margin: 0; font-size: 14px; font-weight: 600;">
                                                ✓ Select the new domain after login
                                            </p>
                                        </div>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            <strong>You can access this new domain using your existing credentials.</strong> Simply log in to your ViPass account, and the new domain will appear in your domain selection list.
                                        </p>
                                        
                                        <table width="100%%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td align="center" style="padding: 20px 0;">
                                                    <a href="http://localhost:5173/login" style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); color: #ffffff; padding: 14px 40px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(102, 126, 234, 0.4);">Log In to ViPass</a>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e0e0e0;">
                                        <p style="color: #999999; margin: 0 0 10px 0; font-size: 12px;">
                                            If you have any questions or did not expect this notification, please contact your organization administrator.
                                        </p>
                                        <p style="color: #999999; margin: 0; font-size: 12px;">
                                            This is an automated message from ViPass Access Control System.
                                        </p>
                                        <p style="color: #999999; margin: 10px 0 0 0; font-size: 12px;">
                                            © 2026 ViPass. All rights reserved.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """,
            domainTypeNameCapitalized,
            domainTypeNameCapitalized,
            fullName,
            domainTypeName,
            domainName,
            domainName,
            role
        );

        sendHtmlEmail(
            email,
            "You've Been Added to " + domainName + " - ViPass",
            htmlContent
        );
    }

    /**
     * Send role change notification email.
     */
    @Async
    public void sendRoleChangeNotification(String email, String fullName, String domainName, String domainType, String newRole) {
        log.info("Sending role change notification to: {} for domain: {} with new role: {}", email, domainName, newRole);

        // Convert domain type to customer-facing term
        String domainTypeName = getDomainTypeName(domainType);
        String domainTypeNameCapitalized = Character.toUpperCase(domainTypeName.charAt(0)) + domainTypeName.substring(1);

        String htmlContent = String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Role Updated - ViPass</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); padding: 40px 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">ViPass Access Control</h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">Your Role Has Been Updated</h2>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            Hello <strong>%s</strong>,
                                        </p>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            Your role in the %s <strong style="color: #667eea;">%s</strong> has been updated.
                                        </p>
                                        
                                        <div style="background-color: #e8eaf6; padding: 20px; border-radius: 6px; margin: 20px 0;">
                                            <table width="100%%" cellpadding="0" cellspacing="0">
                                                <tr>
                                                    <td style="color: #666666; font-size: 14px; padding: 5px 0;">
                                                        <strong>%s:</strong>
                                                    </td>
                                                    <td style="color: #333333; font-size: 14px; padding: 5px 0; text-align: right;">
                                                        %s
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style="color: #666666; font-size: 14px; padding: 5px 0;">
                                                        <strong>New Role:</strong>
                                                    </td>
                                                    <td style="color: #667eea; font-size: 14px; padding: 5px 0; text-align: right; font-weight: 600;">
                                                        %s
                                                    </td>
                                                </tr>
                                            </table>
                                        </div>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            This change was made by your administrator. Your new role may grant you additional permissions or modify your current access level.
                                        </p>
                                        
                                        <table width="100%%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td align="center" style="padding: 20px 0;">
                                                    <a href="http://localhost:5173/login" style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); color: #ffffff; padding: 14px 40px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(102, 126, 234, 0.4);">Log In to ViPass</a>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e0e0e0;">
                                        <p style="color: #999999; margin: 0 0 10px 0; font-size: 12px;">
                                            If you have any questions about this change, please contact your %s administrator.
                                        </p>
                                        <p style="color: #999999; margin: 0; font-size: 12px;">
                                            This is an automated message from ViPass Access Control System.
                                        </p>
                                        <p style="color: #999999; margin: 10px 0 0 0; font-size: 12px;">
                                            © 2026 ViPass. All rights reserved.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """,
            fullName,
            domainTypeName,
            domainName,
            domainTypeNameCapitalized,
            domainName,
            newRole,
            domainTypeName
        );

        sendHtmlEmail(
            email,
            String.format("Role Updated in %s - ViPass", domainName),
            htmlContent
        );
    }

    /**
     * Send member removed notification email.
     * 
     * @param email recipient email
     * @param fullName recipient full name
     * @param domainName domain name
     * @param domainType domain type
     */
    @Async
    public void sendMemberRemovedNotification(String email, String fullName, String domainName, String domainType) {
        log.info("Sending member removed notification to: {} for domain: {}", email, domainName);

        // Convert domain type to customer-facing term
        String domainTypeName = getDomainTypeName(domainType);
        String domainTypeNameCapitalized = Character.toUpperCase(domainTypeName.charAt(0)) + domainTypeName.substring(1);
        
        String htmlContent = String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Membership Removed - ViPass</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); padding: 40px 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">ViPass Access Control</h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">Membership Removed</h2>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            Hello <strong>%s</strong>,
                                        </p>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            We are writing to inform you that your membership to the following %s has been removed:
                                        </p>
                                        
                                        <div style="background: linear-gradient(135deg, #ffe8e8 0%%, #ffcccc 100%%); border-left: 4px solid #d32f2f; padding: 20px; margin: 25px 0; border-radius: 4px;">
                                            <p style="color: #333333; margin: 0; font-size: 18px; font-weight: 600;">%s</p>
                                        </div>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            <strong>You no longer have access to this %s.</strong> All your permissions and access rights for this domain have been revoked effective immediately.
                                        </p>
                                        
                                        <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 30px 0; border-radius: 4px;">
                                            <p style="color: #856404; margin: 0 0 10px 0; font-size: 14px;">
                                                <strong>⚠️ Important:</strong>
                                            </p>
                                            <ul style="color: #856404; margin: 0; padding-left: 20px; font-size: 14px;">
                                                <li>You can no longer log in to this %s</li>
                                                <li>Any previously issued access credentials are now invalid</li>
                                                <li>Your QR codes and visitor passes are no longer active</li>
                                            </ul>
                                        </div>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            If you believe this is an error or have any questions, please contact the %s administrator.
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #e0e0e0;">
                                        <p style="color: #999999; margin: 0 0 10px 0; font-size: 12px;">
                                            If you have concerns about this action, please contact your %s administrator.
                                        </p>
                                        <p style="color: #999999; margin: 0; font-size: 12px;">
                                            This is an automated message from ViPass Access Control System.
                                        </p>
                                        <p style="color: #999999; margin: 10px 0 0 0; font-size: 12px;">
                                            © 2026 ViPass. All rights reserved.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """,
            fullName,
            domainTypeName,
            domainName,
            domainTypeName,
            domainTypeName,
            domainTypeName,
            domainTypeName
        );

        sendHtmlEmail(
            email,
            String.format("Membership Removed from %s - ViPass", domainName),
            htmlContent
        );
    }

    /**
     * Send password change confirmation notification.
     */
    @Async
    public void sendPasswordChangeNotification(String email, String fullName) {
        log.info("Sending password change notification to: {}", email);

        String htmlContent = String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        line-height: 1.6;
                        color: #333;
                    }
                    .container {
                        max-width: 600px;
                        margin: 0 auto;
                        padding: 20px;
                    }
                    .header {
                        background-color: #2196F3;
                        color: white;
                        padding: 20px;
                        text-align: center;
                        border-radius: 5px 5px 0 0;
                    }
                    .content {
                        background-color: #f9f9f9;
                        padding: 30px;
                        border-radius: 0 0 5px 5px;
                    }
                    .alert-box {
                        background-color: #fff3cd;
                        border-left: 4px solid #ffc107;
                        padding: 15px;
                        margin: 20px 0;
                    }
                    .footer {
                        margin-top: 20px;
                        text-align: center;
                        color: #666;
                        font-size: 12px;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Password Changed Successfully</h1>
                    </div>
                    <div class="content">
                        <p>Dear %s,</p>
                        
                        <p>Your ViPass account password has been successfully changed.</p>
                        
                        <div class="alert-box">
                            <strong>Security Notice:</strong> If you did not make this change, please contact support immediately and secure your account.
                        </div>
                        
                        <p><strong>Details:</strong></p>
                        <ul>
                            <li><strong>Email:</strong> %s</li>
                            <li><strong>Changed On:</strong> %s</li>
                        </ul>
                        
                        <p>For your security:</p>
                        <ul>
                            <li>Never share your password with anyone</li>
                            <li>Use a strong, unique password</li>
                            <li>Change your password regularly</li>
                            <li>Report any suspicious activity immediately</li>
                        </ul>
                        
                        <p>If you have any questions or concerns, please contact our support team.</p>
                        
                        <p>Best regards,<br/>
                        The ViPass Team</p>
                    </div>
                    <div class="footer">
                        <p>This is an automated message. Please do not reply to this email.</p>
                    </div>
                </div>
            </body>
            </html>
            """,
            fullName,
            email,
            java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("MMMM dd, yyyy 'at' hh:mm a"))
        );

        sendHtmlEmail(
            email,
            "Password Changed Successfully - ViPass",
            htmlContent
        );
    }

    /**
     * Send password reset email with token link.
     * Note: Not async to ensure errors are caught and logged properly.
     */
    public void sendPasswordResetEmail(String email, String fullName, String resetUrl, String validityHours) {
        log.info("Sending password reset email to: {}", email);

        String htmlContent = String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        line-height: 1.6;
                        color: #333;
                    }
                    .container {
                        max-width: 600px;
                        margin: 0 auto;
                        padding: 20px;
                    }
                    .header {
                        background-color: #2196F3;
                        color: white;
                        padding: 20px;
                        text-align: center;
                        border-radius: 5px 5px 0 0;
                    }
                    .content {
                        background-color: #f9f9f9;
                        padding: 30px;
                        border-radius: 0 0 5px 5px;
                    }
                    .button {
                        display: inline-block;
                        padding: 12px 30px;
                        background-color: #2196F3;
                        color: white;
                        text-decoration: none;
                        border-radius: 5px;
                        margin: 20px 0;
                        font-weight: bold;
                    }
                    .alert-box {
                        background-color: #fff3cd;
                        border-left: 4px solid #ffc107;
                        padding: 15px;
                        margin: 20px 0;
                    }
                    .footer {
                        margin-top: 20px;
                        text-align: center;
                        color: #666;
                        font-size: 12px;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Password Reset Request</h1>
                    </div>
                    <div class="content">
                        <p>Dear %s,</p>
                        
                        <p>We received a request to reset your ViPass account password.</p>
                        
                        <p>Click the button below to reset your password:</p>
                        
                        <div style="text-align: center;">
                            <a href="%s" class="button">Reset Password</a>
                        </div>
                        
                        <p>Or copy and paste this link into your browser:</p>
                        <p style="word-break: break-all; color: #2196F3;">%s</p>
                        
                        <div class="alert-box">
                            <strong>Important:</strong> This link will expire in %s hours for security reasons.
                        </div>
                        
                        <p><strong>Security Tips:</strong></p>
                        <ul>
                            <li>If you didn't request this password reset, please ignore this email</li>
                            <li>Never share this link with anyone</li>
                            <li>ViPass will never ask for your password via email</li>
                        </ul>
                        
                        <p>If you have any questions or concerns, please contact our support team.</p>
                        
                        <p>Best regards,<br/>
                        The ViPass Team</p>
                    </div>
                    <div class="footer">
                        <p>This is an automated message. Please do not reply to this email.</p>
                    </div>
                </div>
            </body>
            </html>
            """,
            fullName,
            resetUrl,
            resetUrl,
            validityHours
        );

        sendHtmlEmail(
            email,
            "Reset Your Password - ViPass",
            htmlContent
        );
    }

    /**
     * Send appointment notification to visitor with QR code.
     * This version accepts all data as parameters to avoid Hibernate lazy loading issues.
     */
    @Async
    public void sendAppointmentNotificationWithData(
            String visitorEmail,
            String visitorName,
            String hostName,
            String domainName,
            java.time.LocalDateTime appointmentStart,
            java.time.LocalDateTime appointmentEnd,
            String purpose,
            String visitorNote,
            Boolean useSmsCode,
            String smsCode,
            String identityMeans,
            byte[] qrCodeImage) {
        
        log.info("Sending appointment notification to: {} for domain: {}", visitorEmail, domainName);

        String htmlContent = String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Visitor Appointment - ViPass</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #10b981 0%%, #059669 100%%); padding: 40px 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">Visitor Appointment</h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">Hello %s!</h2>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            You have been invited to visit <strong style="color: #10b981;">%s</strong>.
                                        </p>
                                        
                                        <!-- Appointment Details -->
                                        <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; border-radius: 6px; margin: 20px 0;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h3 style="color: #10b981; margin: 0 0 15px 0; font-size: 18px;">Appointment Details</h3>
                                                    
                                                    <table width="100%%" cellpadding="5" cellspacing="0">
                                                        <tr>
                                                            <td style="color: #666666; font-size: 14px; padding: 5px 0;"><strong>Host:</strong></td>
                                                            <td style="color: #333333; font-size: 14px; padding: 5px 0;">%s</td>
                                                        </tr>
                                                        <tr>
                                                            <td style="color: #666666; font-size: 14px; padding: 5px 0;"><strong>Date:</strong></td>
                                                            <td style="color: #333333; font-size: 14px; padding: 5px 0;">%s</td>
                                                        </tr>
                                                        <tr>
                                                            <td style="color: #666666; font-size: 14px; padding: 5px 0;"><strong>Time:</strong></td>
                                                            <td style="color: #333333; font-size: 14px; padding: 5px 0;">%s</td>
                                                        </tr>
                                                        %s
                                                        %s
                                                    </table>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <!-- QR Code Section -->
                                        <table width="100%%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td align="center" style="padding: 30px 0;">
                                                    <h3 style="color: #333333; margin: 0 0 15px 0; font-size: 18px;">Your Access QR Code</h3>
                                                    <p style="color: #666666; font-size: 14px; margin: 0 0 20px 0;">Present this QR code at security for entry</p>
                                                    <img src="cid:qrcode" alt="QR Code" style="width: 250px; height: 250px; border: 2px solid #e5e7eb; border-radius: 8px;" />
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        %s
                                        
                                        <!-- Important Notes -->
                                        <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 6px; margin: 20px 0;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h4 style="color: #92400e; margin: 0 0 10px 0; font-size: 16px;">Important Information</h4>
                                                    <ul style="color: #78350f; margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.8;">
                                                        <li>Please arrive on time for your appointment</li>
                                                        <li>Have your QR code ready for security verification</li>
                                                        %s
                                                        <li>This appointment is valid only for the specified time period</li>
                                                    </ul>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <!-- Account Creation Info -->
                                        <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #e0f2fe; border-left: 4px solid #0284c7; border-radius: 6px; margin: 20px 0;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h4 style="color: #075985; margin: 0 0 10px 0; font-size: 16px;">Create Your ViPass Account</h4>
                                                    <p style="color: #0c4a6e; margin: 0; font-size: 14px; line-height: 1.6;">
                                                        Did you know you can create a ViPass account to view all your invitations in one place? 
                                                        With an account, you can easily track all appointments and access invitations sent to you from any domain.
                                                    </p>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 20px 0 0 0; font-size: 14px;">
                                            If you have any questions, please contact your host <strong>%s</strong>.
                                        </p>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 10px 0 0 0; font-size: 14px;">
                                            Best regards,<br/>
                                            <strong>The ViPass Team</strong>
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f9fafb; padding: 20px 30px; text-align: center; border-top: 1px solid #e5e7eb;">
                                        <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                                            This is an automated message from ViPass Access Control.<br/>
                                            Your most trusted access management solution.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """,
            visitorName,
            domainName,
            hostName,
            appointmentStart.toLocalDate().toString(),
            appointmentStart.toLocalTime() + " - " + appointmentEnd.toLocalTime(),
            purpose != null ? 
                String.format("<tr><td style=\"color: #666666; font-size: 14px; padding: 5px 0;\"><strong>Purpose:</strong></td><td style=\"color: #333333; font-size: 14px; padding: 5px 0;\">%s</td></tr>", formatPurpose(purpose)) : "",
            visitorNote != null ? 
                String.format("<tr><td style=\"color: #666666; font-size: 14px; padding: 5px 0;\"><strong>Note:</strong></td><td style=\"color: #333333; font-size: 14px; padding: 5px 0;\">%s</td></tr>", visitorNote) : "",
            Boolean.TRUE.equals(useSmsCode) ? 
                String.format("<table width=\"100%%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #eff6ff; border-radius: 6px; margin: 20px 0;\"><tr><td style=\"padding: 20px; text-align: center;\"><p style=\"color: #666666; font-size: 14px; margin: 0 0 10px 0;\">Alternative Access Code (SMS)</p><h2 style=\"color: #2563eb; margin: 0; font-size: 32px; letter-spacing: 8px; font-family: monospace;\">%s</h2></td></tr></table>", smsCode) : "",
            formatIdentityMeansMessage(identityMeans),
            hostName
        );

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(visitorEmail);
            helper.setSubject(String.format("Visitor Appointment at %s - %s", domainName, 
                appointmentStart.toLocalDate()));
            helper.setFrom(fromEmail);
            helper.setText(htmlContent, true);

            // Attach QR code image
            helper.addInline("qrcode", new org.springframework.core.io.ByteArrayResource(qrCodeImage), "image/png");

            mailSender.send(message);
            log.info("Appointment notification sent successfully to: {}", visitorEmail);

        } catch (MessagingException e) {
            log.error("Failed to send appointment notification to: {}", visitorEmail, e);
            throw new RuntimeException("Failed to send appointment notification", e);
        }
    }

    /**
     * Send appointment notification to visitor with QR code.
     * @deprecated Use sendAppointmentNotificationWithData instead to avoid lazy loading issues
     */
    @Deprecated
    @Async
    public void sendAppointmentNotification(
            com.myvipass.appointment.entity.Appointment appointment, 
            byte[] qrCodeImage) {
        
        String visitorEmail = appointment.getVisitor().getEmail();
        String visitorName = appointment.getVisitor().getFullName();
        String hostName = appointment.getHost().getAccount().getFullName();
        String domainName = appointment.getHost().getDomain().getName();
        
        log.info("Sending appointment notification to: {} for domain: {}", visitorEmail, domainName);

        String htmlContent = String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Visitor Appointment - ViPass</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #10b981 0%%, #059669 100%%); padding: 40px 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">Visitor Appointment</h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">Hello %s!</h2>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            You have been invited to visit <strong style="color: #10b981;">%s</strong>.
                                        </p>
                                        
                                        <!-- Appointment Details -->
                                        <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; border-radius: 6px; margin: 20px 0;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h3 style="color: #10b981; margin: 0 0 15px 0; font-size: 18px;">Appointment Details</h3>
                                                    
                                                    <table width="100%%" cellpadding="5" cellspacing="0">
                                                        <tr>
                                                            <td style="color: #666666; font-size: 14px; padding: 5px 0;"><strong>Host:</strong></td>
                                                            <td style="color: #333333; font-size: 14px; padding: 5px 0;">%s</td>
                                                        </tr>
                                                        <tr>
                                                            <td style="color: #666666; font-size: 14px; padding: 5px 0;"><strong>Date:</strong></td>
                                                            <td style="color: #333333; font-size: 14px; padding: 5px 0;">%s</td>
                                                        </tr>
                                                        <tr>
                                                            <td style="color: #666666; font-size: 14px; padding: 5px 0;"><strong>Time:</strong></td>
                                                            <td style="color: #333333; font-size: 14px; padding: 5px 0;">%s</td>
                                                        </tr>
                                                        %s
                                                        %s
                                                    </table>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <!-- QR Code Section -->
                                        <table width="100%%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td align="center" style="padding: 30px 0;">
                                                    <h3 style="color: #333333; margin: 0 0 15px 0; font-size: 18px;">Your Access QR Code</h3>
                                                    <p style="color: #666666; font-size: 14px; margin: 0 0 20px 0;">Present this QR code at security for entry</p>
                                                    <img src="cid:qrcode" alt="QR Code" style="width: 250px; height: 250px; border: 2px solid #e5e7eb; border-radius: 8px;" />
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        %s
                                        
                                        <!-- Important Notes -->
                                        <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 6px; margin: 20px 0;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h4 style="color: #92400e; margin: 0 0 10px 0; font-size: 16px;">Important Information</h4>
                                                    <ul style="color: #78350f; margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.8;">
                                                        <li>Please arrive on time for your appointment</li>
                                                        <li>Have your QR code ready for security verification</li>
                                                        %s
                                                        <li>This appointment is valid only for the specified time period</li>
                                                    </ul>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <!-- Account Creation Info -->
                                        <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #e0f2fe; border-left: 4px solid #0284c7; border-radius: 6px; margin: 20px 0;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h4 style="color: #075985; margin: 0 0 10px 0; font-size: 16px;">Create Your ViPass Account</h4>
                                                    <p style="color: #0c4a6e; margin: 0; font-size: 14px; line-height: 1.6;">
                                                        Did you know you can create a ViPass account to view all your invitations in one place? 
                                                        With an account, you can easily track all appointments and access invitations sent to you from any domain.
                                                    </p>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 20px 0 0 0; font-size: 14px;">
                                            If you have any questions, please contact your host <strong>%s</strong>.
                                        </p>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 10px 0 0 0; font-size: 14px;">
                                            Best regards,<br/>
                                            <strong>The ViPass Team</strong>
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f9fafb; padding: 20px 30px; text-align: center; border-top: 1px solid #e5e7eb;">
                                        <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                                            This is an automated message from ViPass Access Control.<br/>
                                            Your most trusted access management solution.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """,
            visitorName,
            domainName,
            hostName,
            appointment.getAppointmentStart().toLocalDate().toString(),
            appointment.getAppointmentStart().toLocalTime() + " - " + appointment.getAppointmentEnd().toLocalTime(),
            appointment.getPurpose() != null ? 
                String.format("<tr><td style=\"color: #666666; font-size: 14px; padding: 5px 0;\"><strong>Purpose:</strong></td><td style=\"color: #333333; font-size: 14px; padding: 5px 0;\">%s</td></tr>", formatPurpose(appointment.getPurpose())) : "",
            appointment.getVisitorNote() != null ? 
                String.format("<tr><td style=\"color: #666666; font-size: 14px; padding: 5px 0;\"><strong>Note:</strong></td><td style=\"color: #333333; font-size: 14px; padding: 5px 0;\">%s</td></tr>", appointment.getVisitorNote()) : "",
            appointment.getUseSmsCode() ? 
                String.format("<table width=\"100%%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #eff6ff; border-radius: 6px; margin: 20px 0;\"><tr><td style=\"padding: 20px; text-align: center;\"><p style=\"color: #666666; font-size: 14px; margin: 0 0 10px 0;\">Alternative Access Code (SMS)</p><h2 style=\"color: #2563eb; margin: 0; font-size: 32px; letter-spacing: 8px; font-family: monospace;\">%s</h2></td></tr></table>", appointment.getSmsCode()) : "",
            formatIdentityMeansMessage(appointment.getIdentityMeans()),
            hostName
        );

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(visitorEmail);
            helper.setSubject(String.format("Visitor Appointment at %s - %s", domainName, 
                appointment.getAppointmentStart().toLocalDate()));
            helper.setFrom(fromEmail);
            helper.setText(htmlContent, true);

            // Attach QR code image
            helper.addInline("qrcode", new org.springframework.core.io.ByteArrayResource(qrCodeImage), "image/png");

            mailSender.send(message);
            log.info("Appointment notification sent successfully to: {}", visitorEmail);

        } catch (MessagingException e) {
            log.error("Failed to send appointment notification to: {}", visitorEmail, e);
            throw new RuntimeException("Failed to send appointment notification", e);
        }
    }

    /**
     * Send notification when appointment date/time is changed.
     */
    @Async
    public void sendAppointmentDateTimeChangeNotification(
            String visitorEmail,
            String visitorName,
            String hostName,
            String domainName,
            java.time.LocalDateTime oldStart,
            java.time.LocalDateTime oldEnd,
            java.time.LocalDateTime newStart,
            java.time.LocalDateTime newEnd,
            String purpose) {
        
        log.info("Sending appointment date/time change notification to: {} for domain: {}", visitorEmail, domainName);

        String htmlContent = String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Appointment Time Changed - ViPass</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #f59e0b 0%%, #d97706 100%%); padding: 40px 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">Appointment Rescheduled</h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">Hello %s!</h2>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            Your appointment at <strong style="color: #f59e0b;">%s</strong> has been rescheduled by your host.
                                        </p>
                                        
                                        <!-- Alert Box -->
                                        <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 6px; margin: 20px 0;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h4 style="color: #92400e; margin: 0 0 10px 0; font-size: 16px;">⚠️ Important: Time Changed</h4>
                                                    <p style="color: #78350f; margin: 0; font-size: 14px;">Please note the new date and time for your visit.</p>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <!-- Old Date/Time -->
                                        <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #fee2e2; border-radius: 6px; margin: 20px 0; border: 1px solid #fecaca;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h3 style="color: #dc2626; margin: 0 0 15px 0; font-size: 16px;">❌ Previous Schedule</h3>
                                                    
                                                    <table width="100%%" cellpadding="5" cellspacing="0">
                                                        <tr>
                                                            <td style="color: #991b1b; font-size: 14px; padding: 5px 0;"><strong>Date:</strong></td>
                                                            <td style="color: #7f1d1d; font-size: 14px; padding: 5px 0; text-decoration: line-through;">%s</td>
                                                        </tr>
                                                        <tr>
                                                            <td style="color: #991b1b; font-size: 14px; padding: 5px 0;"><strong>Time:</strong></td>
                                                            <td style="color: #7f1d1d; font-size: 14px; padding: 5px 0; text-decoration: line-through;">%s</td>
                                                        </tr>
                                                    </table>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <!-- New Date/Time -->
                                        <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #dcfce7; border-radius: 6px; margin: 20px 0; border: 2px solid #10b981;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h3 style="color: #059669; margin: 0 0 15px 0; font-size: 18px;">✅ New Schedule</h3>
                                                    
                                                    <table width="100%%" cellpadding="5" cellspacing="0">
                                                        <tr>
                                                            <td style="color: #065f46; font-size: 16px; padding: 5px 0;"><strong>Host:</strong></td>
                                                            <td style="color: #064e3b; font-size: 16px; padding: 5px 0;">%s</td>
                                                        </tr>
                                                        <tr>
                                                            <td style="color: #065f46; font-size: 16px; padding: 5px 0;"><strong>Date:</strong></td>
                                                            <td style="color: #064e3b; font-size: 16px; padding: 5px 0; font-weight: 600;">%s</td>
                                                        </tr>
                                                        <tr>
                                                            <td style="color: #065f46; font-size: 16px; padding: 5px 0;"><strong>Time:</strong></td>
                                                            <td style="color: #064e3b; font-size: 16px; padding: 5px 0; font-weight: 600;">%s</td>
                                                        </tr>
                                                        %s
                                                    </table>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <!-- Important Notes -->
                                        <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #eff6ff; border-left: 4px solid #3b82f6; border-radius: 6px; margin: 20px 0;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h4 style="color: #1e40af; margin: 0 0 10px 0; font-size: 16px;">ℹ️ Important Reminders</h4>
                                                    <ul style="color: #1e3a8a; margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.8;">
                                                        <li>Your QR code remains the same - no need to get a new one</li>
                                                        <li>Please arrive on time for the NEW scheduled date and time</li>
                                                        <li>Have your QR code ready for security verification</li>
                                                        <li>If you cannot make the new time, please contact your host</li>
                                                    </ul>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 20px 0 0 0; font-size: 14px;">
                                            If you have any questions about this change, please contact your host <strong>%s</strong>.
                                        </p>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 10px 0 0 0; font-size: 14px;">
                                            Best regards,<br/>
                                            <strong>The ViPass Team</strong>
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f9fafb; padding: 20px 30px; text-align: center; border-top: 1px solid #e5e7eb;">
                                        <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                                            This is an automated message from ViPass Access Control.<br/>
                                            Your most trusted access management solution.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """,
            visitorName,
            domainName,
            oldStart.toLocalDate().toString(),
            oldStart.toLocalTime() + " - " + oldEnd.toLocalTime(),
            hostName,
            newStart.toLocalDate().toString(),
            newStart.toLocalTime() + " - " + newEnd.toLocalTime(),
            purpose != null ? 
                String.format("<tr><td style=\"color: #065f46; font-size: 16px; padding: 5px 0;\"><strong>Purpose:</strong></td><td style=\"color: #064e3b; font-size: 16px; padding: 5px 0;\">%s</td></tr>", formatPurpose(purpose)) : "",
            hostName
        );

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(visitorEmail);
            helper.setSubject(String.format("Appointment Rescheduled at %s - %s", domainName, newStart.toLocalDate()));
            helper.setFrom(fromEmail);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("Appointment date/time change notification sent successfully to: {}", visitorEmail);

        } catch (MessagingException e) {
            log.error("Failed to send date/time change notification to: {}", visitorEmail, e);
            throw new RuntimeException("Failed to send date/time change notification", e);
        }
    }

    /**
     * Send notification when appointment is canceled.
     */
    @Async
    public void sendAppointmentCancellationNotification(
            String visitorEmail,
            String visitorName,
            String hostName,
            String domainName,
            java.time.LocalDateTime appointmentStart,
            java.time.LocalDateTime appointmentEnd,
            String purpose) {
        
        log.info("Sending appointment cancellation notification to: {} for domain: {}", visitorEmail, domainName);

        String htmlContent = String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Appointment Canceled - ViPass</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #dc2626 0%%, #991b1b 100%%); padding: 40px 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">Appointment Canceled</h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">Hello %s,</h2>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            We regret to inform you that your appointment at <strong style="color: #dc2626;">%s</strong> has been canceled.
                                        </p>
                                        
                                        <!-- Alert Box -->
                                        <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #fee2e2; border-left: 4px solid #dc2626; border-radius: 6px; margin: 20px 0;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h4 style="color: #991b1b; margin: 0 0 10px 0; font-size: 16px;">❌ Appointment Canceled</h4>
                                                    <p style="color: #7f1d1d; margin: 0; font-size: 14px;">This appointment is no longer valid and your access has been revoked.</p>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <!-- Canceled Appointment Details -->
                                        <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; border-radius: 6px; margin: 20px 0; border: 1px solid #e5e7eb;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h3 style="color: #6b7280; margin: 0 0 15px 0; font-size: 16px;">Canceled Appointment Details</h3>
                                                    
                                                    <table width="100%%" cellpadding="5" cellspacing="0">
                                                        <tr>
                                                            <td style="color: #6b7280; font-size: 14px; padding: 5px 0;"><strong>Host:</strong></td>
                                                            <td style="color: #4b5563; font-size: 14px; padding: 5px 0;">%s</td>
                                                        </tr>
                                                        <tr>
                                                            <td style="color: #6b7280; font-size: 14px; padding: 5px 0;"><strong>Date:</strong></td>
                                                            <td style="color: #4b5563; font-size: 14px; padding: 5px 0;">%s</td>
                                                        </tr>
                                                        <tr>
                                                            <td style="color: #6b7280; font-size: 14px; padding: 5px 0;"><strong>Time:</strong></td>
                                                            <td style="color: #4b5563; font-size: 14px; padding: 5px 0;">%s</td>
                                                        </tr>
                                                        %s
                                                    </table>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <!-- Important Notes -->
                                        <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 6px; margin: 20px 0;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h4 style="color: #92400e; margin: 0 0 10px 0; font-size: 16px;">⚠️ Important Information</h4>
                                                    <ul style="color: #78350f; margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.8;">
                                                        <li>Your QR code and SMS access code are no longer valid</li>
                                                        <li>You will not be granted entry with the canceled appointment</li>
                                                        <li>If you need to visit, please contact your host to schedule a new appointment</li>
                                                        <li>If you believe this was canceled in error, please contact your host immediately</li>
                                                    </ul>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 20px 0 0 0; font-size: 14px;">
                                            If you have any questions about this cancellation, please contact your host <strong>%s</strong>.
                                        </p>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 10px 0 0 0; font-size: 14px;">
                                            We apologize for any inconvenience this may cause.<br/>
                                            <strong>The ViPass Team</strong>
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f9fafb; padding: 20px 30px; text-align: center; border-top: 1px solid #e5e7eb;">
                                        <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                                            This is an automated message from ViPass Access Control.<br/>
                                            Your most trusted access management solution.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """,
            visitorName,
            domainName,
            hostName,
            appointmentStart.toLocalDate().toString(),
            appointmentStart.toLocalTime() + " - " + appointmentEnd.toLocalTime(),
            purpose != null ? 
                String.format("<tr><td style=\"color: #6b7280; font-size: 14px; padding: 5px 0;\"><strong>Purpose:</strong></td><td style=\"color: #4b5563; font-size: 14px; padding: 5px 0;\">%s</td></tr>", formatPurpose(purpose)) : "",
            hostName
        );

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(visitorEmail);
            helper.setSubject(String.format("Appointment Canceled at %s - %s", domainName, appointmentStart.toLocalDate()));
            helper.setFrom(fromEmail);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("Appointment cancellation notification sent successfully to: {}", visitorEmail);

        } catch (MessagingException e) {
            log.error("Failed to send cancellation notification to: {}", visitorEmail, e);
            throw new RuntimeException("Failed to send cancellation notification", e);
        }
    }

    /**
     * Send a simple plain text email.
     */
    @Async
    public void sendSimpleEmail(String to, String subject, String body) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, false, "UTF-8");

            helper.setTo(to);
            helper.setSubject(subject);
            helper.setFrom(fromEmail);
            helper.setText(body, false);

            mailSender.send(message);
            log.info("Simple email sent successfully to: {}", to);
        } catch (MessagingException e) {
            log.error("Failed to send simple email to: {}", to, e);
            throw new RuntimeException("Failed to send email", e);
        }
    }

    /**
     * Send email verification link for new user registration.
     * Not async to ensure errors are caught and logged properly.
     */
    public void sendEmailVerificationEmail(String email, String fullName, String verificationUrl, String validityHours) {
        log.info("Sending email verification email to: {}", email);

        String htmlContent = String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Verify Your Email - ViPass</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); padding: 40px 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">Welcome to ViPass!</h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">Verify Your Email Address</h2>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            Hi %s,
                                        </p>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            Thank you for signing up for ViPass! To complete your registration 
                                            and activate your account, please verify your email address by clicking 
                                            the button below.
                                        </p>
                                        
                                        <table width="100%%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td align="center" style="padding: 20px 0;">
                                                    <a href="%s" style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); color: #ffffff; padding: 14px 40px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(102, 126, 234, 0.4);">Verify Email Address</a>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <p style="color: #999999; line-height: 1.6; margin: 20px 0 0 0; font-size: 14px;">
                                            Or copy and paste this link into your browser:<br>
                                            <a href="%s" style="color: #667eea; word-break: break-all;">%s</a>
                                        </p>
                                        
                                        <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 30px 0; border-radius: 4px;">
                                            <p style="color: #856404; margin: 0; font-size: 14px;">
                                                <strong>⚠️ Important:</strong> This link will expire in <strong>%s hours</strong>. 
                                                Please verify your email as soon as possible.
                                            </p>
                                        </div>
                                        
                                        <div style="border-top: 2px solid #f0f0f0; margin: 30px 0; padding-top: 30px;">
                                            <p style="color: #666666; line-height: 1.6; margin: 0; font-size: 14px;">
                                                <strong>Didn't create an account?</strong><br/>
                                                If you didn't sign up for ViPass, you can safely ignore this email. 
                                                The unverified account will be automatically deleted.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
                                        <p style="color: #999999; margin: 0 0 10px 0; font-size: 14px;">
                                            Questions? Contact us at <a href="mailto:support@myvipass.com" style="color: #667eea; text-decoration: none;">support@myvipass.com</a>
                                        </p>
                                        <p style="color: #999999; margin: 0; font-size: 12px;">
                                            © 2026 ViPass Access Control. All rights reserved.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """,
            fullName,
            verificationUrl,
            verificationUrl,
            verificationUrl,
            validityHours
        );

        sendHtmlEmail(
            email,
            "Verify Your Email Address - ViPass",
            htmlContent
        );
    }

    /**
     * Send email verification link for referral program registration.
     * Uses a referral-specific message and branding.
     */
    public void sendReferralVerificationEmail(String email, String fullName, String verificationUrl, String validityHours) {
        log.info("Sending referral verification email to: {}", email);

        String htmlContent = String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Verify Your Email - ViPass Referral Program</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #00b894 0%%, #00cec9 100%%); padding: 40px 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">ViPass Referral Program</h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">Verify Your Email Address</h2>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            Hi %s,
                                        </p>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            Thank you for signing up for the Referral Program on ViPass! 
                                            To complete your registration and receive your unique referral code, 
                                            please verify your email address by clicking the button below.
                                        </p>
                                        
                                        <table width="100%%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td align="center" style="padding: 20px 0;">
                                                    <a href="%s" style="background: linear-gradient(135deg, #00b894 0%%, #00cec9 100%%); color: #ffffff; padding: 14px 40px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(0, 184, 148, 0.4);">Verify Email Address</a>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <p style="color: #999999; line-height: 1.6; margin: 20px 0 0 0; font-size: 14px;">
                                            Or copy and paste this link into your browser:<br>
                                            <a href="%s" style="color: #00b894; word-break: break-all;">%s</a>
                                        </p>
                                        
                                        <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 30px 0; border-radius: 4px;">
                                            <p style="color: #856404; margin: 0; font-size: 14px;">
                                                <strong>⚠️ Important:</strong> This link will expire in <strong>%s hours</strong>. 
                                                Please verify your email as soon as possible.
                                            </p>
                                        </div>
                                        
                                        <div style="border-top: 2px solid #f0f0f0; margin: 30px 0; padding-top: 30px;">
                                            <h3 style="color: #333333; margin: 0 0 15px 0; font-size: 18px;">What happens next?</h3>
                                            <ul style="color: #666666; line-height: 1.8; margin: 0; padding-left: 20px;">
                                                <li>Verify your email to activate your account</li>
                                                <li>Receive your unique referral code via email</li>
                                                <li>Share your code with friends and organizations</li>
                                                <li>Earn rewards when your referrals join ViPass</li>
                                            </ul>
                                        </div>
                                        
                                        <div style="border-top: 2px solid #f0f0f0; margin: 30px 0; padding-top: 30px;">
                                            <p style="color: #666666; line-height: 1.6; margin: 0; font-size: 14px;">
                                                <strong>Didn't sign up for the Referral Program?</strong><br/>
                                                If you didn't sign up, you can safely ignore this email. 
                                                The unverified account will be automatically deleted.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
                                        <p style="color: #999999; margin: 0 0 10px 0; font-size: 14px;">
                                            Questions? Contact us at <a href="mailto:support@myvipass.com" style="color: #00b894; text-decoration: none;">support@myvipass.com</a>
                                        </p>
                                        <p style="color: #999999; margin: 0; font-size: 12px;">
                                            © 2026 ViPass Access Control. All rights reserved.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """,
            fullName,
            verificationUrl,
            verificationUrl,
            verificationUrl,
            validityHours
        );

        sendHtmlEmail(
            email,
            "Verify Your Email - ViPass Referral Program",
            htmlContent
        );
    }

    /**
     * Send welcome email with referral code after successful email verification.
     */
    public void sendReferralWelcomeEmail(String email, String fullName, String referralCode) {
        log.info("Sending referral welcome email with code to: {}", email);

        String htmlContent = String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Welcome to ViPass Referral Program</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #00b894 0%%, #00cec9 100%%); padding: 40px 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">Welcome to ViPass!</h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">Congratulations, %s!</h2>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                                            Your email has been verified and you're now officially part of the 
                                            <strong style="color: #00b894;">ViPass Referral Program</strong>!
                                        </p>
                                        
                                        <p style="color: #666666; line-height: 1.6; margin: 0 0 30px 0; font-size: 16px;">
                                            Here is your unique referral code:
                                        </p>
                                        
                                        <!-- Referral Code Box -->
                                        <table width="100%%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td align="center" style="padding: 20px 0;">
                                                    <div style="background: linear-gradient(135deg, #00b894 0%%, #00cec9 100%%); color: #ffffff; padding: 20px 40px; border-radius: 8px; display: inline-block;">
                                                        <span style="font-size: 32px; font-weight: 700; letter-spacing: 4px;">%s</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <div style="border-top: 2px solid #f0f0f0; margin: 30px 0; padding-top: 30px;">
                                            <h3 style="color: #333333; margin: 0 0 15px 0; font-size: 18px;">How to use your referral code:</h3>
                                            <ul style="color: #666666; line-height: 1.8; margin: 0; padding-left: 20px;">
                                                <li>Share this code with friends, businesses, and organizations</li>
                                                <li>When they sign up and use your code, you earn rewards</li>
                                                <li>Track your referrals in your ViPass dashboard</li>
                                                <li>The more you refer, the more you earn!</li>
                                            </ul>
                                        </div>
                                        
                                        <div style="background-color: #e8f8f5; border-left: 4px solid #00b894; padding: 15px; margin: 30px 0; border-radius: 4px;">
                                            <p style="color: #00b894; margin: 0; font-size: 14px;">
                                                <strong>💡 Pro Tip:</strong> Save this email so you can easily find your referral code anytime!
                                            </p>
                                        </div>
                                        
                                        <table width="100%%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td align="center" style="padding: 20px 0;">
                                                    <a href="https://myvipass.com/login" style="background: linear-gradient(135deg, #00b894 0%%, #00cec9 100%%); color: #ffffff; padding: 14px 40px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(0, 184, 148, 0.4);">Go to Dashboard</a>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
                                        <p style="color: #999999; margin: 0 0 10px 0; font-size: 14px;">
                                            Questions about the referral program? Contact us at <a href="mailto:support@myvipass.com" style="color: #00b894; text-decoration: none;">support@myvipass.com</a>
                                        </p>
                                        <p style="color: #999999; margin: 0; font-size: 12px;">
                                            © 2026 ViPass Access Control. All rights reserved.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """,
            fullName,
            referralCode
        );

        sendHtmlEmail(
            email,
            "Your ViPass Referral Code is Here!",
            htmlContent
        );
    }
}
