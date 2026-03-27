package com.sum25.chutanphat.orderservice.payment.dto;

import java.math.BigDecimal;

public record CreatePaymentResponse(
        Long transactionId,
        String vnpTxnRef,
        BigDecimal totalAmount,
        String paymentUrl
) {
}

