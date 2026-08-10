package com.gymsuppli.service;

import com.gymsuppli.dto.request.ReviewRequest;
import com.gymsuppli.model.Review;
import com.gymsuppli.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    public List<Review> getReviewsByProduct(String productId) {
        return reviewRepository.findByProductId(productId);
    }

    public Review addReview(ReviewRequest request) {
        Review review = Review.builder()
                .id("rev-" + System.currentTimeMillis())
                .productId(request.getProductId())
                .userId(request.getUserId())
                .userName(request.getUserName() != null ? request.getUserName() : "Verified Buyer")
                .userEmail(request.getUserEmail())
                .rating(request.getRating() != null ? request.getRating() : 5.0)
                .title(request.getTitle())
                .comment(request.getComment())
                .verifiedPurchase(true)
                .createdAt(LocalDateTime.now())
                .build();

        return reviewRepository.save(review);
    }
}
