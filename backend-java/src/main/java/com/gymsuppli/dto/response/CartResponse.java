package com.gymsuppli.dto.response;

import com.gymsuppli.model.CartItem;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CartResponse {
    private String cartId;
    private String userId;
    private List<CartItem> items;
    private Double totalAmount;
    private Integer itemCount;
}
