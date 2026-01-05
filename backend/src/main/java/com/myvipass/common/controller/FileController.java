package com.myvipass.common.controller;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

/**
 * Controller for serving uploaded files.
 */
@Slf4j
@RestController
@RequestMapping("/uploads")
public class FileController {

    private final Path logoStorageLocation;

    public FileController(@Value("${vipass.file.upload-dir}") String uploadDir) {
        this.logoStorageLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
        log.info("========================================");
        log.info("FileController initialized!");
        log.info("Logo storage location: {}", this.logoStorageLocation);
        log.info("========================================");
    }

    /**
     * Test endpoint to verify controller is loaded.
     */
    @GetMapping("/test")
    public ResponseEntity<String> test() {
        return ResponseEntity.ok("FileController is working! Logo storage: " + logoStorageLocation);
    }

    /**
     * Serve logo files.
     * 
     * @param filename the logo filename
     * @return the logo file
     */
    @GetMapping("/logos/{filename:.+}")
    public ResponseEntity<Resource> serveLogoFile(@PathVariable String filename) {
        try {
            Path filePath = logoStorageLocation.resolve(filename).normalize();
            
            log.info("Attempting to serve logo file: {}", filePath.toAbsolutePath());
            
            if (!filePath.startsWith(logoStorageLocation)) {
                log.warn("Attempted path traversal attack with filename: {}", filename);
                return ResponseEntity.badRequest().build();
            }
            
            Resource resource = new UrlResource(filePath.toUri());
            
            if (resource.exists() && resource.isReadable()) {
                String contentType = "image/png";
                if (filename.endsWith(".jpg") || filename.endsWith(".jpeg")) {
                    contentType = "image/jpeg";
                } else if (filename.endsWith(".gif")) {
                    contentType = "image/gif";
                } else if (filename.endsWith(".svg")) {
                    contentType = "image/svg+xml";
                }
                
                log.info("Successfully serving logo file: {}", filename);
                return ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(contentType))
                        .header(HttpHeaders.CACHE_CONTROL, "max-age=3600")
                        .body(resource);
            } else {
                log.warn("Logo file not found or not readable: {} (absolute path: {})", filename, filePath.toAbsolutePath());
                log.warn("File exists: {}, Is readable: {}", Files.exists(filePath), Files.isReadable(filePath));
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            log.error("Error serving logo file: {}", filename, e);
            return ResponseEntity.internalServerError().build();
        }
    }
}
