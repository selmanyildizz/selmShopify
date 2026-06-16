package com.shopifyapp.service;

import com.shopifyapp.dto.DashboardDto;
import com.shopifyapp.model.Order;
import com.shopifyapp.model.SeoReport;
import com.shopifyapp.repository.OrderRepository;
import com.shopifyapp.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final SeoService seoService;

    @Cacheable(value = "dashboard", key = "'stats'")
    public DashboardDto getDashboardStats() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfMonth = now.withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
        LocalDateTime startOfLastMonth = startOfMonth.minusMonths(1);

        BigDecimal thisMonthRevenue = orderRepository.sumRevenueByDateRange(startOfMonth, now);
        BigDecimal lastMonthRevenue = orderRepository.sumRevenueByDateRange(startOfLastMonth, startOfMonth);

        long thisMonthOrders = orderRepository.countByDateRange(startOfMonth, now);
        long lastMonthOrders = orderRepository.countByDateRange(startOfLastMonth, startOfMonth);

        Optional<SeoReport> latestSeo = seoService.getLatestReport();
        int seoScore = latestSeo.map(SeoReport::getSeoScore).orElse(0);
        int organicTraffic = latestSeo.map(SeoReport::getOrganicTraffic).orElse(0);
        int crawlErrors = latestSeo.map(SeoReport::getCrawlErrors).orElse(0);

        long activeProducts = productRepository.findAll().stream()
                .filter(p -> p.getStatus().name().equals("ACTIVE")).count();
        int lowStock = productRepository.findLowStockProducts(5).size();

        // Revenue change %
        BigDecimal revenueChange = BigDecimal.ZERO;
        if (lastMonthRevenue != null && lastMonthRevenue.compareTo(BigDecimal.ZERO) > 0) {
            revenueChange = thisMonthRevenue.subtract(lastMonthRevenue)
                    .divide(lastMonthRevenue, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100));
        }

        long orderChange = lastMonthOrders > 0
                ? ((thisMonthOrders - lastMonthOrders) * 100L / lastMonthOrders) : 0;

        // Recent orders
        List<DashboardDto.RecentOrder> recentOrders = orderRepository
                .findTop10ByOrderByCreatedAtDesc().stream()
                .map(o -> DashboardDto.RecentOrder.builder()
                        .orderNumber(o.getOrderNumber())
                        .customerName(o.getCustomerName())
                        .totalPrice(o.getTotalPrice())
                        .status(o.getStatus().name())
                        .createdAt(o.getCreatedAt() != null
                                ? o.getCreatedAt().format(DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm"))
                                : "")
                        .build())
                .toList();

        // 6-month revenue chart
        List<DashboardDto.RevenuePoint> chart = new ArrayList<>();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("MMM");
        for (int i = 5; i >= 0; i--) {
            LocalDateTime monthStart = now.minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
            LocalDateTime monthEnd = monthStart.plusMonths(1);
            BigDecimal rev = orderRepository.sumRevenueByDateRange(monthStart, monthEnd);
            long cnt = orderRepository.countByDateRange(monthStart, monthEnd);
            chart.add(DashboardDto.RevenuePoint.builder()
                    .month(monthStart.format(fmt))
                    .revenue(rev != null ? rev : BigDecimal.ZERO)
                    .orders(cnt)
                    .build());
        }

        return DashboardDto.builder()
                .totalRevenue(thisMonthRevenue != null ? thisMonthRevenue : BigDecimal.ZERO)
                .revenueChangePercent(revenueChange)
                .totalOrders(thisMonthOrders)
                .orderChangePercent(orderChange)
                .seoScore(seoScore)
                .seoScoreChange(4)
                .organicTraffic(organicTraffic)
                .trafficChangePercent(31)
                .activeProducts((int) activeProducts)
                .lowStockProducts(lowStock)
                .crawlErrors(crawlErrors)
                .revenueChart(chart)
                .recentOrders(recentOrders)
                .build();
    }
}
