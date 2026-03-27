package com.sum25.chutanphat.orderservice.dto.response;

import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductVariantDto {
    private String id;          // MongoDB _id
    private String productId;
    private String sku;
    private String name;
    private String barcode;
    private BigDecimal price;
    private BigDecimal compareAtPrice;
    private Integer stockQty;
    private Integer reservedQty;
    private Boolean isActive;
}
