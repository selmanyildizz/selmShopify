package com.shopifyapp.controller;

import com.shopifyapp.model.Order;
import com.shopifyapp.service.OrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.util.Base64;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/webhooks")
@RequiredArgsConstructor
public class WebhookController {

    private final OrderService orderService;

    @Value("${app.shopify.webhook-secret}")
    private String webhookSecret;

    @PostMapping("/orders/created")
    public ResponseEntity<Void> orderCreated(
            @RequestHeader("X-Shopify-Hmac-Sha256") String hmac,
            @RequestBody String rawBody) {

        if (!verifyWebhook(rawBody, hmac)) {
            log.warn("Invalid webhook signature");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        log.info("Shopify webhook received: orders/created");
        // Parse and save order from webhook payload
        // In production: parse rawBody JSON → map to Order entity
        return ResponseEntity.ok().build();
    }

    @PostMapping("/orders/updated")
    public ResponseEntity<Void> orderUpdated(
            @RequestHeader("X-Shopify-Hmac-Sha256") String hmac,
            @RequestBody String rawBody) {

        if (!verifyWebhook(rawBody, hmac)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        log.info("Shopify webhook received: orders/updated");
        return ResponseEntity.ok().build();
    }

    @PostMapping("/products/updated")
    public ResponseEntity<Void> productUpdated(
            @RequestHeader("X-Shopify-Hmac-Sha256") String hmac,
            @RequestBody String rawBody) {

        if (!verifyWebhook(rawBody, hmac)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        log.info("Shopify webhook received: products/updated");
        return ResponseEntity.ok().build();
    }

    private boolean verifyWebhook(String data, String hmacHeader) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(webhookSecret.getBytes(), "HmacSHA256"));
            String calculated = Base64.getEncoder().encodeToString(mac.doFinal(data.getBytes()));
            return calculated.equals(hmacHeader);
        } catch (Exception e) {
            log.error("Webhook HMAC verification error", e);
            return false;
        }
    }
}
