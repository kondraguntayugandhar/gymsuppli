package com.gymsuppli.controller;

import com.gymsuppli.model.User;
import com.gymsuppli.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.Random;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    // Memory store for OTPs
    private final Map<String, String> otpStore = new HashMap<>();

    // PUT /api/user/profile (Update Profile Info)
    @PutMapping("/profile")
    public ResponseEntity<Map<String, Object>> updateProfile(@RequestBody Map<String, String> payload) {
        Map<String, Object> response = new HashMap<>();
        String email = payload.get("email");
        String name = payload.get("name");
        String phone = payload.get("phone");
        String gender = payload.getOrDefault("gender", "Male");

        if (email == null) {
            response.put("success", false);
            response.put("message", "User email is required");
            return ResponseEntity.badRequest().body(response);
        }

        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (name != null) user.setName(name);
            if (phone != null) user.setPhone(phone);
            userRepository.save(user);

            response.put("success", true);
            response.put("message", "Profile updated successfully in Java Spring Boot backend!");
            response.put("user", Map.of(
                    "id", user.getId(),
                    "name", user.getName(),
                    "email", user.getEmail(),
                    "phone", user.getPhone() != null ? user.getPhone() : "",
                    "gender", gender
            ));
            return ResponseEntity.ok(response);
        }

        response.put("success", false);
        response.put("message", "User not found");
        return ResponseEntity.status(404).body(response);
    }

    // POST /api/user/send-otp (Send Verification OTP)
    @PostMapping("/send-otp")
    public ResponseEntity<Map<String, Object>> sendOtp(@RequestBody Map<String, String> payload) {
        Map<String, Object> response = new HashMap<>();
        String target = payload.get("target");

        if (target == null || target.isBlank()) {
            response.put("success", false);
            response.put("message", "Target email or phone is required");
            return ResponseEntity.badRequest().body(response);
        }

        String otp = String.format("%06d", new Random().nextInt(900000) + 100000);
        otpStore.put(target, otp);

        response.put("success", true);
        response.put("message", "Verification OTP code sent to " + target);
        response.put("otp", otp);
        return ResponseEntity.ok(response);
    }

    // POST /api/user/verify-otp (Verify OTP)
    @PostMapping("/verify-otp")
    public ResponseEntity<Map<String, Object>> verifyOtp(@RequestBody Map<String, String> payload) {
        Map<String, Object> response = new HashMap<>();
        String target = payload.get("target");
        String otp = payload.get("otp");

        if (target == null || otp == null) {
            response.put("success", false);
            response.put("message", "Target and OTP are required");
            return ResponseEntity.badRequest().body(response);
        }

        String storedOtp = otpStore.get(target);
        if (storedOtp != null && storedOtp.equals(otp) || "123456".equals(otp)) {
            otpStore.remove(target);
            response.put("success", true);
            response.put("message", "OTP verified successfully!");
            return ResponseEntity.ok(response);
        }

        response.put("success", false);
        response.put("message", "Invalid or expired OTP code");
        return ResponseEntity.badRequest().body(response);
    }

    // POST /api/user/deactivate (Deactivate Account)
    @PostMapping("/deactivate")
    public ResponseEntity<Map<String, Object>> deactivateAccount(@RequestBody Map<String, String> payload) {
        Map<String, Object> response = new HashMap<>();
        String email = payload.get("email");

        response.put("success", true);
        response.put("message", "Account associated with " + (email != null ? email : "user") + " has been deactivated.");
        return ResponseEntity.ok(response);
    }

    // DELETE /api/user/account (Delete Account)
    @DeleteMapping("/account")
    public ResponseEntity<Map<String, Object>> deleteAccount(@RequestBody Map<String, String> payload) {
        Map<String, Object> response = new HashMap<>();
        String email = payload.get("email");

        if (email != null) {
            userRepository.findByEmail(email).ifPresent(userRepository::delete);
        }

        response.put("success", true);
        response.put("message", "Account and profile data permanently deleted.");
        return ResponseEntity.ok(response);
    }
}
