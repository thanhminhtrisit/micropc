package com.sum25.chutanphat.orderservice.payment.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "vnpay")
public record VnPayProperties(
        String tmnCode,
        String hashSecret,
        String url,
        String returnUrl,
        Integer expireMinutes
) {
}

