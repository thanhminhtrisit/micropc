package com.sum25.chutanphat.orderservice.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItemRequest {
    private Integer orderId;
    private String productVariantId;
    private String pcBuildId;
    private String productNameSnapshot;
    private String skuSnapshot;
    private BigDecimal unitPrice;
    private Integer quantity;
    private Long warrantyPolicyId;
}
