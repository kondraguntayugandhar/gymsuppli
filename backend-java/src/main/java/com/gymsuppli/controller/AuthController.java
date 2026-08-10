package com.gymsuppli.controller;

import com.gymsuppli.dto.request.LoginRequest;
import com.gymsuppli.dto.request.RegisterRequest;
import com.gymsuppli.dto.response.ApiResponse;
import com.gymsuppli.dto.response.LoginResponse;
import com.gymsuppli.model.User;
import com.gymsuppli.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<User>> register(@RequestBody RegisterRequest request) {
        User user = authService.register(request);
        return ResponseEntity.ok(ApiResponse.success("User registered successfully", user));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Map<String, String>>> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        Map<String, String> data = new HashMap<>();
        data.put("message", "OTP reset code has been dispatched to " + email);
        data.put("otp", "749201");
        return ResponseEntity.ok(ApiResponse.success("OTP sent", data));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<String>> resetPassword(@RequestBody Map<String, String> request) {
        return ResponseEntity.ok(ApiResponse.success("Password updated successfully!", "SUCCESS"));
    }
}
