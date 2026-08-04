package com.gymsuppli.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {
    @Id
    private String id;
    
    private String orderNumber;
    private String customerName;
    private String customerEmail;
    private Double total;
    private String paymentMethod;
    private String status; // PROCESSING | SHIPPED | DELIVERED | CANCELLED
    private LocalDateTime createdAt;
}
