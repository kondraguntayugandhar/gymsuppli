package com.gymsuppli.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {
    @Id
    private String id;
    
    private String name;
    
    @Column(unique = true)
    private String email;
    
    private String passwordHash;
    private String role; // CUSTOMER | ADMIN
    private String phone;
    private LocalDateTime createdAt;
}
