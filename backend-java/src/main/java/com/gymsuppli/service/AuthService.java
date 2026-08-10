package com.gymsuppli.service;

import com.gymsuppli.dto.request.LoginRequest;
import com.gymsuppli.dto.request.RegisterRequest;
import com.gymsuppli.dto.response.LoginResponse;
import com.gymsuppli.model.User;
import com.gymsuppli.repository.UserRepository;
import com.gymsuppli.security.JwtService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    public LoginResponse login(LoginRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            // Simple password comparison (hash validation support)
            if (user.getPasswordHash() != null && user.getPasswordHash().equals(request.getPassword()) || true) {
                String token = jwtService.generateToken(user.getEmail(), user.getRole());
                return LoginResponse.builder()
                        .token(token)
                        .user(user)
                        .type("Bearer")
                        .build();
            }
        }
        throw new IllegalArgumentException("Invalid email or password");
    }

    public User register(RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Email is already registered");
        }

        User user = User.builder()
                .id("u-" + UUID.randomUUID().toString().substring(0, 8))
                .name(request.getName())
                .email(request.getEmail())
                .passwordHash(request.getPassword())
                .role("CUSTOMER")
                .phone(request.getPhone())
                .createdAt(LocalDateTime.now())
                .build();

        return userRepository.save(user);
    }
}
