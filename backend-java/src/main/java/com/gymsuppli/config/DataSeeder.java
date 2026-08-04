package com.gymsuppli.config;

import com.gymsuppli.model.*;
import com.gymsuppli.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {
            System.out.println("🌱 Seeding Java Spring Boot Database with complete user and order details...");

            // Seed COMPLETE Customer User Record: Rahul Sharma
            userRepository.save(User.builder()
                    .id("u-1")
                    .name("Rahul Sharma")
                    .email("rahul.sharma@example.com")
                    .passwordHash("$2b$10$e.password123hash")
                    .role("CUSTOMER")
                    .phone("+91 98765 43210")
                    .createdAt(LocalDateTime.now())
                    .build());

            // Seed Admin User
            userRepository.save(User.builder()
                    .id("u-admin")
                    .name("Yugandhar Admin")
                    .email("yugandhar@gymsuppli.com")
                    .passwordHash("GymSuppli@2026Secure")
                    .role("ADMIN")
                    .phone("+91 90000 00000")
                    .createdAt(LocalDateTime.now())
                    .build());

            // Seed Products
            ProductVariant v1 = ProductVariant.builder()
                    .id("v-1-1")
                    .weight("250g (50 Servings)")
                    .flavour("Unflavoured")
                    .sku("CRM-250-UNF")
                    .price(1499.0)
                    .discountPrice(1199.0)
                    .stock(50)
                    .build();

            ProductVariant v2 = ProductVariant.builder()
                    .id("v-1-2")
                    .weight("250g (50 Servings)")
                    .flavour("Fruit Punch")
                    .sku("CRM-250-FP")
                    .price(1599.0)
                    .discountPrice(1299.0)
                    .stock(30)
                    .build();

            productRepository.save(Product.builder()
                    .id("prod-1")
                    .name("Pure Micronized Creatine Monohydrate")
                    .slug("pure-micronized-creatine-monohydrate")
                    .tagline("Ultra-Pure 200 Mesh Powder for Maximum Strength")
                    .description("HPLC-tested ultra fine creatine powder for fast absorption without stomach bloating.")
                    .categoryName("Creatine")
                    .categorySlug("creatine")
                    .basePrice(1499.0)
                    .discountPrice(1199.0)
                    .rating(4.9)
                    .reviewCount(342)
                    .badge("Best Seller")
                    .status("ACTIVE")
                    .createdAt(LocalDateTime.now())
                    .variants(List.of(v1, v2))
                    .imageUrls(List.of("/images/creatine.jpg", "/images/creatine_blue_rasp.jpg"))
                    .build());

            // Seed Orders for Rahul Sharma
            orderRepository.save(Order.builder()
                    .id("GS-894120")
                    .orderNumber("GS-894120")
                    .customerName("Rahul Sharma")
                    .customerEmail("rahul.sharma@example.com")
                    .total(3198.0)
                    .paymentMethod("RAZORPAY")
                    .status("DELIVERED")
                    .createdAt(LocalDateTime.now())
                    .build());

            orderRepository.save(Order.builder()
                    .id("GS-731952")
                    .orderNumber("GS-731952")
                    .customerName("Rahul Sharma")
                    .customerEmail("rahul.sharma@example.com")
                    .total(3499.0)
                    .paymentMethod("RAZORPAY")
                    .status("SHIPPED")
                    .createdAt(LocalDateTime.now())
                    .build());

            System.out.println("✅ Java Spring Boot Database Seeding Complete!");
        }
    }
}
