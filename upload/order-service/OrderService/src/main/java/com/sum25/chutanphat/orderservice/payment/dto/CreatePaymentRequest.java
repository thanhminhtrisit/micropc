package com.sum25.chutanphat.orderservice.payment.dto;

import com.sum25.chutanphat.orderservice.payment.entity.PaymentType;

public record CreatePaymentRequest(
        Integer orderId,
        PaymentType paymentType
) {
}

