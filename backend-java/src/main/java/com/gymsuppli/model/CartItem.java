package com.gymsuppli.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "cart_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartItem {
    @Id
    private String id;

    private String productId;
    private String productName;
    private String variantId;
    private String variantWeight;
    private String variantFlavour;
    private Double unitPrice;
    private Integer quantity;
    private String imageUrl;
}
