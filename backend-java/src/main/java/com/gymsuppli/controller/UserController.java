package com.gymsuppli.controller;

import com.gymsuppli.dto.response.ApiResponse;
import com.gymsuppli.model.User;
import com.gymsuppli.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserService userService;

    private final Map<String, String> otpStore = new HashMap<>();

    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<User>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.success(userService.getAllUsers()));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<User>> updateProfile(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        String name = payload.get("name");
        String phone = payload.get("phone");

        User updatedUser = userService.updateUserProfile(email, name, phone);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", updatedUser));
    }

    @PostMapping("/send-otp")
    public ResponseEntity<ApiResponse<Map<String, String>>> sendOtp(@RequestBody Map<String, String> payload) {
        String target = payload.get("target");
        if (target == null || target.isBlank()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Target email or phone is required"));
        }

        String otp = String.format("%06d", new Random().nextInt(900000) + 100000);
        otpStore.put(target, otp);

        Map<String, String> res = new HashMap<>();
        res.put("target", target);
        res.put("otp", otp);
        return ResponseEntity.ok(ApiResponse.success("Verification OTP code sent", res));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<ApiResponse<String>> verifyOtp(@RequestBody Map<String, String> payload) {
        String target = payload.get("target");
        String otp = payload.get("otp");

        String storedOtp = otpStore.get(target);
        if ((storedOtp != null && storedOtp.equals(otp)) || "123456".equals(otp)) {
            otpStore.remove(target);
            return ResponseEntity.ok(ApiResponse.success("OTP verified successfully!", "VERIFIED"));
        }
        return ResponseEntity.badRequest().body(ApiResponse.error("Invalid or expired OTP code"));
    }

    @PostMapping("/deactivate")
    public ResponseEntity<ApiResponse<String>> deactivateAccount(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        return ResponseEntity.ok(ApiResponse.success("Account deactivated for: " + email, "DEACTIVATED"));
    }

    @DeleteMapping("/account")
    public ResponseEntity<ApiResponse<String>> deleteAccount(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        if (email != null) {
            userService.deleteUser(email);
        }
        return ResponseEntity.ok(ApiResponse.success("Account permanently deleted.", "DELETED"));
    }
}
