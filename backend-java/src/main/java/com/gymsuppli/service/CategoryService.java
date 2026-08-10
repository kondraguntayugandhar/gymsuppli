package com.gymsuppli.service;

import com.gymsuppli.exception.ResourceNotFoundException;
import com.gymsuppli.model.Category;
import com.gymsuppli.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public Category getCategoryBySlug(String slug) {
        return categoryRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with slug: " + slug));
    }

    public Category createCategory(Category category) {
        if (category.getId() == null) {
            category.setId("cat-" + System.currentTimeMillis());
        }
        category.setCreatedAt(LocalDateTime.now());
        return categoryRepository.save(category);
    }
}
