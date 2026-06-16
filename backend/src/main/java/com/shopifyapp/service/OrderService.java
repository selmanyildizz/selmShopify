package com.shopifyapp.service;

import com.shopifyapp.model.Order;
import com.shopifyapp.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;

    public Page<Order> getAllOrders(Pageable pageable) {
        return orderRepository.findAll(pageable);
    }

    public Order getById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found: " + id));
    }

    public Page<Order> getByStatus(Order.OrderStatus status, Pageable pageable) {
        return orderRepository.findByStatus(status, pageable);
    }

    public List<Order> getRecentOrders() {
        return orderRepository.findTop10ByOrderByCreatedAtDesc();
    }

    @Transactional
    public Order updateStatus(Long id, Order.OrderStatus status) {
        Order order = getById(id);
        order.setStatus(status);
        return orderRepository.save(order);
    }

    @Transactional
    public Order createFromWebhook(Order order) {
        return orderRepository.findByShopifyOrderId(order.getShopifyOrderId())
                .orElseGet(() -> orderRepository.save(order));
    }

    public BigDecimal getRevenue(LocalDateTime from, LocalDateTime to) {
        return orderRepository.sumRevenueByDateRange(from, to);
    }

    public long countOrders(LocalDateTime from, LocalDateTime to) {
        return orderRepository.countByDateRange(from, to);
    }
}
