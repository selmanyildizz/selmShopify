package com.shopifyapp.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
public class DashboardDto {
    private BigDecimal totalRevenue;
    private BigDecimal revenueChangePercent;
    private long totalOrders;
    private long orderChangePercent;
    private int seoScore;
    private int seoScoreChange;
    private int organicTraffic;
    private int trafficChangePercent;
    private int activeProducts;
    private int lowStockProducts;
    private int crawlErrors;
    private List<RevenuePoint> revenueChart;
    private List<RecentOrder> recentOrders;

    @Data @Builder
    public static class RevenuePoint {
        private String month;
        private BigDecimal revenue;
        private long orders;
    }

    @Data @Builder
    public static class RecentOrder {
        private String orderNumber;
        private String customerName;
        private BigDecimal totalPrice;
        private String status;
        private String createdAt;
    }
}
