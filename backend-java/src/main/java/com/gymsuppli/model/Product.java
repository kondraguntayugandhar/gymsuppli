package com.gymsuppli.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {
    @Id
    private String id;
    
    private String name;
    
    @Column(unique = true)
    private String slug;
    
    private String tagline;
    
    @Column(length = 2000)
    private String description;
    
    private String categoryName;
    private String categorySlug;
    
    private Double basePrice;
    private Double discountPrice;
    
    private Double rating;
    private Integer reviewCount;
    private String badge;
    private String status;
    
    private LocalDateTime createdAt;

    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @JoinColumn(name = "product_id")
    @Builder.Default
    private List<ProductVariant> variants = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @Builder.Default
    private List<String> imageUrls = new ArrayList<>();
}
