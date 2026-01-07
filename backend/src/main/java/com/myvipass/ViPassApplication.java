package com.myvipass;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * ViPass Access Control System - Main Application Entry Point
 * 
 * <p>ViPass is a multi-tenant, multi-domain visitor access control system designed
 * to serve Estates, Organizations, and Events with strict domain isolation.</p>
 * 
 * <p>Core Principles:</p>
 * <ul>
 *   <li>Every operation executes within a domain context</li>
 *   <li>Domain isolation is strictly enforced at the data access layer</li>
 *   <li>Authentication is account-based and global</li>
 *   <li>Authorization is evaluated within domain context</li>
 *   <li>Roles and permissions are domain-scoped</li>
 * </ul>
 * 
 * @author ViPass Development Team
 * @version 1.0.0
 * @since 2025-12-28
 */
@SpringBootApplication
@EnableJpaAuditing
@EnableAsync
public class ViPassApplication {

    /**
     * Application entry point
     * 
     * @param args command line arguments
     */
    public static void main(String[] args) {
        SpringApplication.run(ViPassApplication.class, args);
    }
}
