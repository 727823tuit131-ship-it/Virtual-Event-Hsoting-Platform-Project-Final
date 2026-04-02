package com.examly.springapp.configuration;

import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
@Configuration
@OpenAPIDefinition(
    info = @Info(
        title = "My Spring Boot API",
        version = "1.0",
        description = "API documentation for my Spring boot Application"
    )
)
public class SwaggerConfig {

}
