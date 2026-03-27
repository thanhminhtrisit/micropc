package com.sum25.chutanphat.orderservice.dto.response;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockReserveResponse {
    private boolean success;
    private String transactionId;
    private String failReason;
}
