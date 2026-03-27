package com.sum25.chutanphat.orderservice;

import com.sum25.chutanphat.orderservice.dto.request.OrderRequest;
import com.sum25.chutanphat.orderservice.dto.response.OrderResponse;
import com.sum25.chutanphat.orderservice.entity.OrderStatus;
import com.sum25.chutanphat.orderservice.service.interfaces.OrderService;
import com.sum25.chutanphat.orderservice.exception.ResourceNotFoundException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest
@ActiveProfiles("test")
class OrderServiceIntegrationTest {

    @Autowired
    private OrderService orderService;

    @Test
    void testOrderCrudOperations() {
        // 1. Create Request
        OrderRequest request = OrderRequest.builder()
                .userId("1")
                .orderNumber("ORD-123")
                .status(OrderStatus.PENDING)
                .build();

        // CREATE
        OrderResponse created = orderService.create(request);
        assertThat(created.getId()).isNotNull();
        assertThat(created.getOrderNumber()).isEqualTo("ORD-123");
        assertThat(created.getStatus()).isEqualTo(OrderStatus.PENDING);

        // READ
        OrderResponse fetched = orderService.getById(created.getId());
        assertThat(fetched.getId()).isEqualTo(created.getId());

        // READ ALL
        List<OrderResponse> all = orderService.getAll();
        assertThat(all).isNotEmpty();

        // UPDATE
        request.setStatus(OrderStatus.DELIVERED);
        OrderResponse updated = orderService.update(created.getId(), request);
        assertThat(updated.getStatus()).isEqualTo(OrderStatus.DELIVERED);

        // DELETE
        orderService.delete(updated.getId());

        // VERIFY DELETION
        assertThrows(ResourceNotFoundException.class, () -> orderService.getById(updated.getId()));
    }
}
