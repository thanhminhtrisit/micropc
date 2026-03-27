package com.sum25.chutanphat.orderservice.controller;

import com.sum25.chutanphat.orderservice.client.ProductClient;
import com.sum25.chutanphat.orderservice.dto.request.CheckoutRequest;
import com.sum25.chutanphat.orderservice.dto.response.CheckoutResponse;
import com.sum25.chutanphat.orderservice.entity.Order;
import com.sum25.chutanphat.orderservice.repository.OrderRepository;
import com.sum25.chutanphat.orderservice.service.interfaces.CheckoutService;
import com.sum25.chutanphat.orderservice.utils.AuthUtils;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/orders/checkout")
@RequiredArgsConstructor
public class CheckoutController {

    private final CheckoutService checkoutService;
    private final ProductClient productClient;
    private final OrderRepository orderRepository;

    @PostMapping
    public ResponseEntity<CheckoutResponse> checkout(
            @RequestBody CheckoutRequest request,
            HttpServletRequest servletRequest) {

        String userId = AuthUtils.getUserIdFromRequest(servletRequest);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        CheckoutResponse response = checkoutService.checkout(userId, request, servletRequest);
        return ResponseEntity.ok(response);
    }

    /**
     * 2PC PHASE 2 — FE gọi sau khi VNPay redirect về với vnp_ResponseCode=00
     * Vì VNPay IPN không về được localhost, FE trigger confirm thay.
     */
    @PostMapping("/confirm-stock/{orderId}")
    public ResponseEntity<Void> confirmStock(@PathVariable Integer orderId, HttpServletRequest servletRequest) {
        String userId = AuthUtils.getUserIdFromRequest(servletRequest);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        Order order = orderRepository.findById(orderId).orElse(null);
        if (order == null) {
            return ResponseEntity.notFound().build();
        }

        if (!userId.equals(order.getUserId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        if (order.getStockTransactionId() != null) {
            try {
                productClient.confirmReservation(order.getStockTransactionId());
                return ResponseEntity.ok().build();
            } catch (Exception e) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
            }
        }

        return ResponseEntity.ok().build();
    }
}
