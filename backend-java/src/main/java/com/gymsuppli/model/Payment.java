package com.gymsuppli.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Payment {
    @Id
    private String id;

    private String orderId;
    private String userId;
    private String paymentMethod; // RAZORPAY | COD | UPI | CARD
    private String transactionId;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;
    private Double amount;
    private String currency;
    private String status; // PENDING | COMPLETED | FAILED | REFUNDED
    private LocalDateTime createdAt;
}
