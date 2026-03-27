package com.sum25.chutanphat.orderservice.payment.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "payment_transactions", indexes = {
        @Index(name = "idx_payment_txnref", columnList = "vnp_txn_ref", unique = true)
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PaymentTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false, unique = true)
    private com.sum25.chutanphat.orderservice.entity.Order order;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_type", nullable = false, length = 32)
    private PaymentType paymentType;

    @Column(name = "base_amount", precision = 19, scale = 2, nullable = false)
    private BigDecimal baseAmount;

    @Column(name = "interest_rate", precision = 8, scale = 6)
    private BigDecimal interestRate;

    @Column(name = "total_amount", precision = 19, scale = 2, nullable = false)
    private BigDecimal totalAmount;

    @Column(name = "vnp_amount", nullable = false, length = 32)
    private String vnpAmount; // VNPay raw amount = total * 100

    @Column(name = "vnp_txn_ref", nullable = false, unique = true, length = 64)
    private String vnpTxnRef;

    @Column(name = "vnp_response_code", length = 16)
    private String vnpResponseCode;

    @Column(name = "vnp_transaction_no", length = 64)
    private String vnpTransactionNo;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private TransactionStatus status;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    void prePersist() {
        var now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}

