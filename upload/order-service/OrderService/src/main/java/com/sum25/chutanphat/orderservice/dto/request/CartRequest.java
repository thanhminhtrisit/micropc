package com.sum25.chutanphat.orderservice.dto.request;

import com.sum25.chutanphat.orderservice.entity.CartType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartRequest {
    private String userId;
    private CartType cartType;
}

