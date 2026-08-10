package com.gymsuppli.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "wishlists")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Wishlist {
    @Id
    private String id;

    @Column(unique = true)
    private String userId;

    @ElementCollection(fetch = FetchType.EAGER)
    @Builder.Default
    private List<String> productIds = new ArrayList<>();

    private LocalDateTime updatedAt;
}
