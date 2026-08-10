package com.gymsuppli.service;

import com.gymsuppli.model.Wishlist;
import com.gymsuppli.repository.WishlistRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;

@Service
public class WishlistService {

    @Autowired
    private WishlistRepository wishlistRepository;

    public Wishlist getWishlistByUserId(String userId) {
        return wishlistRepository.findByUserId(userId)
                .orElseGet(() -> wishlistRepository.save(Wishlist.builder()
                        .id("wish-" + System.currentTimeMillis())
                        .userId(userId)
                        .productIds(new ArrayList<>())
                        .updatedAt(LocalDateTime.now())
                        .build()));
    }

    public Wishlist toggleWishlistItem(String userId, String productId) {
        Wishlist wishlist = getWishlistByUserId(userId);
        if (wishlist.getProductIds().contains(productId)) {
            wishlist.getProductIds().remove(productId);
        } else {
            wishlist.getProductIds().add(productId);
        }
        wishlist.setUpdatedAt(LocalDateTime.now());
        return wishlistRepository.save(wishlist);
    }
}
