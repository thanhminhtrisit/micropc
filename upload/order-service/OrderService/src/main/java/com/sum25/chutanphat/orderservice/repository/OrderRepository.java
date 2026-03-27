package com.sum25.chutanphat.orderservice.repository;

import com.sum25.chutanphat.orderservice.entity.Order;
import com.sum25.chutanphat.orderservice.entity.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Integer> {

    List<Order> findByUserIdOrderByCreatedAtDesc(String userId);

    // ===== User Transaction History =====
    @Query("""
            SELECT o FROM Order o
            WHERE o.userId = :userId
              AND (:status IS NULL OR o.status = :status)
              AND (:from IS NULL OR o.createdAt >= :from)
              AND (:to   IS NULL OR o.createdAt <= :to)
            ORDER BY o.createdAt DESC
            """)
    Page<Order> findTransactionHistory(
            @Param("userId") String userId,
            @Param("status") OrderStatus status,
            @Param("from")   LocalDateTime from,
            @Param("to")     LocalDateTime to,
            Pageable pageable
    );

    // ===== Admin Transaction History (all users) =====
    @Query("""
            SELECT o FROM Order o
            WHERE (:userId IS NULL OR o.userId = :userId)
              AND (:status IS NULL OR o.status = :status)
              AND (:from   IS NULL OR o.createdAt >= :from)
              AND (:to     IS NULL OR o.createdAt <= :to)
              AND (:keyword IS NULL OR 
                   LOWER(o.orderNumber) LIKE LOWER(CONCAT('%', :keyword, '%')) OR 
                   LOWER(o.customerName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR 
                   o.customerPhone LIKE CONCAT('%', :keyword, '%'))
            ORDER BY o.createdAt DESC
            """)
    Page<Order> findAllTransactionHistory(
            @Param("userId") String userId,
            @Param("status") OrderStatus status,
            @Param("from")   LocalDateTime from,
            @Param("to")     LocalDateTime to,
            @Param("keyword") String keyword,
            Pageable pageable
    );

    // ===== Dashboard Aggregations =====
    
    @Query("SELECT COUNT(o) FROM Order o WHERE o.createdAt >= :from AND o.createdAt <= :to")
    long countOrdersInDateRange(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.status IN :statuses")
    long countOrdersByStatuses(@Param("statuses") List<OrderStatus> statuses);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.status = :status AND o.updatedAt >= :from AND o.updatedAt <= :to")
    long countOrdersByStatusAndDateRange(@Param("status") OrderStatus status, @Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    @Query("SELECT COALESCE(SUM(o.grandTotal), 0) FROM Order o WHERE o.status IN :validStatuses AND o.createdAt >= :from AND o.createdAt <= :to")
    BigDecimal sumRevenueInDateRange(@Param("validStatuses") List<OrderStatus> validStatuses, @Param("from") LocalDateTime from, @Param("to") LocalDateTime to);
}
