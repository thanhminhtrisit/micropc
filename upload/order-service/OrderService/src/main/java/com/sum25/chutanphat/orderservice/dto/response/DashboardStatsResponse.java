package com.sum25.chutanphat.orderservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsResponse {

    private StatMetric<Long> totalOrders;
    private StatMetric<Long> pendingAndProcessing;
    private StatMetric<BigDecimal> totalRevenue;
    private StatMetric<Long> deliveredToday;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StatMetric<T> {
        private T value;
        private Double percentageChange;
        private String trend; // "up", "down", "neutral"
        private T target;     // optional target
    }
}
