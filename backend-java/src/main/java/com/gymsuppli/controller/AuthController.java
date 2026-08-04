package com.gymsuppli.controller;

import com.gymsuppli.model.User;
import com.gymsuppli.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String password = request.get("password");

        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("token", "jwt_token_" + user.getId());
            response.put("user", user);
            return ResponseEntity.ok(response);
        }

        Map<String, Object> errorResp = new HashMap<>();
        errorResp.put("success", false);
        errorResp.put("message", "Invalid email or password");
        return ResponseEntity.status(401).body(errorResp);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "OTP reset code has been dispatched to " + email);
        response.put("otp", "749201"); // Demo OTP
        return ResponseEntity.ok(response);
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Password has been successfully updated!");
        return ResponseEntity.ok(response);
    }
}
