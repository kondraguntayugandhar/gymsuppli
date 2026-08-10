package com.gymsuppli.service;

import com.gymsuppli.model.Payment;
import com.gymsuppli.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    public Payment processPayment(String orderId, String userId, Double amount, String method) {
        Payment payment = Payment.builder()
                .id("pay-" + System.currentTimeMillis())
                .orderId(orderId)
                .userId(userId)
                .amount(amount)
                .paymentMethod(method != null ? method : "RAZORPAY")
                .currency("INR")
                .status("COMPLETED")
                .transactionId("txn_" + UUID.randomUUID().toString().substring(0, 12))
                .createdAt(LocalDateTime.now())
                .build();

        return paymentRepository.save(payment);
    }

    public Payment getPaymentByOrderId(String orderId) {
        return paymentRepository.findByOrderId(orderId).orElse(null);
    }

    public List<Payment> getPaymentsByUserId(String userId) {
        return paymentRepository.findByUserId(userId);
    }
}
