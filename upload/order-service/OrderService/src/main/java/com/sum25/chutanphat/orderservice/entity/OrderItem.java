package com.sum25.chutanphat.orderservice.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "order_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id")
    private Order order;

    @Column(name = "product_variant_id")
    private String productVariantId;

    @Column(name = "pc_build_id")
    private String pcBuildId;

    @Column(name = "product_name_snapshot", columnDefinition = "TEXT")
    private String productNameSnapshot;

    @Column(name = "sku_snapshot", columnDefinition = "TEXT")
    private String skuSnapshot;

    @Column(name = "unit_price")
    private BigDecimal unitPrice;

    @Column(name = "quantity")
    private Integer quantity;

    @Column(name = "line_total")
    private BigDecimal lineTotal;

    @Column(name = "warranty_policy_id")
    private Long warrantyPolicyId;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
