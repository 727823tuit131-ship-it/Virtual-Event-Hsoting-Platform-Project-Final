package com.examly.springapp.configuration;

import com.examly.springapp.model.User;
import com.examly.springapp.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedAdminUser(UserRepository userRepository) {
        return args -> {
            if (!userRepository.existsByEmail("admin@virtualevents.com")) {
                User admin = new User();
                admin.setName("Platform Admin");
                admin.setEmail("admin@virtualevents.com");
                admin.setPassword("admin123");
                admin.setRole("ADMIN");
                userRepository.save(admin);
            }
        };
    }
}
