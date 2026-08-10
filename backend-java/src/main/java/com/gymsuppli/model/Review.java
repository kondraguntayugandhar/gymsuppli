package com.gymsuppli.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "reviews")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Review {
    @Id
    private String id;

    private String productId;
    private String userId;
    private String userName;
    private String userEmail;
    private Double rating;

    @Column(length = 1500)
    private String title;

    @Column(length = 2000)
    private String comment;

    private Boolean verifiedPurchase;
    private LocalDateTime createdAt;
}
