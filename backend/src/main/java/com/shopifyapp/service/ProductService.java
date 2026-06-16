package com.shopifyapp.service;

import com.shopifyapp.dto.ProductDto;
import com.shopifyapp.model.Product;
import com.shopifyapp.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    @Cacheable(value = "products", key = "#pageable")
    public Page<ProductDto.Response> getAllProducts(Pageable pageable) {
        return productRepository.findAll(pageable).map(this::toResponse);
    }

    public ProductDto.Response getById(Long id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found: " + id));
        return toResponse(p);
    }

    public Page<ProductDto.Response> searchProducts(String query, Pageable pageable) {
        return productRepository.searchProducts(query, pageable).map(this::toResponse);
    }

    public Page<ProductDto.Response> getByStatus(Product.ProductStatus status, Pageable pageable) {
        return productRepository.findByStatus(status, pageable).map(this::toResponse);
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public ProductDto.Response create(ProductDto.Request request) {
        Product product = Product.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .price(request.getPrice())
                .compareAtPrice(request.getCompareAtPrice())
                .vendor(request.getVendor())
                .productType(request.getProductType())
                .seoTitle(request.getSeoTitle())
                .seoDescription(request.getSeoDescription())
                .metaKeywords(request.getMetaKeywords())
                .stockQuantity(request.getStockQuantity() != null ? request.getStockQuantity() : 0)
                .imageUrl(request.getImageUrl())
                .status(request.getStatus() != null ? request.getStatus() : Product.ProductStatus.ACTIVE)
                .build();
        return toResponse(productRepository.save(product));
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public ProductDto.Response update(Long id, ProductDto.Request request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found: " + id));
        product.setTitle(request.getTitle());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setCompareAtPrice(request.getCompareAtPrice());
        product.setVendor(request.getVendor());
        product.setProductType(request.getProductType());
        product.setSeoTitle(request.getSeoTitle());
        product.setSeoDescription(request.getSeoDescription());
        product.setMetaKeywords(request.getMetaKeywords());
        product.setStockQuantity(request.getStockQuantity());
        product.setImageUrl(request.getImageUrl());
        if (request.getStatus() != null) product.setStatus(request.getStatus());
        return toResponse(productRepository.save(product));
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public void delete(Long id) {
        if (!productRepository.existsById(id)) throw new RuntimeException("Product not found: " + id);
        productRepository.deleteById(id);
    }

    public List<ProductDto.Response> getLowStockProducts(int threshold) {
        return productRepository.findLowStockProducts(threshold)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public long countMissingSeo() {
        return productRepository.countProductsMissingSeo();
    }

    // --- Mapper ---
    private ProductDto.Response toResponse(Product p) {
        int seoScore = calculateSeoScore(p);
        return ProductDto.Response.builder()
                .id(p.getId())
                .title(p.getTitle())
                .description(p.getDescription())
                .price(p.getPrice())
                .compareAtPrice(p.getCompareAtPrice())
                .vendor(p.getVendor())
                .productType(p.getProductType())
                .shopifyProductId(p.getShopifyProductId())
                .shopifyHandle(p.getShopifyHandle())
                .seoTitle(p.getSeoTitle())
                .seoDescription(p.getSeoDescription())
                .metaKeywords(p.getMetaKeywords())
                .status(p.getStatus())
                .stockQuantity(p.getStockQuantity())
                .imageUrl(p.getImageUrl())
                .createdAt(p.getCreatedAt())
                .updatedAt(p.getUpdatedAt())
                .hasSeoTitle(p.getSeoTitle() != null && !p.getSeoTitle().isBlank())
                .hasSeoDescription(p.getSeoDescription() != null && !p.getSeoDescription().isBlank())
                .seoScore(seoScore)
                .build();
    }

    private int calculateSeoScore(Product p) {
        int score = 0;
        if (p.getSeoTitle() != null && !p.getSeoTitle().isBlank()) score += 30;
        if (p.getSeoDescription() != null && !p.getSeoDescription().isBlank()) score += 30;
        if (p.getMetaKeywords() != null && !p.getMetaKeywords().isBlank()) score += 20;
        if (p.getDescription() != null && p.getDescription().length() > 100) score += 10;
        if (p.getImageUrl() != null && !p.getImageUrl().isBlank()) score += 10;
        return score;
    }
}
