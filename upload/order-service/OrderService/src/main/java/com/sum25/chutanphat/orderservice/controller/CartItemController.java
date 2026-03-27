 package com.sum25.chutanphat.orderservice.controller;

import com.sum25.chutanphat.orderservice.dto.request.CartItemRequest;
import com.sum25.chutanphat.orderservice.dto.response.CartItemResponse;
import com.sum25.chutanphat.orderservice.service.interfaces.CartItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/cart-items")
@RequiredArgsConstructor
public class CartItemController {

    private final CartItemService cartItemService;

    @PostMapping
    public ResponseEntity<CartItemResponse> createCartItem(@RequestBody CartItemRequest request) {
        CartItemResponse response = cartItemService.create(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CartItemResponse> getCartItemById(@PathVariable Integer id) {
        CartItemResponse response = cartItemService.getById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<CartItemResponse>> getAllCartItems() {
        List<CartItemResponse> response = cartItemService.getAll();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/cart/{cartId}")
    public ResponseEntity<List<CartItemResponse>> getCartItemsByCartId(@PathVariable Integer cartId) {
        List<CartItemResponse> response = cartItemService.getByCartId(cartId);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CartItemResponse> updateCartItem(@PathVariable Integer id,
            @RequestBody CartItemRequest request) {
        CartItemResponse response = cartItemService.update(id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCartItem(@PathVariable Integer id) {
        cartItemService.delete(id);
        return ResponseEntity.noContent().build();
    }
}

