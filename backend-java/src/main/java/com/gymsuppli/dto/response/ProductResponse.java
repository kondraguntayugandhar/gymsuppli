package com.gymsuppli.dto.response;

import com.gymsuppli.model.Product;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductResponse {
    private List<Product> products;
    private long totalElements;
    private int totalPages;
}
