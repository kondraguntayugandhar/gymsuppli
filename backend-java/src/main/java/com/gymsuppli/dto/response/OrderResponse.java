package com.gymsuppli.dto.response;

import com.gymsuppli.model.Order;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponse {
    private List<Order> orders;
    private long totalOrders;
}
