package com.sum25.chutanphat.orderservice.service.interfaces;

import com.sum25.chutanphat.orderservice.dto.request.CartItemRequest;
import com.sum25.chutanphat.orderservice.dto.response.CartItemResponse;

import java.util.List;

public interface CartItemService {
    CartItemResponse create(CartItemRequest request);

    CartItemResponse getById(Integer id);

    List<CartItemResponse> getAll();

    List<CartItemResponse> getByCartId(Integer cartId);

    CartItemResponse update(Integer id, CartItemRequest request);

    void delete(Integer id);
}

