package com.shopifyapp.dto;

import com.shopifyapp.model.Order;
import com.shopifyapp.model.Product;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Data;
import lombok.Builder;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class ProductDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotBlank private String title;
        private String description;
        @Positive private BigDecimal price;
        private BigDecimal compareAtPrice;
        private String vendor;
        private String productType;
        private String seoTitle;
        private String seoDescription;
        private String metaKeywords;
        private Integer stockQuantity;
        private String imageUrl;
        private Product.ProductStatus status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private String title;
        private String description;
        private BigDecimal price;
        private BigDecimal compareAtPrice;
        private String vendor;
        private String productType;
        private String shopifyProductId;
        private String shopifyHandle;
        private String seoTitle;
        private String seoDescription;
        private String metaKeywords;
        private Product.ProductStatus status;
        private Integer stockQuantity;
        private String imageUrl;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        // SEO health
        private boolean hasSeoTitle;
        private boolean hasSeoDescription;
        private int seoScore;
    }
}
