package com.sum25.chutanphat.orderservice.dto.response;

import com.sum25.chutanphat.orderservice.entity.CartType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartResponse {
    private Integer id;
    private String userId;
    private CartType cartType;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

