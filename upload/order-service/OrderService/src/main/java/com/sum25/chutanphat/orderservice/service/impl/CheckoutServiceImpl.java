package com.sum25.chutanphat.orderservice.service.impl;

import com.sum25.chutanphat.orderservice.client.ProductClient;
import com.sum25.chutanphat.orderservice.dto.request.CheckoutRequest;
import com.sum25.chutanphat.orderservice.dto.request.StockReserveRequest;
import com.sum25.chutanphat.orderservice.dto.response.CheckoutResponse;
import com.sum25.chutanphat.orderservice.dto.response.StockReserveResponse;
import com.sum25.chutanphat.orderservice.entity.*;
import com.sum25.chutanphat.orderservice.exception.ResourceNotFoundException;
import com.sum25.chutanphat.orderservice.payment.dto.CreatePaymentRequest;
import com.sum25.chutanphat.orderservice.payment.dto.CreatePaymentResponse;
import com.sum25.chutanphat.orderservice.payment.service.PaymentService;
import com.sum25.chutanphat.orderservice.repository.CartItemRepository;
import com.sum25.chutanphat.orderservice.repository.CartRepository;
import com.sum25.chutanphat.orderservice.repository.OrderItemRepository;
import com.sum25.chutanphat.orderservice.repository.OrderRepository;
import com.sum25.chutanphat.orderservice.repository.PromotionRepository;
import com.sum25.chutanphat.orderservice.service.interfaces.CheckoutService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CheckoutServiceImpl implements CheckoutService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PromotionRepository promotionRepository;
    private final PaymentService paymentService;
    private final ProductClient productClient;

    @Override
    @Transactional
    public CheckoutResponse checkout(String userId, CheckoutRequest request, HttpServletRequest servletRequest) {

        // 1. Fetch cart + items
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("No active cart found for user " + userId));

        List<CartItem> cartItems = cartItemRepository.findByCartId(cart.getId());
        if (cartItems.isEmpty()) {
            throw new IllegalStateException("Cart is empty. Cannot checkout.");
        }

        // 2. Generate 2PC transaction ID
        String txnId = "TXN-" + UUID.randomUUID().toString().replace("-", "");

        // ========== PHASE 1: PREPARE — Reserve Stock ==========
        log.info("2PC PHASE 1 — Reserving stock, txnId: {}", txnId);

        List<StockReserveRequest.ReserveItem> reserveItems = cartItems.stream()
                .map(ci -> StockReserveRequest.ReserveItem.builder()
                        .variantId(ci.getProductVariantId())
                        .quantity(ci.getQuantity())
                        .build())
                .collect(Collectors.toList());

        StockReserveRequest reserveRequest = StockReserveRequest.builder()
                .transactionId(txnId)
                .items(reserveItems)
                .build();

        StockReserveResponse reserveResponse;
        try {
            reserveResponse = productClient.reserveStock(reserveRequest).getBody();
        } catch (Exception e) {
            log.error("2PC PHASE 1 FAILED — Cannot reach Product Service", e);
            throw new RuntimeException("Không thể kết nối Product Service. Vui lòng thử lại.");
        }

        if (reserveResponse == null || !reserveResponse.isSuccess()) {
            String reason = reserveResponse != null ? reserveResponse.getFailReason() : "Unknown";
            log.warn("2PC PHASE 1 FAILED — {}", reason);
            throw new RuntimeException("Không đủ hàng trong kho: " + reason);
        }

        log.info("2PC PHASE 1 OK — Stock reserved, txnId: {}", txnId);

        // 3. Create Order
        try {
            Order order = new Order();
            order.setUserId(userId);
            order.setCart(cart);
            order.setOrderNumber("ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            order.setStatus(OrderStatus.PENDING);
            order.setShippingFee(request.getShippingFee() != null ? request.getShippingFee() : BigDecimal.ZERO);
            order.setTaxTotal(request.getTaxTotal() != null ? request.getTaxTotal() : BigDecimal.ZERO);
            order.setSubtotal(BigDecimal.ZERO);
            order.setDiscountTotal(BigDecimal.ZERO);
            order.setGrandTotal(BigDecimal.ZERO);
            order.setCustomerName(request.getCustomerName());
            order.setCustomerPhone(request.getCustomerPhone());
            order.setShippingAddress(request.getShippingAddress());
            order.setStockTransactionId(txnId);
            order.setCreatedAt(LocalDateTime.now());
            order.setUpdatedAt(LocalDateTime.now());

            if (request.getPromotionId() != null) {
                Promotion promotion = promotionRepository.findById(request.getPromotionId())
                        .orElseThrow(() -> new ResourceNotFoundException("Promotion not found"));
                order.setPromotion(promotion);
            }

            Order savedOrder = orderRepository.save(order);

            // 4. Create OrderItems
            BigDecimal subtotal = BigDecimal.ZERO;
            for (CartItem cartItem : cartItems) {
                OrderItem orderItem = new OrderItem();
                orderItem.setOrder(savedOrder);
                orderItem.setProductVariantId(cartItem.getProductVariantId());
                orderItem.setQuantity(cartItem.getQuantity());
                orderItem.setUnitPrice(cartItem.getUnitPriceSnapshot());
                orderItem.setPcBuildId(cartItem.getPcBuildId());  // ← THÊM DÒNG NÀY
                BigDecimal lineTotal = cartItem.getUnitPriceSnapshot()
                        .multiply(BigDecimal.valueOf(cartItem.getQuantity()));
                orderItem.setLineTotal(lineTotal);
                orderItem.setCreatedAt(LocalDateTime.now());
                orderItem.setUpdatedAt(LocalDateTime.now());
                orderItemRepository.save(orderItem);
                subtotal = subtotal.add(lineTotal);
            }

            cartItemRepository.deleteAll(cartItems);

            // 5. Calculate grand total
            BigDecimal discountTotal = calculateDiscount(savedOrder.getPromotion(), subtotal);
            BigDecimal grandTotal = subtotal.subtract(discountTotal)
                    .add(savedOrder.getShippingFee()).add(savedOrder.getTaxTotal());
            savedOrder.setSubtotal(subtotal);
            savedOrder.setDiscountTotal(discountTotal);
            savedOrder.setGrandTotal(grandTotal);
            orderRepository.save(savedOrder);

            // 6. Create Payment
            CreatePaymentRequest paymentRequest = new CreatePaymentRequest(savedOrder.getId(), request.getPaymentType());
            CreatePaymentResponse paymentResponse = paymentService.create(paymentRequest, servletRequest);

            // ========== 2PC PHASE 2 ==========
            // 2PC: Stock đã reserve ở Phase 1. Phase 2 sẽ chạy khi:
            // - VNPay: FE gọi /payment/vnpay-return sau khi thanh toán thành công
            // - COD: Admin xác nhận đơn hàng qua /orders/{id}/confirm
            // - Timeout: Scheduler auto-cancel sau 15 phút nếu không confirm
            log.info("2PC — Stock reserved, waiting for confirmation. txnId: {}", txnId);

            return CheckoutResponse.builder()
                    .orderId(savedOrder.getId())
                    .orderNumber(savedOrder.getOrderNumber())
                    .grandTotal(savedOrder.getGrandTotal())
                    .vnpUrl(paymentResponse.paymentUrl())
                    .customerName(savedOrder.getCustomerName())
                    .customerPhone(savedOrder.getCustomerPhone())
                    .shippingAddress(savedOrder.getShippingAddress())
                    .build();

        } catch (Exception e) {
            // Order creation failed → ROLLBACK stock
            log.error("Order creation failed, cancelling stock reservation txnId: {}", txnId, e);
            try {
                productClient.cancelReservation(txnId);
            } catch (Exception re) {
                log.error("CRITICAL: Failed to cancel reservation txnId: {}", txnId, re);
            }
            throw e;
        }
    }

    private BigDecimal calculateDiscount(Promotion promo, BigDecimal subtotal) {
        if (promo == null || promo.getDiscountValue() == null) return BigDecimal.ZERO;
        if (promo.getDiscountType() == DiscountType.PERCENTAGE) {
            BigDecimal d = subtotal.multiply(promo.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            if (promo.getMaxDiscountAmount() != null && d.compareTo(promo.getMaxDiscountAmount()) > 0)
                d = promo.getMaxDiscountAmount();
            return d;
        } else if (promo.getDiscountType() == DiscountType.FIXED_AMOUNT) {
            return promo.getDiscountValue();
        }
        return BigDecimal.ZERO;
    }
}
