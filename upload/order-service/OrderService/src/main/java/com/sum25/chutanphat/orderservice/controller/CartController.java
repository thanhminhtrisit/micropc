package com.sum25.chutanphat.orderservice.controller;

import com.sum25.chutanphat.orderservice.dto.request.CartRequest;
import com.sum25.chutanphat.orderservice.dto.response.CartResponse;
import com.sum25.chutanphat.orderservice.service.interfaces.CartService;
import com.sum25.chutanphat.orderservice.utils.AuthUtils;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/carts")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @PostMapping
    public ResponseEntity<CartResponse> createCart(@RequestBody CartRequest request) {
        CartResponse response = cartService.create(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CartResponse> getCartById(@PathVariable Integer id) {
        CartResponse response = cartService.getById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<CartResponse> getMyCart(HttpServletRequest request) {
        String userId = AuthUtils.getUserIdFromRequest(request);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        CartResponse response = cartService.getMyCart(userId);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<CartResponse>> getAllCarts() {
        List<CartResponse> response = cartService.getAll();
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CartResponse> updateCart(@PathVariable Integer id, @RequestBody CartRequest request) {
        CartResponse response = cartService.update(id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCart(@PathVariable Integer id) {
        cartService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // ===== Assign / Remove Order =====

    @PatchMapping("/{cartId}/orders/{orderId}")
    public ResponseEntity<CartResponse> assignOrder(@PathVariable Integer cartId,
                                                     @PathVariable Integer orderId) {
        CartResponse response = cartService.assignOrder(cartId, orderId);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{cartId}/orders/{orderId}")
    public ResponseEntity<CartResponse> removeOrder(@PathVariable Integer cartId,
                                                     @PathVariable Integer orderId) {
        CartResponse response = cartService.removeOrder(cartId, orderId);
        return ResponseEntity.ok(response);
    }

    // ===== Assign / Remove CartItem =====

    @PatchMapping("/{cartId}/items/{cartItemId}")
    public ResponseEntity<CartResponse> assignCartItem(@PathVariable Integer cartId,
                                                        @PathVariable Integer cartItemId) {
        CartResponse response = cartService.assignCartItem(cartId, cartItemId);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{cartId}/items/{cartItemId}")
    public ResponseEntity<CartResponse> removeCartItem(@PathVariable Integer cartId,
                                                        @PathVariable Integer cartItemId) {
        CartResponse response = cartService.removeCartItem(cartId, cartItemId);
        return ResponseEntity.ok(response);
    }
}

