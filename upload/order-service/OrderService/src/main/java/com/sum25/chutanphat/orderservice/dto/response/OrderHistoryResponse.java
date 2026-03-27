package com.sum25.chutanphat.orderservice.dto.response;

import com.sum25.chutanphat.orderservice.entity.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderHistoryResponse {
    private Integer id;
    private String orderNumber;
    private String userId;
    private String technicianId;
    private String technicianName;
    private OrderStatus status;
    private BigDecimal subtotal;
    private BigDecimal discountTotal;
    private BigDecimal shippingFee;
    private BigDecimal taxTotal;
    private BigDecimal grandTotal;
    private String customerName;
    private String customerPhone;
    private String shippingAddress;
    private com.sum25.chutanphat.orderservice.entity.PaymentMethod paymentMethod;
    private Integer installmentTerm;
    private String installmentBank;
    private BigDecimal installmentFee;
    private BigDecimal monthlyPayment;
    private Integer promotionId;
    private Integer totalItems;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
