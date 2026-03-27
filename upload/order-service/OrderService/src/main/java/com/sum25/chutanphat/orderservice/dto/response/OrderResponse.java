package com.sum25.chutanphat.orderservice.dto.response;

import com.sum25.chutanphat.orderservice.entity.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderResponse {
    private Integer id;
    private String userId;
    private String technicianId;
    private String technicianName;
    private Integer cartId;
    private Integer promotionId;
    private String orderNumber;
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
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<OrderItemResponse> orderItems;
}
