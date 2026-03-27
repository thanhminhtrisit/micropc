package com.sum25.chutanphat.orderservice.payment.repository;

import com.sum25.chutanphat.orderservice.payment.entity.PaymentTransaction;
import com.sum25.chutanphat.orderservice.payment.entity.TransactionStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, Long> {
    Optional<PaymentTransaction> findByVnpTxnRef(String vnpTxnRef);
    List<PaymentTransaction> findByStatusAndCreatedAtBefore(TransactionStatus status, LocalDateTime time);
}

