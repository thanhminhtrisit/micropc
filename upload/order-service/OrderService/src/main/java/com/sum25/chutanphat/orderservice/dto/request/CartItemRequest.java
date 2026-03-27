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
public class CartItemRequest {
    private Integer cartId;
    private String productVariantId;
    private String pcBuildId;
    private Integer quantity;
    private BigDecimal unitPriceSnapshot;
}

