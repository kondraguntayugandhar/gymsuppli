package com.gymsuppli.controller;

import com.gymsuppli.dto.response.ApiResponse;
import com.gymsuppli.model.Payment;
import com.gymsuppli.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "*")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/process")
    public ResponseEntity<ApiResponse<Payment>> processPayment(@RequestBody Map<String, Object> payload) {
        String orderId = (String) payload.get("orderId");
        String userId = (String) payload.get("userId");
        Double amount = payload.get("amount") != null ? Double.parseDouble(payload.get("amount").toString()) : 1000.0;
        String method = (String) payload.getOrDefault("method", "RAZORPAY");

        Payment payment = paymentService.processPayment(orderId, userId, amount, method);
        return ResponseEntity.ok(ApiResponse.success("Payment processed successfully", payment));
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<ApiResponse<Payment>> getPaymentByOrder(@PathVariable String orderId) {
        Payment payment = paymentService.getPaymentByOrderId(orderId);
        return ResponseEntity.ok(ApiResponse.success(payment));
    }
}
