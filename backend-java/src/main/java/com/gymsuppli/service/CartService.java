package com.gymsuppli.service;

import com.gymsuppli.dto.request.CartItemRequest;
import com.gymsuppli.dto.response.CartResponse;
import com.gymsuppli.model.Cart;
import com.gymsuppli.model.CartItem;
import com.gymsuppli.model.Product;
import com.gymsuppli.model.ProductVariant;
import com.gymsuppli.repository.CartRepository;
import com.gymsuppli.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Optional;

@Service
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private ProductRepository productRepository;

    public CartResponse getCartByUserId(String userId) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseGet(() -> createEmptyCart(userId));
        return buildCartResponse(cart);
    }

    public CartResponse addToCart(CartItemRequest request) {
        Cart cart = cartRepository.findByUserId(request.getUserId())
                .orElseGet(() -> createEmptyCart(request.getUserId()));

        Product product = productRepository.findById(request.getProductId()).orElse(null);
        String productName = product != null ? product.getName() : "Gym Product";
        String imageUrl = (product != null && !product.getImageUrls().isEmpty()) ? product.getImageUrls().get(0) : "";
        Double price = product != null ? (product.getDiscountPrice() != null ? product.getDiscountPrice() : product.getBasePrice()) : 999.0;
        String weight = "";
        String flavour = "";

        if (product != null && request.getVariantId() != null) {
            Optional<ProductVariant> variantOpt = product.getVariants().stream()
                    .filter(v -> v.getId().equals(request.getVariantId()))
                    .findFirst();
            if (variantOpt.isPresent()) {
                ProductVariant v = variantOpt.get();
                price = v.getDiscountPrice() != null ? v.getDiscountPrice() : v.getPrice();
                weight = v.getWeight();
                flavour = v.getFlavour();
            }
        }

        // Check if item exists in cart
        Optional<CartItem> existingItem = cart.getItems().stream()
                .filter(i -> i.getProductId().equals(request.getProductId()) &&
                        (request.getVariantId() == null || request.getVariantId().equals(i.getVariantId())))
                .findFirst();

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            item.setQuantity(item.getQuantity() + request.getQuantity());
        } else {
            CartItem newItem = CartItem.builder()
                    .id("ci-" + System.currentTimeMillis())
                    .productId(request.getProductId())
                    .productName(productName)
                    .variantId(request.getVariantId())
                    .variantWeight(weight)
                    .variantFlavour(flavour)
                    .unitPrice(price)
                    .quantity(request.getQuantity())
                    .imageUrl(imageUrl)
                    .build();
            cart.getItems().add(newItem);
        }

        updateCartTotals(cart);
        cartRepository.save(cart);
        return buildCartResponse(cart);
    }

    public CartResponse removeFromCart(String userId, String itemId) {
        Cart cart = cartRepository.findByUserId(userId).orElse(null);
        if (cart != null) {
            cart.getItems().removeIf(item -> item.getId().equals(itemId));
            updateCartTotals(cart);
            cartRepository.save(cart);
        }
        return getCartByUserId(userId);
    }

    public CartResponse clearCart(String userId) {
        Cart cart = cartRepository.findByUserId(userId).orElse(null);
        if (cart != null) {
            cart.getItems().clear();
            updateCartTotals(cart);
            cartRepository.save(cart);
        }
        return getCartByUserId(userId);
    }

    private Cart createEmptyCart(String userId) {
        Cart cart = Cart.builder()
                .id("cart-" + System.currentTimeMillis())
                .userId(userId)
                .items(new ArrayList<>())
                .totalAmount(0.0)
                .updatedAt(LocalDateTime.now())
                .build();
        return cartRepository.save(cart);
    }

    private void updateCartTotals(Cart cart) {
        double total = cart.getItems().stream()
                .mapToDouble(item -> item.getUnitPrice() * item.getQuantity())
                .sum();
        cart.setTotalAmount(total);
        cart.setUpdatedAt(LocalDateTime.now());
    }

    private CartResponse buildCartResponse(Cart cart) {
        int count = cart.getItems().stream().mapToInt(CartItem::getQuantity).sum();
        return CartResponse.builder()
                .cartId(cart.getId())
                .userId(cart.getUserId())
                .items(cart.getItems())
                .totalAmount(cart.getTotalAmount())
                .itemCount(count)
                .build();
    }
}
