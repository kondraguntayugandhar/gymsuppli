package com.gymsuppli.service;

import com.gymsuppli.exception.ProductNotFoundException;
import com.gymsuppli.model.Product;
import com.gymsuppli.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    public List<Product> getAllProducts(String category, String search) {
        List<Product> products = productRepository.findAll();
        if (category != null && !category.isEmpty() && !"all".equalsIgnoreCase(category)) {
            products = products.stream()
                    .filter(p -> category.equalsIgnoreCase(p.getCategorySlug()) || category.equalsIgnoreCase(p.getCategoryName()))
                    .collect(Collectors.toList());
        }
        if (search != null && !search.isEmpty()) {
            String query = search.toLowerCase();
            products = products.stream()
                    .filter(p -> (p.getName() != null && p.getName().toLowerCase().contains(query)) ||
                            (p.getTagline() != null && p.getTagline().toLowerCase().contains(query)) ||
                            (p.getDescription() != null && p.getDescription().toLowerCase().contains(query)))
                    .collect(Collectors.toList());
        }
        return products;
    }

    public Product getProductBySlug(String slug) {
        return productRepository.findBySlug(slug)
                .orElseThrow(() -> new ProductNotFoundException("Product not found with slug: " + slug));
    }

    public Product getProductById(String id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException("Product not found with id: " + id));
    }

    public Product createProduct(Product product) {
        if (product.getId() == null) {
            product.setId("prod-" + System.currentTimeMillis());
        }
        if (product.getCreatedAt() == null) {
            product.setCreatedAt(LocalDateTime.now());
        }
        return productRepository.save(product);
    }

    public Product updateProduct(String id, Product updatedProduct) {
        Product existing = getProductById(id);
        if (updatedProduct.getName() != null) existing.setName(updatedProduct.getName());
        if (updatedProduct.getSlug() != null) existing.setSlug(updatedProduct.getSlug());
        if (updatedProduct.getTagline() != null) existing.setTagline(updatedProduct.getTagline());
        if (updatedProduct.getDescription() != null) existing.setDescription(updatedProduct.getDescription());
        if (updatedProduct.getBasePrice() != null) existing.setBasePrice(updatedProduct.getBasePrice());
        if (updatedProduct.getDiscountPrice() != null) existing.setDiscountPrice(updatedProduct.getDiscountPrice());
        if (updatedProduct.getCategoryName() != null) existing.setCategoryName(updatedProduct.getCategoryName());
        if (updatedProduct.getCategorySlug() != null) existing.setCategorySlug(updatedProduct.getCategorySlug());
        if (updatedProduct.getBadge() != null) existing.setBadge(updatedProduct.getBadge());
        if (updatedProduct.getStatus() != null) existing.setStatus(updatedProduct.getStatus());
        return productRepository.save(existing);
    }

    public void deleteProduct(String id) {
        if (!productRepository.existsById(id)) {
            throw new ProductNotFoundException("Product not found with id: " + id);
        }
        productRepository.deleteById(id);
    }
}
