package com.sum25.chutanphat.orderservice.payment.service;

import com.sum25.chutanphat.orderservice.payment.entity.PaymentType;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Map;

@Service
public class PlanCalculator {

    private static final Map<PaymentType, BigDecimal> TYPE_TO_RATE = Map.of(
            PaymentType.ONE_TIME, new BigDecimal("0.00"),
            PaymentType.INSTALLMENT_3M, new BigDecimal("0.01"),
            PaymentType.INSTALLMENT_6M, new BigDecimal("0.04"),
            PaymentType.INSTALLMENT_12M, new BigDecimal("0.06")
    );

    private static final Map<PaymentType, Integer> TYPE_TO_MONTHS = Map.of(
            PaymentType.INSTALLMENT_3M, 3,
            PaymentType.INSTALLMENT_6M, 6,
            PaymentType.INSTALLMENT_12M, 12
    );

    public BigDecimal interestRate(PaymentType type) {
        var rate = TYPE_TO_RATE.get(type);
        if (rate == null) throw new IllegalArgumentException("Unsupported planType: " + type);
        return rate;
    }

    public BigDecimal totalAmount(BigDecimal base, PaymentType type) {
        if (base == null || base.signum() <= 0) throw new IllegalArgumentException("amount must be > 0");
        var rate = interestRate(type);
        return base.multiply(BigDecimal.ONE.add(rate)).setScale(2, RoundingMode.HALF_UP);
    }

    public Integer totalMonthsOrNull(PaymentType type) {
        return TYPE_TO_MONTHS.get(type);
    }
}

