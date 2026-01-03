package com.myvipass.common.service;

import com.myvipass.common.exception.ValidationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

/**
 * Service for handling file uploads and storage.
 */
@Slf4j
@Service
public class FileStorageService {

    private final Path logoStorageLocation;
    private final List<String> allowedExtensions;
    private final long maxFileSize;

    public FileStorageService(
            @Value("${vipass.file.upload-dir}") String uploadDir,
            @Value("${vipass.file.allowed-extensions}") String allowedExtensionsStr,
            @Value("${vipass.file.max-file-size}") String maxFileSizeStr) {

        this.logoStorageLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
        this.allowedExtensions = Arrays.asList(allowedExtensionsStr.split(","));
        this.maxFileSize = parseFileSize(maxFileSizeStr);

        try {
            Files.createDirectories(this.logoStorageLocation);
            log.info("Logo storage directory created/verified at: {}", this.logoStorageLocation);
        } catch (IOException ex) {
            throw new RuntimeException("Could not create logo upload directory", ex);
        }
    }

    /**
     * Store a domain logo file.
     *
     * @param file uploaded file
     * @param domainId domain ID for organization
     * @return relative path to the stored file
     */
    public String storeLogo(MultipartFile file, Long domainId) {
        validateFile(file);

        try {
            // Generate unique filename
            String originalFilename = file.getOriginalFilename();
            String extension = getFileExtension(originalFilename);
            String newFilename = "domain_" + domainId + "_" + UUID.randomUUID() + "." + extension;

            // Store file
            Path targetLocation = this.logoStorageLocation.resolve(newFilename);
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            log.info("Logo stored successfully: {}", newFilename);
            return "/logos/" + newFilename;
        } catch (IOException ex) {
            log.error("Failed to store logo file", ex);
            throw new RuntimeException("Failed to store logo file", ex);
        }
    }

    /**
     * Validate uploaded file.
     *
     * @param file file to validate
     */
    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ValidationException("File is empty or null");
        }

        if (file.getSize() > maxFileSize) {
            throw new ValidationException("File size exceeds maximum allowed size of " + (maxFileSize / (1024 * 1024)) + "MB");
        }

        String filename = file.getOriginalFilename();
        if (filename == null) {
            throw new ValidationException("File name is null");
        }

        String extension = getFileExtension(filename);
        if (!allowedExtensions.contains(extension.toLowerCase())) {
            throw new ValidationException("File extension '" + extension + "' is not allowed. Allowed: " + allowedExtensions);
        }
    }

    /**
     * Get file extension from filename.
     *
     * @param filename filename
     * @return file extension
     */
    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            throw new ValidationException("File must have an extension");
        }
        return filename.substring(filename.lastIndexOf(".") + 1);
    }

    /**
     * Parse file size string (e.g., "2MB") to bytes.
     *
     * @param sizeStr size string
     * @return size in bytes
     */
    private long parseFileSize(String sizeStr) {
        sizeStr = sizeStr.toUpperCase().trim();
        if (sizeStr.endsWith("MB")) {
            return Long.parseLong(sizeStr.replace("MB", "").trim()) * 1024 * 1024;
        } else if (sizeStr.endsWith("KB")) {
            return Long.parseLong(sizeStr.replace("KB", "").trim()) * 1024;
        } else {
            return Long.parseLong(sizeStr);
        }
    }

    /**
     * Delete a logo file.
     *
     * @param logoPath relative logo path
     */
    public void deleteLogo(String logoPath) {
        if (logoPath == null || logoPath.isEmpty()) {
            return;
        }

        try {
            String filename = logoPath.substring(logoPath.lastIndexOf("/") + 1);
            Path filePath = this.logoStorageLocation.resolve(filename);
            Files.deleteIfExists(filePath);
            log.info("Logo deleted: {}", filename);
        } catch (IOException ex) {
            log.error("Failed to delete logo: {}", logoPath, ex);
        }
    }
}
