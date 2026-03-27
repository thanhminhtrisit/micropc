package com.sum25.chutanphat.orderservice.service.impl;

import com.sum25.chutanphat.orderservice.dto.request.CartRequest;
import com.sum25.chutanphat.orderservice.dto.response.CartResponse;
import com.sum25.chutanphat.orderservice.entity.Cart;
import com.sum25.chutanphat.orderservice.entity.CartItem;
import com.sum25.chutanphat.orderservice.entity.CartType;
import com.sum25.chutanphat.orderservice.entity.Order;
import com.sum25.chutanphat.orderservice.exception.ResourceNotFoundException;
import com.sum25.chutanphat.orderservice.repository.CartItemRepository;
import com.sum25.chutanphat.orderservice.repository.CartRepository;
import com.sum25.chutanphat.orderservice.repository.OrderRepository;
import com.sum25.chutanphat.orderservice.service.interfaces.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;

    @Override
    public CartResponse create(CartRequest request) {
        Cart cart = new Cart();
        mapRequestToEntity(request, cart);
        cart.setCreatedAt(LocalDateTime.now());
        cart.setUpdatedAt(LocalDateTime.now());

        Cart saved = cartRepository.save(cart);
        return mapEntityToResponse(saved);
    }

    @Override
    public CartResponse getById(Integer id) {
        Cart cart = cartRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found with id " + id));
        return mapEntityToResponse(cart);
    }

    @Override
    public CartResponse getMyCart(String userId) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setUserId(userId);
                    newCart.setCartType(CartType.NORMAL);
                    newCart.setCreatedAt(LocalDateTime.now());
                    newCart.setUpdatedAt(LocalDateTime.now());
                    return cartRepository.save(newCart);
                });
        return mapEntityToResponse(cart);
    }

    @Override
    public List<CartResponse> getAll() {
        return cartRepository.findAll().stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public CartResponse update(Integer id, CartRequest request) {
        Cart cart = cartRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found with id " + id));

        mapRequestToEntity(request, cart);
        cart.setUpdatedAt(LocalDateTime.now());

        Cart saved = cartRepository.save(cart);
        return mapEntityToResponse(saved);
    }

    @Override
    public void delete(Integer id) {
        if (!cartRepository.existsById(id)) {
            throw new ResourceNotFoundException("Cart not found with id " + id);
        }
        cartRepository.deleteById(id);
    }

    // ===== Assign / Remove Order =====

    @Override
    public CartResponse assignOrder(Integer cartId, Integer orderId) {
        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found with id " + cartId));
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id " + orderId));

        order.setCart(cart);
        order.setUpdatedAt(LocalDateTime.now());
        orderRepository.save(order);

        cart.setUpdatedAt(LocalDateTime.now());
        Cart updated = cartRepository.save(cart);
        return mapEntityToResponse(updated);
    }

    @Override
    public CartResponse removeOrder(Integer cartId, Integer orderId) {
        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found with id " + cartId));
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id " + orderId));

        if (order.getCart() == null || !order.getCart().getId().equals(cartId)) {
            throw new ResourceNotFoundException("Order " + orderId + " does not belong to Cart " + cartId);
        }

        order.setCart(null);
        order.setUpdatedAt(LocalDateTime.now());
        orderRepository.save(order);

        cart.setUpdatedAt(LocalDateTime.now());
        Cart updated = cartRepository.save(cart);
        return mapEntityToResponse(updated);
    }

    // ===== Assign / Remove CartItem =====

    @Override
    public CartResponse assignCartItem(Integer cartId, Integer cartItemId) {
        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found with id " + cartId));
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("CartItem not found with id " + cartItemId));

        cartItem.setCart(cart);
        cartItem.setUpdatedAt(LocalDateTime.now());
        cartItemRepository.save(cartItem);

        cart.setUpdatedAt(LocalDateTime.now());
        Cart updated = cartRepository.save(cart);
        return mapEntityToResponse(updated);
    }

    @Override
    public CartResponse removeCartItem(Integer cartId, Integer cartItemId) {
        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found with id " + cartId));
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("CartItem not found with id " + cartItemId));

        if (cartItem.getCart() == null || !cartItem.getCart().getId().equals(cartId)) {
            throw new ResourceNotFoundException("CartItem " + cartItemId + " does not belong to Cart " + cartId);
        }

        cartItem.setCart(null);
        cartItem.setUpdatedAt(LocalDateTime.now());
        cartItemRepository.save(cartItem);

        cart.setUpdatedAt(LocalDateTime.now());
        Cart updated = cartRepository.save(cart);
        return mapEntityToResponse(updated);
    }

    private void mapRequestToEntity(CartRequest req, Cart entity) {
        entity.setUserId(req.getUserId());
        entity.setCartType(req.getCartType());
    }

    private CartResponse mapEntityToResponse(Cart entity) {
        return CartResponse.builder()
                .id(entity.getId())
                .userId(entity.getUserId())
                .cartType(entity.getCartType())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}

