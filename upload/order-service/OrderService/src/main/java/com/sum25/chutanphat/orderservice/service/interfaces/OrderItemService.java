package com.sum25.chutanphat.orderservice.service.interfaces;

import com.sum25.chutanphat.orderservice.dto.request.OrderItemRequest;
import com.sum25.chutanphat.orderservice.dto.response.OrderItemResponse;

import java.util.List;

public interface OrderItemService {
    OrderItemResponse create(OrderItemRequest request);

    OrderItemResponse getById(Integer id);

    List<OrderItemResponse> getAll();

    List<OrderItemResponse> getByOrderId(Integer orderId);

    OrderItemResponse update(Integer id, OrderItemRequest request);

    void delete(Integer id);
}
