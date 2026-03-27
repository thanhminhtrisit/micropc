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
public class CartItemResponse {
    private Integer id;
    private Integer cartId;
    private String productVariantId;
    private String pcBuildId;
    private Integer quantity;
    private BigDecimal unitPriceSnapshot;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

