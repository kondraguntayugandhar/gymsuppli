package com.gymsuppli.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "product_variants")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductVariant {
    @Id
    private String id;
    
    private String weight;
    private String flavour;
    private String sku;
    private Double price;
    private Double discountPrice;
    private Integer stock;
}
