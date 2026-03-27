package com.sum25.chutanphat.orderservice.service.impl;

import com.sum25.chutanphat.orderservice.dto.request.CartItemRequest;
import com.sum25.chutanphat.orderservice.dto.response.CartItemResponse;
import com.sum25.chutanphat.orderservice.entity.Cart;
import com.sum25.chutanphat.orderservice.entity.CartItem;
import com.sum25.chutanphat.orderservice.exception.ResourceNotFoundException;
import com.sum25.chutanphat.orderservice.repository.CartItemRepository;
import com.sum25.chutanphat.orderservice.repository.CartRepository;
import com.sum25.chutanphat.orderservice.service.interfaces.CartItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartItemServiceImpl implements CartItemService {

    private final CartItemRepository cartItemRepository;
    private final CartRepository cartRepository;

    @Override
    public CartItemResponse create(CartItemRequest request) {
        CartItem cartItem = new CartItem();
        mapRequestToEntity(request, cartItem);
        cartItem.setCreatedAt(LocalDateTime.now());
        cartItem.setUpdatedAt(LocalDateTime.now());

        CartItem saved = cartItemRepository.save(cartItem);
        return mapEntityToResponse(saved);
    }

    @Override
    public CartItemResponse getById(Integer id) {
        CartItem cartItem = cartItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("CartItem not found with id " + id));
        return mapEntityToResponse(cartItem);
    }

    @Override
    public List<CartItemResponse> getAll() {
        return cartItemRepository.findAll().stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<CartItemResponse> getByCartId(Integer cartId) {
        return cartItemRepository.findByCartId(cartId).stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public CartItemResponse update(Integer id, CartItemRequest request) {
        CartItem cartItem = cartItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("CartItem not found with id " + id));

        mapRequestToEntity(request, cartItem);
        cartItem.setUpdatedAt(LocalDateTime.now());

        CartItem saved = cartItemRepository.save(cartItem);
        return mapEntityToResponse(saved);
    }

    @Override
    public void delete(Integer id) {
        if (!cartItemRepository.existsById(id)) {
            throw new ResourceNotFoundException("CartItem not found with id " + id);
        }
        cartItemRepository.deleteById(id);
    }

    private void mapRequestToEntity(CartItemRequest req, CartItem entity) {
        if (req.getCartId() != null) {
            Cart cart = cartRepository.findById(req.getCartId())
                    .orElseThrow(() -> new ResourceNotFoundException("Cart not found with id " + req.getCartId()));
            entity.setCart(cart);
        }
        entity.setProductVariantId(req.getProductVariantId());
        entity.setPcBuildId(req.getPcBuildId());
        entity.setQuantity(req.getQuantity());
        entity.setUnitPriceSnapshot(req.getUnitPriceSnapshot());
    }

    private CartItemResponse mapEntityToResponse(CartItem entity) {
        return CartItemResponse.builder()
                .id(entity.getId())
                .cartId(entity.getCart() != null ? entity.getCart().getId() : null)
                .productVariantId(entity.getProductVariantId())
                .pcBuildId(entity.getPcBuildId())
                .quantity(entity.getQuantity())
                .unitPriceSnapshot(entity.getUnitPriceSnapshot())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}

