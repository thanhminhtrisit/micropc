package com.sum25.chutanphat.orderservice.controller;

import com.sum25.chutanphat.orderservice.dto.request.OrderRequest;
import com.sum25.chutanphat.orderservice.dto.response.OrderHistoryResponse;
import com.sum25.chutanphat.orderservice.dto.response.OrderResponse;
import com.sum25.chutanphat.orderservice.entity.OrderStatus;
import com.sum25.chutanphat.orderservice.service.interfaces.OrderService;
import com.sum25.chutanphat.orderservice.utils.AuthUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;

import java.time.LocalDateTime;
import java.util.List;
import com.sum25.chutanphat.orderservice.client.ProductClient;
import com.sum25.chutanphat.orderservice.entity.Order;
import com.sum25.chutanphat.orderservice.repository.OrderRepository;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
@Slf4j
public class OrderController {

    private final OrderService orderService;
    private final ProductClient productClient;
    private final OrderRepository orderRepository;

    @PostMapping
    public ResponseEntity<OrderResponse> createOrder(@RequestBody OrderRequest request) {
        OrderResponse response = orderService.create(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderResponse> getOrderById(@PathVariable Integer id) {
        OrderResponse response = orderService.getById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<OrderResponse>> getAllOrders() {
        List<OrderResponse> response = orderService.getAll();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<List<OrderResponse>> getMyOrders(HttpServletRequest request) {
        String userId = AuthUtils.getUserIdFromRequest(request);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        List<OrderResponse> response = orderService.getMyOrders(userId);
        return ResponseEntity.ok(response);
    }

    // ===== Transaction History =====

    /**
     * GET /api/v1/orders/me/history
     * Returns a paginated transaction history for the authenticated user.
     *
     * Query params (all optional):
     *   status  – filter by OrderStatus (e.g. PAID, DELIVERED)
     *   from    – start of date range (ISO 8601, e.g. 2025-01-01T00:00:00)
     *   to      – end   of date range (ISO 8601, e.g. 2025-12-31T23:59:59)
     *   page    – zero-based page index (default 0)
     *   size    – page size (default 10)
     */
    @GetMapping("/me/history")
    public ResponseEntity<Page<OrderHistoryResponse>> getTransactionHistory(
            HttpServletRequest request,
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {

        String userId = AuthUtils.getUserIdFromRequest(request);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Page<OrderHistoryResponse> history =
                orderService.getTransactionHistory(userId, status, from, to, page, size);
        return ResponseEntity.ok(history);
    }

    /**
     * Admin/Staff xác nhận đơn hàng → 2PC COMMIT (confirm stock)
     * Dùng cho: COD orders, hoặc bất kỳ đơn hàng nào cần xác nhận thủ công
     */
    @PutMapping("/{orderId}/confirm")
    public ResponseEntity<?> confirmOrder(@PathVariable Integer orderId, HttpServletRequest request) {
        // Kiểm tra quyền admin
        if (!AuthUtils.isAdminFromRequest(request)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(java.util.Map.of("error", "Chỉ admin mới có quyền xác nhận đơn hàng"));
        }

        Order order = orderRepository.findById(orderId).orElse(null);
        if (order == null) {
            return ResponseEntity.notFound().build();
        }

        if (order.getStatus() != OrderStatus.PENDING) {
            return ResponseEntity.badRequest()
                    .body(java.util.Map.of("error", "Đơn hàng không ở trạng thái PENDING, hiện tại: " + order.getStatus()));
        }

        // 2PC PHASE 2 COMMIT — Confirm stock reservation
        if (order.getStockTransactionId() != null) {
            try {
                productClient.confirmReservation(order.getStockTransactionId());
                log.info("2PC PHASE 2 COMMIT (Admin Confirm) — Stock confirmed, txnId: {}", order.getStockTransactionId());
            } catch (Exception e) {
                log.error("2PC PHASE 2 COMMIT FAILED — txnId: {}", order.getStockTransactionId(), e);
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(java.util.Map.of("error", "Không thể xác nhận tồn kho. Vui lòng thử lại."));
            }
        }

        // Cập nhật trạng thái đơn hàng
        order.setStatus(OrderStatus.CONFIRMED);
        order.setUpdatedAt(java.time.LocalDateTime.now());
        orderRepository.save(order);

        log.info("Order #{} confirmed by admin", orderId);
        return ResponseEntity.ok(java.util.Map.of(
                "message", "Đơn hàng đã được xác nhận",
                "orderId", orderId,
                "status", "CONFIRMED"
        ));
    }

    /**
     * Admin/Staff hủy đơn hàng → 2PC ROLLBACK (cancel stock, hoàn lại)
     */
    @PutMapping("/{orderId}/cancel")
    public ResponseEntity<?> cancelOrder(@PathVariable Integer orderId, HttpServletRequest request) {
        // Kiểm tra quyền admin
        if (!AuthUtils.isAdminFromRequest(request)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(java.util.Map.of("error", "Chỉ admin mới có quyền hủy đơn hàng"));
        }

        Order order = orderRepository.findById(orderId).orElse(null);
        if (order == null) {
            return ResponseEntity.notFound().build();
        }

        if (order.getStatus() == OrderStatus.CANCELLED) {
            return ResponseEntity.badRequest()
                    .body(java.util.Map.of("error", "Đơn hàng đã bị hủy trước đó"));
        }

        // 2PC PHASE 2 ROLLBACK — Cancel stock reservation (hoàn stock)
        if (order.getStockTransactionId() != null) {
            try {
                productClient.cancelReservation(order.getStockTransactionId());
                log.info("2PC PHASE 2 ROLLBACK (Admin Cancel) — Stock cancelled, txnId: {}", order.getStockTransactionId());
            } catch (Exception e) {
                log.error("2PC PHASE 2 ROLLBACK FAILED — txnId: {}", order.getStockTransactionId(), e);
                // Vẫn tiếp tục cancel order, scheduler sẽ xử lý stock sau
            }
        }

        // Cập nhật trạng thái đơn hàng
        order.setStatus(OrderStatus.CANCELLED);
        order.setUpdatedAt(java.time.LocalDateTime.now());
        orderRepository.save(order);

        log.info("Order #{} cancelled by admin", orderId);
        return ResponseEntity.ok(java.util.Map.of(
                "message", "Đơn hàng đã bị hủy, stock đã hoàn lại",
                "orderId", orderId,
                "status", "CANCELLED"
        ));
    }

    // ===== Admin Transaction History =====

    /**
     * GET /api/v1/orders/admin/history
     * Returns a paginated transaction history across ALL users (admin only).
     *
     * Query params (all optional):
     *   userId  – drill into a specific user's orders
     *   status  – filter by OrderStatus (e.g. PAID, DELIVERED)
     *   from    – start of date range (ISO 8601, e.g. 2025-01-01T00:00:00)
     *   to      – end   of date range (ISO 8601, e.g. 2025-12-31T23:59:59)
     *   page    – zero-based page index (default 0)
     *   size    – page size (default 10)
     */
    @GetMapping("/admin/history")
    public ResponseEntity<Page<OrderHistoryResponse>> getAdminTransactionHistory(
            HttpServletRequest request,
            @RequestParam(required = false) String userId,
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {

        if (!AuthUtils.isAdminFromRequest(request)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        Page<OrderHistoryResponse> history =
                orderService.getAdminTransactionHistory(userId, status, from, to, keyword, page, size);
        return ResponseEntity.ok(history);
    }

    @PutMapping("/{id}")
    public ResponseEntity<OrderResponse> updateOrder(@PathVariable Integer id, @RequestBody OrderRequest request) {
        OrderResponse response = orderService.update(id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOrder(@PathVariable Integer id) {
        orderService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // ===== Assign / Remove Promotion =====

    @PatchMapping("/{orderId}/promotion/{promotionId}")
    public ResponseEntity<OrderResponse> assignPromotion(@PathVariable Integer orderId,
                                                          @PathVariable Integer promotionId) {
        OrderResponse response = orderService.assignPromotion(orderId, promotionId);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{orderId}/promotion")
    public ResponseEntity<OrderResponse> removePromotion(@PathVariable Integer orderId) {
        OrderResponse response = orderService.removePromotion(orderId);
        return ResponseEntity.ok(response);
    }

    // ===== Assign / Remove OrderItem =====

    @PatchMapping("/{orderId}/items/{orderItemId}")
    public ResponseEntity<OrderResponse> assignOrderItem(@PathVariable Integer orderId,
                                                          @PathVariable Integer orderItemId) {
        OrderResponse response = orderService.assignOrderItem(orderId, orderItemId);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{orderId}/items/{orderItemId}")
    public ResponseEntity<OrderResponse> removeOrderItem(@PathVariable Integer orderId,
                                                          @PathVariable Integer orderItemId) {
        OrderResponse response = orderService.removeOrderItem(orderId, orderItemId);
        return ResponseEntity.ok(response);
    }

    // ===== Technician & Completion =====

    @PatchMapping("/by-pc-build/{pcBuildId}/assign-technician")
    public ResponseEntity<OrderResponse> assignTechnicianByPcBuildId(
            @PathVariable String pcBuildId,
            @RequestParam String technicianId,
            @RequestParam String technicianName) {
        OrderResponse response = orderService.assignTechnicianByPcBuildId(pcBuildId, technicianId, technicianName);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/complete")
    public ResponseEntity<OrderResponse> completeOrder(@PathVariable Integer id) {
        OrderResponse response = orderService.completeOrder(id);
        return ResponseEntity.ok(response);
    }
}
