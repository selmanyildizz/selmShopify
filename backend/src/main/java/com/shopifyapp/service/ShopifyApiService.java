package com.shopifyapp.service;

import com.shopifyapp.model.Order;
import com.shopifyapp.model.Product;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class ShopifyApiService {

    private final WebClient.Builder webClientBuilder;

    @Value("${app.shopify.store-domain}")
    private String storeDomain;

    @Value("${app.shopify.api-key}")
    private String apiKey;

    @Value("${app.shopify.api-secret}")
    private String apiSecret;

    @Value("${app.shopify.api-version}")
    private String apiVersion;

    private WebClient getAdminClient() {
        return webClientBuilder
                .baseUrl("https://" + storeDomain + "/admin/api/" + apiVersion)
                .defaultHeader("X-Shopify-Access-Token", apiSecret)
                .defaultHeader("Content-Type", "application/json")
                .build();
    }

    // ===== PRODUCTS =====

    public Mono<Map> getShopifyProducts(int limit, String pageInfo) {
        String url = "/products.json?limit=" + limit;
        if (pageInfo != null) url += "&page_info=" + pageInfo;
        return getAdminClient().get().uri(url)
                .retrieve()
                .bodyToMono(Map.class)
                .doOnError(e -> log.error("Shopify products fetch error: {}", e.getMessage()));
    }

    public Mono<Map> createShopifyProduct(Map<String, Object> productData) {
        return getAdminClient().post().uri("/products.json")
                .bodyValue(Map.of("product", productData))
                .retrieve()
                .bodyToMono(Map.class)
                .doOnError(e -> log.error("Shopify product create error: {}", e.getMessage()));
    }

    public Mono<Map> updateShopifyProduct(String shopifyProductId, Map<String, Object> productData) {
        return getAdminClient().put().uri("/products/" + shopifyProductId + ".json")
                .bodyValue(Map.of("product", productData))
                .retrieve()
                .bodyToMono(Map.class);
    }

    // ===== ORDERS =====

    public Mono<Map> getShopifyOrders(String status, int limit) {
        return getAdminClient().get()
                .uri("/orders.json?status=" + status + "&limit=" + limit)
                .retrieve()
                .bodyToMono(Map.class)
                .doOnError(e -> log.error("Shopify orders fetch error: {}", e.getMessage()));
    }

    public Mono<Map> fulfillOrder(String shopifyOrderId, Map<String, Object> fulfillmentData) {
        return getAdminClient().post()
                .uri("/orders/" + shopifyOrderId + "/fulfillments.json")
                .bodyValue(Map.of("fulfillment", fulfillmentData))
                .retrieve()
                .bodyToMono(Map.class);
    }

    // ===== SHOP INFO =====

    public Mono<Map> getShopInfo() {
        return getAdminClient().get().uri("/shop.json")
                .retrieve()
                .bodyToMono(Map.class)
                .doOnError(e -> log.error("Shopify shop info error: {}", e.getMessage()));
    }

    // ===== INVENTORY =====

    public Mono<Map> updateInventory(String inventoryItemId, String locationId, int quantity) {
        return getAdminClient().post().uri("/inventory_levels/set.json")
                .bodyValue(Map.of(
                        "location_id", locationId,
                        "inventory_item_id", inventoryItemId,
                        "available", quantity
                ))
                .retrieve()
                .bodyToMono(Map.class);
    }

    // ===== GRAPHQL STOREFRONT =====

    public Mono<Map> storefrontGraphQL(String query) {
        return webClientBuilder
                .baseUrl("https://" + storeDomain + "/api/" + apiVersion + "/graphql.json")
                .defaultHeader("X-Shopify-Storefront-Access-Token", apiKey)
                .defaultHeader("Content-Type", "application/json")
                .build()
                .post()
                .bodyValue(Map.of("query", query))
                .retrieve()
                .bodyToMono(Map.class);
    }
}
