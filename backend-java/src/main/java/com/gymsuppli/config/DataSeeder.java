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
            System.out.println("🌱 Seeding Java Spring Boot Database with initial GymSuppli data...");

            // Seed Users
            userRepository.save(User.builder()
                    .id("u-1")
                    .name("John Athlete")
                    .email("john.athlete@example.com")
                    .passwordHash("password123")
                    .role("CUSTOMER")
                    .phone("+91 98765 43210")
                    .createdAt(LocalDateTime.now())
                    .build());

            userRepository.save(User.builder()
                    .id("u-2")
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

            // Seed Orders
            orderRepository.save(Order.builder()
                    .id("GS-732113")
                    .orderNumber("GS-732113")
                    .customerName("John Athlete")
                    .customerEmail("john.athlete@example.com")
                    .total(3998.0)
                    .paymentMethod("RAZORPAY")
                    .status("PROCESSING")
                    .createdAt(LocalDateTime.now())
                    .build());

            System.out.println("✅ Java Spring Boot Database Seeding Complete!");
        }
    }
}
