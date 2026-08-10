package com.gymsuppli.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "categories")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Category {
    @Id
    private String id;

    private String name;

    @Column(unique = true)
    private String slug;

    @Column(length = 1000)
    private String description;

    private String imageUrl;

    private Integer productCount;

    private LocalDateTime createdAt;
}
