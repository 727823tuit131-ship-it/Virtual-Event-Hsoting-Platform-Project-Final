package com.examly.springapp.service;

import com.examly.springapp.model.User;
import com.examly.springapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.FORBIDDEN;
import static org.springframework.http.HttpStatus.UNAUTHORIZED;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    public User register(User user) {
        String email = normalizeEmail(user.getEmail());
        String role = normalizeRole(user.getRole());

        if (user.getName() == null || user.getName().isBlank()) {
            throw new ResponseStatusException(BAD_REQUEST, "Name is required");
        }
        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(BAD_REQUEST, "Email is required");
        }
        if (user.getPassword() == null || user.getPassword().length() < 4) {
            throw new ResponseStatusException(BAD_REQUEST, "Password must be at least 4 characters");
        }
        if (!"USER".equals(role) && !"HOST".equals(role)) {
            throw new ResponseStatusException(BAD_REQUEST, "Role must be USER or HOST");
        }
        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(BAD_REQUEST, "Email already exists");
        }

        user.setEmail(email);
        user.setRole(role);
        return userRepository.save(user);
    }

    public User login(String email, String password) {
        User user = userRepository.findByEmail(normalizeEmail(email))
                .orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED, "Invalid email or password"));

        if (!user.getPassword().equals(password)) {
            throw new ResponseStatusException(UNAUTHORIZED, "Invalid email or password");
        }
        return user;
    }

    public User validateSession(String email, String role) {
        if (email == null || email.isBlank() || role == null || role.isBlank()) {
            throw new ResponseStatusException(UNAUTHORIZED, "Missing authentication headers");
        }

        User user = userRepository.findByEmail(normalizeEmail(email))
                .orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED, "User not found"));

        if (!user.getRole().equals(normalizeRole(role))) {
            throw new ResponseStatusException(UNAUTHORIZED, "Role validation failed");
        }

        return user;
    }

    public void requireRole(User user, String... allowedRoles) {
        for (String allowedRole : allowedRoles) {
            if (user.getRole().equals(allowedRole)) {
                return;
            }
        }
        throw new ResponseStatusException(FORBIDDEN, "You do not have access to this action");
    }

    private String normalizeEmail(String email) {
        return email == null ? null : email.trim().toLowerCase(Locale.ROOT);
    }

    private String normalizeRole(String role) {
        return role == null ? null : role.trim().toUpperCase(Locale.ROOT);
    }
}
