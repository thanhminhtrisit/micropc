package com.sum25.chutanphat.orderservice.service.impl;

import com.sum25.chutanphat.orderservice.client.ProductClient;
import com.sum25.chutanphat.orderservice.entity.Cart;
import com.sum25.chutanphat.orderservice.entity.CartItem;
import com.sum25.chutanphat.orderservice.entity.Order;
import com.sum25.chutanphat.orderservice.entity.OrderItem;
import com.sum25.chutanphat.orderservice.exception.ResourceNotFoundException;
import com.sum25.chutanphat.orderservice.payment.entity.PaymentTransaction;
import com.sum25.chutanphat.orderservice.payment.repository.PaymentTransactionRepository;
import com.sum25.chutanphat.orderservice.repository.CartItemRepository;
import com.sum25.chutanphat.orderservice.repository.CartRepository;
import com.sum25.chutanphat.orderservice.repository.OrderItemRepository;
import com.sum25.chutanphat.orderservice.repository.OrderRepository;
import com.sum25.chutanphat.orderservice.service.interfaces.CheckoutRollbackService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class CheckoutRollbackServiceImpl implements CheckoutRollbackService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PaymentTransactionRepository paymentTransactionRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductClient productClient;

    @Override
    @Transactional
    public void rollbackOrder(Integer orderId) {
        log.info("Starting rollback process for Order ID: {}", orderId);
        
        Optional<Order> orderOpt = orderRepository.findById(orderId);
        if (orderOpt.isEmpty()) {
            log.warn("Rollback aborted: Order ID {} not found.", orderId);
            return;
        }
        Order order = orderOpt.get();

        // 2PC: Cancel stock reservation
        if (order.getStockTransactionId() != null) {
            try {
                productClient.cancelReservation(order.getStockTransactionId());
                log.info("2PC — Cancelled stock reservation: {}", order.getStockTransactionId());
            } catch (Exception e) {
                log.error("2PC — Failed to cancel stock for txnId: {}", order.getStockTransactionId(), e);
            }
        }

        // 1. Restore Cart Items from Order Items
        Cart cart = order.getCart();
        List<OrderItem> orderItems = orderItemRepository.findByOrder_Id(orderId);
        
        if (cart != null && !orderItems.isEmpty()) {
            for (OrderItem oi : orderItems) {
                CartItem ci = new CartItem();
                ci.setCart(cart);
                ci.setProductVariantId(oi.getProductVariantId());
                ci.setQuantity(oi.getQuantity());
                ci.setUnitPriceSnapshot(oi.getUnitPrice());
                ci.setCreatedAt(LocalDateTime.now());
                ci.setUpdatedAt(LocalDateTime.now());
                cartItemRepository.save(ci);
            }
            log.info("Restored {} items back to Cart ID {}", orderItems.size(), cart.getId());
        }

        // 2. Delete PaymentTransaction
        PaymentTransaction paymentTx = order.getPaymentTransaction();
        if (paymentTx != null) {
            // unlink to avoid foreign key issues
            order.setPaymentTransaction(null);
            orderRepository.save(order);
            paymentTransactionRepository.delete(paymentTx);
            log.info("Deleted PaymentTransaction ID {}", paymentTx.getId());
        }

        // 3. Delete OrderItems
        if (!orderItems.isEmpty()) {
            orderItemRepository.deleteAll(orderItems);
            log.info("Deleted {} OrderItems associated with Order ID {}", orderItems.size(), orderId);
        }

        // 4. Delete Order
        orderRepository.delete(order);
        log.info("Successfully deleted Order ID {}", orderId);
    }
}
