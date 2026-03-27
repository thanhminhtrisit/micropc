package com.sum25.chutanphat.orderservice.payment.scheduler;

import com.sum25.chutanphat.orderservice.payment.entity.PaymentTransaction;
import com.sum25.chutanphat.orderservice.payment.entity.TransactionStatus;
import com.sum25.chutanphat.orderservice.payment.repository.PaymentTransactionRepository;
import com.sum25.chutanphat.orderservice.service.interfaces.CheckoutRollbackService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentTimeoutScheduler {

    private final PaymentTransactionRepository paymentTransactionRepository;
    private final CheckoutRollbackService checkoutRollbackService;

    /**
     * Executes every 5 minutes to scan for PENDING payment transactions
     * that are older than 15 minutes. Rolls them back.
     */
    @Scheduled(fixedRate = 300000)
    public void rollbackExpiredPayments() {
        log.info("Running PaymentTimeoutScheduler to find and rollback expired PENDING payments...");
        
        // Find transactions created more than 15 minutes ago
        LocalDateTime expireTime = LocalDateTime.now().minusMinutes(15);
        List<PaymentTransaction> expiredTransactions = paymentTransactionRepository.findByStatusAndCreatedAtBefore(
                TransactionStatus.PENDING, expireTime
        );

        if (!expiredTransactions.isEmpty()) {
            log.info("Found {} expired PENDING payment transactions.", expiredTransactions.size());
            for (PaymentTransaction tx : expiredTransactions) {
                try {
                    log.info("Rolling back order ID {} associated with expired payment tx ID {}", 
                             tx.getOrder().getId(), tx.getId());
                    checkoutRollbackService.rollbackOrder(tx.getOrder().getId());
                } catch (Exception e) {
                    log.error("Failed to rollback order ID {} due to timeout.", tx.getOrder().getId(), e);
                }
            }
        }
    }
}
