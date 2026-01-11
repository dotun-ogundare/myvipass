package com.myvipass.messaging.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

/**
 * Email service for sending notifications.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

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
            helper.setFrom("myvipass@smaragd.team");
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
                                        <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">New Domain Access Granted!</h2>
                                        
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
            "New Domain Access Granted - ViPass",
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
                                        <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">New %s Access Granted!</h2>
                                        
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
     * Send a simple plain text email.
     */
    @Async
    public void sendSimpleEmail(String to, String subject, String body) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, false, "UTF-8");

            helper.setTo(to);
            helper.setSubject(subject);
            helper.setFrom("myvipass@smaragd.team");
            helper.setText(body, false);

            mailSender.send(message);
            log.info("Simple email sent successfully to: {}", to);
        } catch (MessagingException e) {
            log.error("Failed to send simple email to: {}", to, e);
            throw new RuntimeException("Failed to send email", e);
        }
    }
}
