package com.gymsuppli;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.gymsuppli.dto.request.*;
import com.gymsuppli.model.*;
import com.gymsuppli.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class BackendApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private WishlistRepository wishlistRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private AddressRepository addressRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @BeforeEach
    void setUp() {
        // Clear repositories before each test
        paymentRepository.deleteAll();
        orderRepository.deleteAll();
        cartRepository.deleteAll();
        wishlistRepository.deleteAll();
        reviewRepository.deleteAll();
        addressRepository.deleteAll();
        productRepository.deleteAll();
        userRepository.deleteAll();
        categoryRepository.deleteAll();
    }

    // ==========================================
    // 1. User Registration Test
    // ==========================================
    @Test
    @DisplayName("TC-01: Verify user registration returns 200 OK and creates user")
    void testUserRegistrationSuccess() throws Exception {
        RegisterRequest request = new RegisterRequest("Test User", "testreg@gymsuppli.com", "password123", "+1234567890");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value("testreg@gymsuppli.com"))
                .andExpect(jsonPath("$.data.name").value("Test User"));

        assertTrue(userRepository.findByEmail("testreg@gymsuppli.com").isPresent());
    }

    // ==========================================
    // 2. User Login Success Test
    // ==========================================
    @Test
    @DisplayName("TC-02: Verify user authentication returns JWT token on valid credentials")
    void testUserLoginSuccess() throws Exception {
        RegisterRequest reg = new RegisterRequest("Login User", "loginuser@gymsuppli.com", "secretPass", "+1987654321");
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(reg)));

        LoginRequest loginRequest = new LoginRequest("loginuser@gymsuppli.com", "secretPass");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andExpect(jsonPath("$.data.user.email").value("loginuser@gymsuppli.com"));
    }

    // ==========================================
    // 3. User Login Invalid Credentials Test
    // ==========================================
    @Test
    @DisplayName("TC-03: Verify login fails cleanly with invalid password")
    void testUserLoginFailureInvalidCredentials() throws Exception {
        RegisterRequest reg = new RegisterRequest("Auth Test", "wrongpass@gymsuppli.com", "correctPass", "+111222333");
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(reg)));

        LoginRequest loginRequest = new LoginRequest("wrongpass@gymsuppli.com", "wrongPasswordChoice");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(result -> {
                    int status = result.getResponse().getStatus();
                    assertTrue(status >= 400 || result.getResolvedException() != null);
                });
    }

    // ==========================================
    // 4. Product Listing & Filter Test
    // ==========================================
    @Test
    @DisplayName("TC-04: Test fetching all products with category filtering")
    void testGetAllProductsAndFilterByCategory() throws Exception {
        Product p1 = Product.builder()
                .id(UUID.randomUUID().toString())
                .name("Whey Isolate Protein")
                .slug("whey-isolate-protein")
                .categorySlug("proteins")
                .categoryName("Proteins")
                .basePrice(59.99)
                .discountPrice(49.99)
                .build();
        productRepository.save(p1);

        mockMvc.perform(get("/api/products")
                        .param("category", "proteins"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].name").value("Whey Isolate Protein"));
    }

    // ==========================================
    // 5. Product CRUD Operations Test
    // ==========================================
    @Test
    @DisplayName("TC-05: Test product creation, fetching by slug, updating, and deletion")
    void testProductCrudLifecycle() throws Exception {
        String productId = UUID.randomUUID().toString();
        Product product = Product.builder()
                .id(productId)
                .name("Creatine Monohydrate")
                .slug("creatine-monohydrate")
                .basePrice(29.99)
                .status("IN_STOCK")
                .build();

        // Create
        mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(product)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.slug").value("creatine-monohydrate"));

        // Fetch by slug
        mockMvc.perform(get("/api/products/creatine-monohydrate"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Creatine Monohydrate"));

        // Update
        product.setBasePrice(34.99);
        mockMvc.perform(put("/api/products/" + productId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(product)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.basePrice").value(34.99));

        // Delete
        mockMvc.perform(delete("/api/products/" + productId))
                .andExpect(status().isOk());

        assertFalse(productRepository.findById(productId).isPresent());
    }

    // ==========================================
    // 6. Cart Add & Calculation Test
    // ==========================================
    @Test
    @DisplayName("TC-06: Test adding items to cart and verifying quantity calculation")
    void testAddToCartAndCartTotalCalculation() throws Exception {
        String userId = "user-cart-123";
        Product product = Product.builder()
                .id("prod-1")
                .name("Pre-Workout Energy")
                .slug("pre-workout-energy")
                .basePrice(39.99)
                .discountPrice(34.99)
                .build();
        productRepository.save(product);

        CartItemRequest cartReq = new CartItemRequest(userId, "prod-1", "var-1", 2);

        mockMvc.perform(post("/api/cart/add")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(cartReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items", hasSize(1)))
                .andExpect(jsonPath("$.data.items[0].quantity").value(2));

        mockMvc.perform(get("/api/cart/" + userId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.itemCount").value(2));
    }

    // ==========================================
    // 7. Cart Removal & Clear Test
    // ==========================================
    @Test
    @DisplayName("TC-07: Test removing item from cart and clearing cart")
    void testRemoveFromCartAndClearCart() throws Exception {
        String userId = "user-cart-456";
        CartItemRequest cartReq = new CartItemRequest(userId, "prod-2", "var-2", 3);
        mockMvc.perform(post("/api/cart/add")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(cartReq)));

        // Clear cart
        mockMvc.perform(delete("/api/cart/" + userId + "/clear"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items", hasSize(0)))
                .andExpect(jsonPath("$.data.itemCount").value(0));
    }

    // ==========================================
    // 8. Wishlist Toggle Test
    // ==========================================
    @Test
    @DisplayName("TC-08: Test toggling wishlist item addition and removal")
    void testToggleWishlistItem() throws Exception {
        String userId = "wishlist-user-789";
        String productId = "prod-wishlist-1";

        // Toggle Add
        mockMvc.perform(post("/api/wishlist/" + userId + "/toggle/" + productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.productIds", hasItem(productId)));

        // Toggle Remove
        mockMvc.perform(post("/api/wishlist/" + userId + "/toggle/" + productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.productIds", not(hasItem(productId))));
    }

    // ==========================================
    // 9. Order Creation Test
    // ==========================================
    @Test
    @DisplayName("TC-09: Test creating a new order with items and customer details")
    void testCreateOrder() throws Exception {
        CartItemRequest itemReq = new CartItemRequest("user-order-1", "prod-1", "var-1", 1);
        OrderRequest orderReq = new OrderRequest(
                "user-order-1",
                "Jane Doe",
                "janedoe@example.com",
                "CREDIT_CARD",
                "123 Gym Ave, Fitness City",
                49.99,
                Collections.singletonList(itemReq)
        );

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(orderReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.customerName").value("Jane Doe"))
                .andExpect(jsonPath("$.data.status").value("PROCESSING"));
    }

    // ==========================================
    // 10. Order Status Update Test
    // ==========================================
    @Test
    @DisplayName("TC-10: Test updating order status workflow")
    void testUpdateOrderStatus() throws Exception {
        Order order = Order.builder()
                .id("order-status-123")
                .userId("user-123")
                .customerName("Status Test")
                .status("PROCESSING")
                .total(99.0)
                .build();
        orderRepository.save(order);

        mockMvc.perform(put("/api/orders/order-status-123/status")
                        .param("status", "SHIPPED"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("SHIPPED"));
    }

    // ==========================================
    // 11. Order Cancellation Test
    // ==========================================
    @Test
    @DisplayName("TC-11: Test cancelling an existing order")
    void testCancelOrder() throws Exception {
        Order order = Order.builder()
                .id("order-cancel-999")
                .userId("user-cancel")
                .status("PROCESSING")
                .build();
        orderRepository.save(order);

        mockMvc.perform(post("/api/orders/order-cancel-999/cancel"))
                .andExpect(status().isOk());

        Order updated = orderRepository.findById("order-cancel-999").orElseThrow();
        assertEquals("CANCELLED", updated.getStatus());
    }

    // ==========================================
    // 12. Address Management Test
    // ==========================================
    @Test
    @DisplayName("TC-12: Test adding user address and retrieving list by userId")
    void testAddAndGetUserAddresses() throws Exception {
        AddressRequest addressReq = new AddressRequest(
                "user-addr-100", "Home", "+12345", "456 Muscle St", "Power Town", "State", "90210", "USA", true
        );

        mockMvc.perform(post("/api/addresses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(addressReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.street").value("456 Muscle St"));

        mockMvc.perform(get("/api/addresses/user/user-addr-100"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)));
    }

    // ==========================================
    // 13. Review Submission Test
    // ==========================================
    @Test
    @DisplayName("TC-13: Test submitting product review and fetching product reviews")
    void testAddAndGetProductReviews() throws Exception {
        ReviewRequest reviewReq = new ReviewRequest(
                "prod-review-5", "user-rev-1", "John Swole", "john@fit.com", 5.0, "Amazing product!", "Really helps with recovery."
        );

        mockMvc.perform(post("/api/reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reviewReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.rating").value(5.0));

        mockMvc.perform(get("/api/reviews/product/prod-review-5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].userName").value("John Swole"));
    }

    // ==========================================
    // 14. Payment Processing Test
    // ==========================================
    @Test
    @DisplayName("TC-14: Test processing payment and retrieving payment record by orderId")
    void testProcessPaymentAndFetchByOrderId() throws Exception {
        Map<String, Object> paymentReq = new HashMap<>();
        paymentReq.put("orderId", "order-pay-777");
        paymentReq.put("userId", "user-pay-1");
        paymentReq.put("amount", 120.50);
        paymentReq.put("method", "RAZORPAY");

        mockMvc.perform(post("/api/payment/process")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(paymentReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("COMPLETED"));

        mockMvc.perform(get("/api/payment/order/order-pay-777"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.amount").value(120.50));
    }

    // ==========================================
    // 15. Admin Stats Dashboard Test
    // ==========================================
    @Test
    @DisplayName("TC-15: Test fetching admin dashboard aggregate statistics")
    void testAdminDashboardStats() throws Exception {
        userRepository.save(User.builder().id("u1").email("admin1@gymsuppli.com").role("ADMIN").build());
        orderRepository.save(Order.builder().id("o1").total(150.0).status("DELIVERED").build());

        mockMvc.perform(get("/api/admin/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.totalUsers").exists())
                .andExpect(jsonPath("$.data.totalOrders").exists());
    }
}
