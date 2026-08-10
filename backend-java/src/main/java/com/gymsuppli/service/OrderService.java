package com.gymsuppli.service;

import com.gymsuppli.dto.request.OrderRequest;
import com.gymsuppli.exception.OrderNotFoundException;
import com.gymsuppli.model.Order;
import com.gymsuppli.model.OrderItem;
import com.gymsuppli.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Order getOrderById(String id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new OrderNotFoundException("Order not found with id: " + id));
    }

    public List<Order> getOrdersByUserEmail(String email) {
        return orderRepository.findByCustomerEmail(email);
    }

    public List<Order> getOrdersByUserId(String userId) {
        return orderRepository.findByUserId(userId);
    }

    public Order createOrder(OrderRequest request) {
        String orderNum = "GS-" + (100000 + new Random().nextInt(900000));
        String orderId = "order-" + System.currentTimeMillis();

        List<OrderItem> items = new ArrayList<>();
        if (request.getItems() != null) {
            request.getItems().forEach(itemReq -> {
                items.add(OrderItem.builder()
                        .id("oi-" + System.currentTimeMillis() + "-" + new Random().nextInt(1000))
                        .productId(itemReq.getProductId())
                        .variantId(itemReq.getVariantId())
                        .quantity(itemReq.getQuantity())
                        .unitPrice(2999.0)
                        .totalPrice(2999.0 * itemReq.getQuantity())
                        .build());
            });
        }

        Order order = Order.builder()
                .id(orderId)
                .orderNumber(orderNum)
                .userId(request.getUserId())
                .customerName(request.getCustomerName() != null ? request.getCustomerName() : "Customer")
                .customerEmail(request.getCustomerEmail())
                .total(request.getTotal() != null ? request.getTotal() : 2999.0)
                .paymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "RAZORPAY")
                .shippingAddress(request.getShippingAddress())
                .status("PROCESSING")
                .createdAt(LocalDateTime.now())
                .items(items)
                .build();

        return orderRepository.save(order);
    }

    public Order updateOrderStatus(String id, String status) {
        Order order = getOrderById(id);
        order.setStatus(status);
        return orderRepository.save(order);
    }

    public void cancelOrder(String id) {
        Order order = getOrderById(id);
        order.setStatus("CANCELLED");
        orderRepository.save(order);
    }
}
