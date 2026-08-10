package com.gymsuppli.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderRequest {
    private String userId;
    private String customerName;
    private String customerEmail;
    private String paymentMethod;
    private String shippingAddress;
    private Double total;
    private List<CartItemRequest> items;
}
