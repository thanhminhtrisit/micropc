package com.sum25.chutanphat.orderservice.repository;

import com.sum25.chutanphat.orderservice.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Integer> {
    List<OrderItem> findByPcBuildId(String pcBuildId);
    List<OrderItem> findByOrder_Id(Integer orderId);
}
