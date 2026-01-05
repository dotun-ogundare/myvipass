package com.myvipass.common.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

/**
 * Web MVC Configuration for static resources.
 */
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Serve logo files from uploads/logos directory
        String uploadPath = Paths.get("uploads/logos/").toAbsolutePath().toUri().toString();
        registry.addResourceHandler("/uploads/logos/**")
                .addResourceLocations(uploadPath);
    }
}
