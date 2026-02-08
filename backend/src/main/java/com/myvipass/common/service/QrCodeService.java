package com.myvipass.common.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * QR Code generation and validation service.
 * 
 * <p>Generates secure QR codes for appointments with HMAC signature to prevent tampering.</p>
 * 
 * <p><b>QR Code Format:</b></p>
 * <pre>
 * BASE64(uuid + "." + HMAC_SHA256(uuid))
 * </pre>
 * 
 * <p><b>Security:</b></p>
 * <ul>
 *   <li>Each appointment gets a unique UUID</li>
 *   <li>HMAC signature prevents QR code forgery</li>
 *   <li>Server-side validation on check-in</li>
 * </ul>
 */
@Slf4j
@Service
public class QrCodeService {

    private static final String HMAC_ALGORITHM = "HmacSHA256";
    private static final int QR_CODE_WIDTH = 300;
    private static final int QR_CODE_HEIGHT = 300;    
    /**
     * Cosmetic prefix shown to unauthorized scanners.
     * 65 characters - must skip this count when parsing QR payload.
     */
    public static final String QR_PREFIX = "Rejected: Scan is only permitted at authorized facility boundary.";
    public static final int QR_PREFIX_LENGTH = 65;
    @Value("${app.security.qr-secret}")
    private String qrSecret;

    /**
     * Generates a secure QR code payload with HMAC signature.
     * 
     * @return encrypted QR payload (BASE64 encoded)
     */
    public String generateQrPayload() {
        try {
            // Generate unique UUID for this appointment
            String uuid = UUID.randomUUID().toString();
            
            // Generate HMAC signature
            String signature = generateHmacSignature(uuid);
            
            // Combine: uuid.signature
            String payload = uuid + "." + signature;
            
            // Base64 encode for safe transmission
            return Base64.getEncoder().encodeToString(payload.getBytes(StandardCharsets.UTF_8));
            
        } catch (Exception e) {
            log.error("Failed to generate QR payload", e);
            throw new RuntimeException("QR code generation failed", e);
        }
    }

    /**
     * Validates a QR code payload.
     * Handles both prefixed (new) and non-prefixed (legacy) payloads.
     * 
     * @param encryptedPayload the Base64 encoded payload (may include rejection prefix)
     * @return true if valid, false otherwise
     */
    public boolean validateQrPayload(String encryptedPayload) {
        try {
            // Strip the cosmetic prefix if present (first 65 characters)
            String cleanPayload = encryptedPayload;
            if (encryptedPayload.startsWith(QR_PREFIX)) {
                cleanPayload = encryptedPayload.substring(QR_PREFIX_LENGTH);
            }
            
            // Decode from Base64
            String payload = new String(Base64.getDecoder().decode(cleanPayload), StandardCharsets.UTF_8);
            
            // Split into UUID and signature
            String[] parts = payload.split("\\.");
            if (parts.length != 2) {
                log.warn("Invalid QR payload format");
                return false;
            }
            
            String uuid = parts[0];
            String providedSignature = parts[1];
            
            // Regenerate signature
            String expectedSignature = generateHmacSignature(uuid);
            
            // Compare signatures
            return expectedSignature.equals(providedSignature);
            
        } catch (Exception e) {
            log.error("QR validation failed", e);
            return false;
        }
    }

    /**
     * Strips the cosmetic prefix from a QR payload if present.
     * Used to get the clean payload for database lookups.
     * 
     * @param payload the QR payload (may include rejection prefix)
     * @return the clean payload without prefix
     */
    public String stripPrefix(String payload) {
        if (payload != null && payload.startsWith(QR_PREFIX)) {
            return payload.substring(QR_PREFIX_LENGTH);
        }
        return payload;
    }

    /**
     * Generates a QR code image as byte array.
     * Prepends rejection message for unauthorized scanners.
     * 
     * @param payload the data to encode in QR code
     * @return QR code image as PNG byte array
     */
    public byte[] generateQrCodeImage(String payload) {
        try {
            QRCodeWriter qrCodeWriter = new QRCodeWriter();
            
            // Configure QR code generation
            Map<EncodeHintType, Object> hints = new HashMap<>();
            hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.H);
            hints.put(EncodeHintType.CHARACTER_SET, "UTF-8");
            hints.put(EncodeHintType.MARGIN, 1);
            
            // Prepend rejection message for unauthorized scanners
            String prefixedPayload = QR_PREFIX + payload;
            log.info("Generating QR with prefix. Content starts with: {}", prefixedPayload.substring(0, Math.min(80, prefixedPayload.length())));
            
            // Generate QR code matrix
            BitMatrix bitMatrix = qrCodeWriter.encode(
                prefixedPayload,
                BarcodeFormat.QR_CODE,
                QR_CODE_WIDTH,
                QR_CODE_HEIGHT,
                hints
            );
            
            // Convert to PNG image
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(bitMatrix, "PNG", outputStream);
            
            return outputStream.toByteArray();
            
        } catch (WriterException | IOException e) {
            log.error("Failed to generate QR code image", e);
            throw new RuntimeException("QR code image generation failed", e);
        }
    }

    /**
     * Generates a secure SMS code (6-digit numeric).
     * 
     * @return 6-digit SMS code
     */
    public String generateSmsCode() {
        SecureRandom random = new SecureRandom();
        int code = 100000 + random.nextInt(900000); // 100000 to 999999
        return String.valueOf(code);
    }

    /**
     * Generates HMAC-SHA256 signature for a given payload.
     * 
     * @param payload the data to sign
     * @return Base64 encoded signature
     */
    private String generateHmacSignature(String payload) 
            throws NoSuchAlgorithmException, InvalidKeyException {
        
        Mac mac = Mac.getInstance(HMAC_ALGORITHM);
        SecretKeySpec secretKeySpec = new SecretKeySpec(
            qrSecret.getBytes(StandardCharsets.UTF_8),
            HMAC_ALGORITHM
        );
        mac.init(secretKeySpec);
        
        byte[] signatureBytes = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
        return Base64.getEncoder().encodeToString(signatureBytes);
    }
}
