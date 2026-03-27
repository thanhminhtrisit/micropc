package com.sum25.chutanphat.orderservice.service.interfaces;

import com.sum25.chutanphat.orderservice.dto.request.OrderRequest;
import com.sum25.chutanphat.orderservice.dto.response.OrderHistoryResponse;
import com.sum25.chutanphat.orderservice.dto.response.OrderResponse;
import com.sum25.chutanphat.orderservice.entity.OrderStatus;
import org.springframework.data.domain.Page;

import java.time.LocalDateTime;
import java.util.List;

public interface OrderService {
    OrderResponse create(OrderRequest request);

    OrderResponse getById(Integer id);

    List<OrderResponse> getAll();

    List<OrderResponse> getMyOrders(String userId);

    OrderResponse update(Integer id, OrderRequest request);

    OrderResponse assignTechnicianByPcBuildId(String pcBuildId, String technicianId, String technicianName);

    OrderResponse completeOrder(Integer id);

    void delete(Integer id);

    void recalculateGrandTotal(Integer orderId);

    OrderResponse assignPromotion(Integer orderId, Integer promotionId);

    OrderResponse removePromotion(Integer orderId);

    OrderResponse assignOrderItem(Integer orderId, Integer orderItemId);

    OrderResponse removeOrderItem(Integer orderId, Integer orderItemId);

    Page<OrderHistoryResponse> getTransactionHistory(
            String userId,
            OrderStatus status,
            LocalDateTime from,
            LocalDateTime to,
            int page,
            int size
    );

    Page<OrderHistoryResponse> getAdminTransactionHistory(
            String userId,
            OrderStatus status,
            LocalDateTime from,
            LocalDateTime to,
            String keyword,
            int page,
            int size
    );
}
