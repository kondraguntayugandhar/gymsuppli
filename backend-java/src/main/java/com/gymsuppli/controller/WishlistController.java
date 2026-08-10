package com.gymsuppli.controller;

import com.gymsuppli.dto.response.ApiResponse;
import com.gymsuppli.model.Wishlist;
import com.gymsuppli.service.WishlistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/wishlist")
@CrossOrigin(origins = "*")
public class WishlistController {

    @Autowired
    private WishlistService wishlistService;

    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<Wishlist>> getWishlist(@PathVariable String userId) {
        Wishlist wishlist = wishlistService.getWishlistByUserId(userId);
        return ResponseEntity.ok(ApiResponse.success(wishlist));
    }

    @PostMapping("/{userId}/toggle/{productId}")
    public ResponseEntity<ApiResponse<Wishlist>> toggleWishlist(@PathVariable String userId, @PathVariable String productId) {
        Wishlist wishlist = wishlistService.toggleWishlistItem(userId, productId);
        return ResponseEntity.ok(ApiResponse.success("Wishlist updated", wishlist));
    }
}
