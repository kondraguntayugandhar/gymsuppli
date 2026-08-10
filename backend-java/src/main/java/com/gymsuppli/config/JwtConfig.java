package com.gymsuppli.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Configuration
@Getter
@Setter
public class JwtConfig {

    @Value("${jwt.secret:GymSuppliSecretJwtSigningKeyForProductionSecurityToken2026}")
    private String secret;

    @Value("${jwt.expiration-ms:86400000}") // 24 hours
    private long expirationMs;
}
