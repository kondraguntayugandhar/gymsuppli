package com.gymsuppli.controller;

import com.gymsuppli.dto.request.ReviewRequest;
import com.gymsuppli.dto.response.ApiResponse;
import com.gymsuppli.model.Review;
import com.gymsuppli.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "*")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @GetMapping("/product/{productId}")
    public ResponseEntity<ApiResponse<List<Review>>> getReviewsByProduct(@PathVariable String productId) {
        List<Review> reviews = reviewService.getReviewsByProduct(productId);
        return ResponseEntity.ok(ApiResponse.success(reviews));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Review>> addReview(@RequestBody ReviewRequest request) {
        Review review = reviewService.addReview(request);
        return ResponseEntity.ok(ApiResponse.success("Review submitted", review));
    }
}
