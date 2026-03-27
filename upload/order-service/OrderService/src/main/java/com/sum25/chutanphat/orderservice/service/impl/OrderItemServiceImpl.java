package com.sum25.chutanphat.orderservice.service.impl;

import com.sum25.chutanphat.orderservice.dto.request.OrderItemRequest;
import com.sum25.chutanphat.orderservice.dto.response.OrderItemResponse;
import com.sum25.chutanphat.orderservice.entity.Order;
import com.sum25.chutanphat.orderservice.entity.OrderItem;
import com.sum25.chutanphat.orderservice.exception.ResourceNotFoundException;
import com.sum25.chutanphat.orderservice.repository.OrderItemRepository;
import com.sum25.chutanphat.orderservice.repository.OrderRepository;
import com.sum25.chutanphat.orderservice.service.interfaces.OrderItemService;
import com.sum25.chutanphat.orderservice.service.interfaces.OrderService;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import com.sum25.chutanphat.orderservice.client.ProductClient;
import com.sum25.chutanphat.orderservice.dto.response.ProductVariantDto;
import feign.FeignException;

@Service
public class OrderItemServiceImpl implements OrderItemService {

    private final OrderItemRepository orderItemRepository;
    private final OrderRepository orderRepository;
    private final OrderService orderService;
    private final ProductClient productClient;

    public OrderItemServiceImpl(OrderItemRepository orderItemRepository,
                                OrderRepository orderRepository,
                                @Lazy OrderService orderService,
                                ProductClient productClient) {
        this.orderItemRepository = orderItemRepository;
        this.orderRepository = orderRepository;
        this.orderService = orderService;
        this.productClient = productClient;
    }

    @Override
    public OrderItemResponse create(OrderItemRequest request) {
        OrderItem orderItem = new OrderItem();
        mapRequestToEntity(request, orderItem);
        // Auto-calculate lineTotal = unitPrice * quantity
        if (orderItem.getUnitPrice() != null && orderItem.getQuantity() != null) {
            orderItem.setLineTotal(orderItem.getUnitPrice().multiply(BigDecimal.valueOf(orderItem.getQuantity())));
        }
        orderItem.setCreatedAt(LocalDateTime.now());
        orderItem.setUpdatedAt(LocalDateTime.now());

        OrderItem saved = orderItemRepository.save(orderItem);

        // Recalculate order's grandTotal
        if (saved.getOrder() != null) {
            orderService.recalculateGrandTotal(saved.getOrder().getId());
        }

        return mapEntityToResponse(saved);
    }

    @Override
    public OrderItemResponse getById(Integer id) {
        OrderItem orderItem = orderItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("OrderItem not found with id " + id));
        return mapEntityToResponse(orderItem);
    }

    @Override
    public List<OrderItemResponse> getAll() {
        return orderItemRepository.findAll().stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<OrderItemResponse> getByOrderId(Integer orderId) {
        return orderItemRepository.findByOrder_Id(orderId).stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public OrderItemResponse update(Integer id, OrderItemRequest request) {
        OrderItem orderItem = orderItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("OrderItem not found with id " + id));

        mapRequestToEntity(request, orderItem);

        if (orderItem.getUnitPrice() != null && orderItem.getQuantity() != null) {
            orderItem.setLineTotal(orderItem.getUnitPrice().multiply(BigDecimal.valueOf(orderItem.getQuantity())));
        }
        orderItem.setUpdatedAt(LocalDateTime.now());

        OrderItem saved = orderItemRepository.save(orderItem);


        if (saved.getOrder() != null) {
            orderService.recalculateGrandTotal(saved.getOrder().getId());
        }

        return mapEntityToResponse(saved);
    }

    @Override
    public void delete(Integer id) {
        OrderItem orderItem = orderItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("OrderItem not found with id " + id));

        Integer orderId = orderItem.getOrder() != null ? orderItem.getOrder().getId() : null;
        orderItemRepository.deleteById(id);

        if (orderId != null) {
            orderService.recalculateGrandTotal(orderId);
        }
    }

    private void mapRequestToEntity(OrderItemRequest req, OrderItem entity) {
        if (req.getOrderId() != null) {
            Order order = orderRepository.findById(req.getOrderId())
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found with id " + req.getOrderId()));
            entity.setOrder(order);
        }
        
        // Fetch Product Variant from ProductService via Feign Client
        if (req.getProductVariantId() != null) {
            try {
                ProductVariantDto productVariant = productClient.getProductVariantById(String.valueOf(req.getProductVariantId())).getBody();
                if (productVariant != null) {
                    entity.setProductVariantId(req.getProductVariantId());
                    entity.setProductNameSnapshot(productVariant.getName());
                    entity.setSkuSnapshot(productVariant.getSku());
                    entity.setUnitPrice(productVariant.getPrice());
                }
            } catch (FeignException.NotFound ex) {
                throw new ResourceNotFoundException("Product Variant not found with id " + req.getProductVariantId());
            } catch (Exception ex) {
                // Fallback or throw custom exception
                throw new RuntimeException("Error fetching product variant details: " + ex.getMessage());
            }
        }
        
        entity.setQuantity(req.getQuantity());
        entity.setWarrantyPolicyId(req.getWarrantyPolicyId());
    }

    private OrderItemResponse mapEntityToResponse(OrderItem entity) {
        return OrderItemResponse.builder()
                .id(entity.getId())
                .orderId(entity.getOrder() != null ? entity.getOrder().getId() : null)
                .productVariantId(entity.getProductVariantId())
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
