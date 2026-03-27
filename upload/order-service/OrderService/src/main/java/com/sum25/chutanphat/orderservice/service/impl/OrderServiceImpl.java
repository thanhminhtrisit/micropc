package com.sum25.chutanphat.orderservice.service.impl;

import com.sum25.chutanphat.orderservice.client.ProductClient;
import com.sum25.chutanphat.orderservice.dto.request.OrderRequest;
import com.sum25.chutanphat.orderservice.dto.response.OrderHistoryResponse;
import com.sum25.chutanphat.orderservice.dto.response.OrderItemResponse;
import com.sum25.chutanphat.orderservice.dto.response.OrderResponse;
import com.sum25.chutanphat.orderservice.dto.response.PromotionResponse;
import com.sum25.chutanphat.orderservice.entity.Cart;
import com.sum25.chutanphat.orderservice.entity.DiscountType;
import com.sum25.chutanphat.orderservice.entity.Order;
import com.sum25.chutanphat.orderservice.entity.OrderItem;
import com.sum25.chutanphat.orderservice.entity.OrderStatus;
import com.sum25.chutanphat.orderservice.entity.Promotion;
import com.sum25.chutanphat.orderservice.exception.ResourceNotFoundException;
import com.sum25.chutanphat.orderservice.repository.CartRepository;
import com.sum25.chutanphat.orderservice.repository.OrderItemRepository;
import com.sum25.chutanphat.orderservice.repository.OrderRepository;
import com.sum25.chutanphat.orderservice.repository.PromotionRepository;
import com.sum25.chutanphat.orderservice.service.interfaces.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PromotionRepository promotionRepository;
    private final ProductClient productClient;
    private final CartRepository cartRepository;

    @Override
    public OrderResponse create(OrderRequest request) {
        Order order = new Order();
        mapRequestToEntity(request, order);
        order.setSubtotal(BigDecimal.ZERO);
        order.setDiscountTotal(BigDecimal.ZERO);
        order.setGrandTotal(BigDecimal.ZERO);
        order.setCreatedAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());
        Order saved = orderRepository.save(order);
        return mapEntityToResponse(saved);
    }

    @Override
    public OrderResponse getById(Integer id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id " + id));
        return mapEntityToResponse(order);
    }

    @Override
    public List<OrderResponse> getAll() {
        return orderRepository.findAll().stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<OrderResponse> getMyOrders(String userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public OrderResponse update(Integer id, OrderRequest request) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id " + id));

        mapRequestToEntity(request, order);
        order.setUpdatedAt(LocalDateTime.now());
        orderRepository.save(order);

        // Recalculate since shippingFee, taxTotal, or promotion may have changed
        recalculateGrandTotal(id);
        Order updated = orderRepository.findById(id).orElseThrow();
        return mapEntityToResponse(updated);
    }

    @Override
    public void delete(Integer id) {
        if (!orderRepository.existsById(id)) {
            throw new ResourceNotFoundException("Order not found with id " + id);
        }
        orderRepository.deleteById(id);
    }

    @Override
    public void recalculateGrandTotal(Integer orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id " + orderId));

        List<OrderItem> items = orderItemRepository.findByOrder_Id(orderId);
        BigDecimal subtotal = items.stream()
                .map(OrderItem::getLineTotal)
                .filter(lt -> lt != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal shippingFee = order.getShippingFee() != null ? order.getShippingFee() : BigDecimal.ZERO;
        BigDecimal taxTotal = order.getTaxTotal() != null ? order.getTaxTotal() : BigDecimal.ZERO;

        // Read discountValue from Promotion
        BigDecimal discountTotal = BigDecimal.ZERO;
        Promotion promotion = order.getPromotion();
        if (promotion != null && promotion.getDiscountValue() != null) {
            if (promotion.getDiscountType() == DiscountType.PERCENTAGE) {
                // discountValue is %, e.g. 10 = 10%
                discountTotal = subtotal.multiply(promotion.getDiscountValue())
                        .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                // Cap by maxDiscountAmount if set
                if (promotion.getMaxDiscountAmount() != null
                        && discountTotal.compareTo(promotion.getMaxDiscountAmount()) > 0) {
                    discountTotal = promotion.getMaxDiscountAmount();
                }
            } else if (promotion.getDiscountType() == DiscountType.FIXED_AMOUNT) {
                discountTotal = promotion.getDiscountValue();
            }
        }

        BigDecimal grandTotal = subtotal
                .subtract(discountTotal)
                .add(shippingFee)
                .add(taxTotal);

        order.setSubtotal(subtotal);
        order.setDiscountTotal(discountTotal);
        order.setGrandTotal(grandTotal);
        order.setUpdatedAt(LocalDateTime.now());
        orderRepository.save(order);
    }

    @Override
    public OrderResponse assignPromotion(Integer orderId, Integer promotionId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id " + orderId));
        Promotion promotion = promotionRepository.findById(promotionId)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion not found with id " + promotionId));

        order.setPromotion(promotion);
        order.setUpdatedAt(LocalDateTime.now());
        orderRepository.save(order);

        recalculateGrandTotal(orderId);
        Order updated = orderRepository.findById(orderId).orElseThrow();
        return mapEntityToResponse(updated);
    }

    @Override
    public OrderResponse removePromotion(Integer orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id " + orderId));

        order.setPromotion(null);
        order.setUpdatedAt(LocalDateTime.now());
        orderRepository.save(order);

        recalculateGrandTotal(orderId);
        Order updated = orderRepository.findById(orderId).orElseThrow();
        return mapEntityToResponse(updated);
    }

    @Override
    public OrderResponse assignOrderItem(Integer orderId, Integer orderItemId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id " + orderId));
        OrderItem orderItem = orderItemRepository.findById(orderItemId)
                .orElseThrow(() -> new ResourceNotFoundException("OrderItem not found with id " + orderItemId));

        orderItem.setOrder(order);
        orderItem.setUpdatedAt(LocalDateTime.now());
        orderItemRepository.save(orderItem);

        recalculateGrandTotal(orderId);
        Order updated = orderRepository.findById(orderId).orElseThrow();
        return mapEntityToResponse(updated);
    }

    @Override
    public OrderResponse removeOrderItem(Integer orderId, Integer orderItemId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id " + orderId));
        OrderItem orderItem = orderItemRepository.findById(orderItemId)
                .orElseThrow(() -> new ResourceNotFoundException("OrderItem not found with id " + orderItemId));

        if (orderItem.getOrder() == null || !orderItem.getOrder().getId().equals(orderId)) {
            throw new ResourceNotFoundException("OrderItem " + orderItemId + " does not belong to Order " + orderId);
        }

        orderItem.setOrder(null);
        orderItem.setUpdatedAt(LocalDateTime.now());
        orderItemRepository.save(orderItem);

        recalculateGrandTotal(orderId);
        Order updated = orderRepository.findById(orderId).orElseThrow();
        return mapEntityToResponse(updated);
    }

    @Override
    public OrderResponse assignTechnicianByPcBuildId(String pcBuildId, String technicianId, String technicianName) {
        List<OrderItem> items = orderItemRepository.findByPcBuildId(pcBuildId);
        if (items.isEmpty()) {
            throw new ResourceNotFoundException("No order item found for pcBuildId " + pcBuildId);
        }
        Order order = items.get(0).getOrder();
        order.setTechnicianId(technicianId);
        order.setTechnicianName(technicianName);
        order.setUpdatedAt(LocalDateTime.now());
        
        Order saved = orderRepository.save(order);
        return mapEntityToResponse(saved);
    }

    @Override
    public OrderResponse completeOrder(Integer id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id " + id));
        
        order.setStatus(OrderStatus.DELIVERED);
        order.setUpdatedAt(LocalDateTime.now());
        Order saved = orderRepository.save(order);

        // Map pc-build complete
        if (saved.getOrderItems() != null) {
            for (OrderItem orderItem : saved.getOrderItems()) {
                if (orderItem.getPcBuildId() != null && !orderItem.getPcBuildId().isEmpty()) {
                    try {
                        productClient.updatePcBuildStatus(orderItem.getPcBuildId(), "COMPLETED");
                    } catch (Exception e) {
                        // Log error but don't fail the entire transaction
                        System.err.println("Failed to update PcBuild status for ID " + orderItem.getPcBuildId() + ": " + e.getMessage());
                    }
                }
            }
        }
        
        return mapEntityToResponse(saved);
    }

    // ===== Transaction History =====

    @Override
    public Page<OrderHistoryResponse> getTransactionHistory(
            String userId,
            OrderStatus status,
            LocalDateTime from,
            LocalDateTime to,
            int page,
            int size
    ) {
        PageRequest pageable = PageRequest.of(page, size);
        return orderRepository
                .findTransactionHistory(userId, status, from, to, pageable)
                .map(this::mapEntityToHistoryResponse);
    }

    // ===== Admin Transaction History =====

    @Override
    public Page<OrderHistoryResponse> getAdminTransactionHistory(
            String userId,
            OrderStatus status,
            LocalDateTime from,
            LocalDateTime to,
            String keyword,
            int page,
            int size
    ) {
        PageRequest pageable = PageRequest.of(page, size);
        return orderRepository
                .findAllTransactionHistory(userId, status, from, to, keyword, pageable)
                .map(this::mapEntityToHistoryResponse);
    }

    private OrderHistoryResponse mapEntityToHistoryResponse(Order entity) {
        int totalItems = (entity.getOrderItems() != null) ? entity.getOrderItems().size() : 0;
        return OrderHistoryResponse.builder()
                .id(entity.getId())
                .orderNumber(entity.getOrderNumber())
                .userId(entity.getUserId())
                .technicianId(entity.getTechnicianId())
                .technicianName(entity.getTechnicianName())
                .status(entity.getStatus())
                .subtotal(entity.getSubtotal())
                .discountTotal(entity.getDiscountTotal())
                .shippingFee(entity.getShippingFee())
                .taxTotal(entity.getTaxTotal())
                .grandTotal(entity.getGrandTotal())
                .customerName(entity.getCustomerName())
                .customerPhone(entity.getCustomerPhone())
                .shippingAddress(entity.getShippingAddress())
                .paymentMethod(entity.getPaymentMethod())
                .installmentTerm(entity.getInstallmentTerm())
                .installmentBank(entity.getInstallmentBank())
                .installmentFee(entity.getInstallmentFee())
                .monthlyPayment(entity.getMonthlyPayment())
                .promotionId(entity.getPromotion() != null ? entity.getPromotion().getId() : null)
                .totalItems(totalItems)
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }

    private void mapRequestToEntity(OrderRequest req, Order entity) {
        entity.setUserId(req.getUserId());
        if (req.getCartId() != null) {
            Cart cart = cartRepository.findById(req.getCartId())
                    .orElseThrow(() -> new ResourceNotFoundException("Cart not found with id " + req.getCartId()));
            entity.setCart(cart);
        } else {
            entity.setCart(null);
        }
        if (req.getPromotionId() != null) {
            Promotion promotion = promotionRepository.findById(req.getPromotionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Promotion not found with id " + req.getPromotionId()));
            entity.setPromotion(promotion);
        } else {
            entity.setPromotion(null);
        }
        entity.setOrderNumber(req.getOrderNumber());
        entity.setStatus(req.getStatus());
        entity.setShippingFee(req.getShippingFee());
        entity.setTaxTotal(req.getTaxTotal());
        entity.setCustomerName(req.getCustomerName());
        entity.setCustomerPhone(req.getCustomerPhone());
        entity.setShippingAddress(req.getShippingAddress());
        entity.setPaymentMethod(req.getPaymentMethod());
        
        if (req.getPaymentMethod() == com.sum25.chutanphat.orderservice.entity.PaymentMethod.INSTALLMENT && req.getInstallmentParams() != null) {
            entity.setInstallmentBank(req.getInstallmentParams().getBankCode());
            entity.setInstallmentTerm(req.getInstallmentParams().getTerm());
        } else {
            entity.setInstallmentBank(null);
            entity.setInstallmentTerm(null);
            entity.setInstallmentFee(null);
            entity.setMonthlyPayment(null);
        }
    }

    private OrderResponse mapEntityToResponse(Order entity) {
        List<OrderItemResponse> itemResponses = null;
        if (entity.getOrderItems() != null) {
            itemResponses = entity.getOrderItems().stream()
                    .map(this::mapOrderItemToResponse)
                    .collect(Collectors.toList());
        }

        return OrderResponse.builder()
                .id(entity.getId())
                .userId(entity.getUserId())
                .technicianId(entity.getTechnicianId())
                .technicianName(entity.getTechnicianName())
                .cartId(entity.getCart() != null ? entity.getCart().getId() : null)
                .promotionId(entity.getPromotion() != null ? entity.getPromotion().getId() : null)
                .orderNumber(entity.getOrderNumber())
                .status(entity.getStatus())
                .subtotal(entity.getSubtotal())
                .discountTotal(entity.getDiscountTotal())
                .shippingFee(entity.getShippingFee())
                .taxTotal(entity.getTaxTotal())
                .grandTotal(entity.getGrandTotal())
                .customerName(entity.getCustomerName())
                .customerPhone(entity.getCustomerPhone())
                .shippingAddress(entity.getShippingAddress())
                .paymentMethod(entity.getPaymentMethod())
                .installmentTerm(entity.getInstallmentTerm())
                .installmentBank(entity.getInstallmentBank())
                .installmentFee(entity.getInstallmentFee())
                .monthlyPayment(entity.getMonthlyPayment())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .orderItems(itemResponses)
                .build();
    }

    private OrderItemResponse mapOrderItemToResponse(OrderItem entity) {
        return OrderItemResponse.builder()
                .id(entity.getId())
                .orderId(entity.getOrder() != null ? entity.getOrder().getId() : null)
                .productVariantId(entity.getProductVariantId())
                .pcBuildId(entity.getPcBuildId())
                .productNameSnapshot(entity.getProductNameSnapshot())
                .skuSnapshot(entity.getSkuSnapshot())
                .unitPrice(entity.getUnitPrice())
                .quantity(entity.getQuantity())
                .lineTotal(entity.getLineTotal())
                .warrantyPolicyId(entity.getWarrantyPolicyId())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
