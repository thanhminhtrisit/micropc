package com.sum25.chutanphat.orderservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItemResponse {
    private Integer id;
    private Integer orderId;
    private String productVariantId;
    private String pcBuildId;
    private String productNameSnapshot;
    private String skuSnapshot;
    private BigDecimal unitPrice;
    private Integer quantity;
    private BigDecimal lineTotal;
    private Long warrantyPolicyId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
