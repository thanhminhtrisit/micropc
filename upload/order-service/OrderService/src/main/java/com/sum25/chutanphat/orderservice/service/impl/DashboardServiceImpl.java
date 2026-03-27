package com.sum25.chutanphat.orderservice.service.impl;

import com.sum25.chutanphat.orderservice.dto.response.DashboardStatsResponse;
import com.sum25.chutanphat.orderservice.dto.response.DashboardStatsResponse.StatMetric;
import com.sum25.chutanphat.orderservice.entity.OrderStatus;
import com.sum25.chutanphat.orderservice.repository.OrderRepository;
import com.sum25.chutanphat.orderservice.service.interfaces.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.TemporalAdjusters;
import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final OrderRepository orderRepository;

    @Override
    public DashboardStatsResponse getDashboardStats() {
        LocalDateTime now = LocalDateTime.now();

        // Current month range
        LocalDateTime startOfThisMonth = now.with(TemporalAdjusters.firstDayOfMonth()).with(LocalTime.MIN);
        LocalDateTime endOfThisMonth = now.with(TemporalAdjusters.lastDayOfMonth()).with(LocalTime.MAX);

        // Previous month range
        LocalDateTime startOfLastMonth = startOfThisMonth.minusMonths(1);
        LocalDateTime endOfLastMonth = startOfThisMonth.minusDays(1).with(LocalTime.MAX);

        // Today range
        LocalDateTime startOfToday = now.with(LocalTime.MIN);
        LocalDateTime endOfToday = now.with(LocalTime.MAX);

        // Calculate Total Orders
        long ordersThisMonth = orderRepository.countOrdersInDateRange(startOfThisMonth, endOfThisMonth);
        long ordersLastMonth = orderRepository.countOrdersInDateRange(startOfLastMonth, endOfLastMonth);
        double ordersChange = calculatePercentageRate(ordersThisMonth, ordersLastMonth);

        // Calculate Total Revenue
        List<OrderStatus> revenueStatuses = Arrays.asList(OrderStatus.PAID, OrderStatus.DELIVERED);
        BigDecimal revenueThisMonth = orderRepository.sumRevenueInDateRange(revenueStatuses, startOfThisMonth, endOfThisMonth);
        BigDecimal revenueLastMonth = orderRepository.sumRevenueInDateRange(revenueStatuses, startOfLastMonth, endOfLastMonth);
        double revenueChange = calculatePercentageRate(revenueThisMonth.doubleValue(), revenueLastMonth.doubleValue());

        // Calculate Pending & Processing
        long pendingAndProcessing = orderRepository.countOrdersByStatuses(Arrays.asList(OrderStatus.PENDING, OrderStatus.PROCESSING));

        // Calculate Delivered Today
        long deliveredToday = orderRepository.countOrdersByStatusAndDateRange(OrderStatus.DELIVERED, startOfToday, endOfToday);

        return DashboardStatsResponse.builder()
                .totalOrders(buildMetric(orderRepository.count(), ordersChange))
                .totalRevenue(buildMetric(revenueThisMonth, revenueChange)) // Assuming UI shows total revenue of this month or all time. Usually monthly. Let's return this month. If they want all time, we can change it. But UI says "Tổng Doanh Thu ... so với tháng trước" which implies this month's revenue compared to last month.
                .pendingAndProcessing(StatMetric.<Long>builder().value(pendingAndProcessing).build())
                .deliveredToday(StatMetric.<Long>builder().value(deliveredToday).target(150L).build()) // Hardcoded target 150 as in UI
                .build();
    }

    private double calculatePercentageRate(double current, double previous) {
        if (previous == 0) {
            return current > 0 ? 100.0 : 0.0;
        }
        return ((current - previous) / previous) * 100.0;
    }

    private <T> StatMetric<T> buildMetric(T value, double change) {
        // Round to 1 decimal place
        double roundedChange = BigDecimal.valueOf(change).setScale(1, RoundingMode.HALF_UP).doubleValue();
        String trend = change > 0 ? "up" : (change < 0 ? "down" : "neutral");
        return StatMetric.<T>builder()
                .value(value)
                .percentageChange(Math.abs(roundedChange))
                .trend(trend)
                .build();
    }
}
