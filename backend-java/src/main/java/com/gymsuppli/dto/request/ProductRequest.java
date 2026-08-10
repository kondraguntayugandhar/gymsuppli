package com.gymsuppli.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductRequest {
    private String name;
    private String slug;
    private String tagline;
    private String description;
    private String categoryName;
    private String categorySlug;
    private Double basePrice;
    private Double discountPrice;
    private String badge;
    private String status;
    private List<String> imageUrls;
}
