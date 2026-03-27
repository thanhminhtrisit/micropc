package com.sum25.chutanphat.orderservice.dto.response;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Builder
public class CheckoutResponse {
    private Integer orderId;
    private String orderNumber;
    private BigDecimal grandTotal;
    private String vnpUrl;
    private String customerName;
    private String customerPhone;
    private String shippingAddress;
}
