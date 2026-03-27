package com.sum25.chutanphat.orderservice.dto.request;

import com.sum25.chutanphat.orderservice.entity.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderRequest {
    private String userId;
    private Integer cartId;
    private Integer promotionId;
    private String orderNumber;
    private OrderStatus status;
    private BigDecimal shippingFee;
    private BigDecimal taxTotal;
    private String customerName;
    private String customerPhone;
    private String shippingAddress;
    private com.sum25.chutanphat.orderservice.entity.PaymentMethod paymentMethod;
    private InstallmentParams installmentParams;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class InstallmentParams {
        private String bankCode;
        private Integer term;
        private String cardType;
        private String planId;
    }
}
