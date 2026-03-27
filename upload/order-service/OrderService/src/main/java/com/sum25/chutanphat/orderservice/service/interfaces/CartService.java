package com.sum25.chutanphat.orderservice.service.interfaces;

import com.sum25.chutanphat.orderservice.dto.request.CartRequest;
import com.sum25.chutanphat.orderservice.dto.response.CartResponse;

import java.util.List;

public interface CartService {
    CartResponse create(CartRequest request);

    CartResponse getById(Integer id);

    CartResponse getMyCart(String userId);

    List<CartResponse> getAll();

    CartResponse update(Integer id, CartRequest request);

    void delete(Integer id);

    // ===== Assign / Remove Order =====
    CartResponse assignOrder(Integer cartId, Integer orderId);

    CartResponse removeOrder(Integer cartId, Integer orderId);

    // ===== Assign / Remove CartItem =====
    CartResponse assignCartItem(Integer cartId, Integer cartItemId);

    CartResponse removeCartItem(Integer cartId, Integer cartItemId);
}

