package com.gymsuppli.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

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
    private String userId;
    private String customerName;
    private String customerEmail;
    private Double total;
    private String paymentMethod;
    private String paymentId;
    private String status; // PROCESSING | SHIPPED | DELIVERED | CANCELLED

    @Column(length = 1000)
    private String shippingAddress;

    private LocalDateTime createdAt;

    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @JoinColumn(name = "order_id")
    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();
}
