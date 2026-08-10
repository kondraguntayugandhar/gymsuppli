package com.gymsuppli.security;

import com.gymsuppli.config.JwtConfig;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Service
public class JwtService {

    @Autowired
    private JwtConfig jwtConfig;

    public String generateToken(String email, String role) {
        // Simple token format for standard integration without extra heavy dependencies
        long now = System.currentTimeMillis();
        return "gymsuppli_jwt_" + Base64UtilsEncode(email + ":" + role + ":" + (now + jwtConfig.getExpirationMs()));
    }

    public String getEmailFromToken(String token) {
        if (token == null || !token.startsWith("gymsuppli_jwt_")) {
            return null;
        }
        try {
            String decoded = Base64UtilsDecode(token.substring("gymsuppli_jwt_".length()));
            String[] parts = decoded.split(":");
            return parts[0];
        } catch (Exception e) {
            return null;
        }
    }

    public boolean validateToken(String token) {
        if (token == null || !token.startsWith("gymsuppli_jwt_")) {
            return false;
        }
        try {
            String decoded = Base64UtilsDecode(token.substring("gymsuppli_jwt_".length()));
            String[] parts = decoded.split(":");
            long expiry = Long.parseLong(parts[2]);
            return System.currentTimeMillis() < expiry;
        } catch (Exception e) {
            return false;
        }
    }

    private String Base64UtilsEncode(String value) {
        return java.util.Base64.getEncoder().encodeToString(value.getBytes());
    }

    private String Base64UtilsDecode(String value) {
        return new String(java.util.Base64.getDecoder().decode(value));
    }
}
