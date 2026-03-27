package com.sum25.chutanphat.orderservice.dto.request;

import com.sum25.chutanphat.orderservice.payment.entity.PaymentType;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class CheckoutRequest {
    private Integer promotionId;
    private BigDecimal shippingFee;
    private BigDecimal taxTotal;
    private PaymentType paymentType;
    private String customerName;
    private String customerPhone;
    private String shippingAddress;
}
