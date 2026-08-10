package com.gymsuppli.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReviewRequest {
    private String productId;
    private String userId;
    private String userName;
    private String userEmail;
    private Double rating;
    private String title;
    private String comment;
}
