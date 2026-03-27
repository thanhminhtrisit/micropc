package com.sum25.chutanphat.orderservice.payment.service;

import com.sum25.chutanphat.orderservice.client.ProductClient;
import com.sum25.chutanphat.orderservice.payment.config.VnPayProperties;
import com.sum25.chutanphat.orderservice.payment.entity.PaymentTransaction;
import com.sum25.chutanphat.orderservice.payment.entity.TransactionStatus;
import com.sum25.chutanphat.orderservice.payment.repository.PaymentTransactionRepository;
import com.sum25.chutanphat.orderservice.payment.vnpay.VnPaySigner;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Map;

@Service
@Slf4j
public class VnPayIpnHandler {

    private final VnPayProperties props;
    private final PaymentTransactionRepository txRepo;
    private final PaymentService paymentService;
    private final com.sum25.chutanphat.orderservice.service.interfaces.CheckoutRollbackService checkoutRollbackService;
    private final ProductClient productClient;
    private final VnPaySigner signer = new VnPaySigner();

    public VnPayIpnHandler(
            VnPayProperties props,
            PaymentTransactionRepository txRepo,
            PaymentService paymentService,
            com.sum25.chutanphat.orderservice.service.interfaces.CheckoutRollbackService checkoutRollbackService,
            ProductClient productClient) {
        this.props = props;
        this.txRepo = txRepo;
        this.paymentService = paymentService;
        this.checkoutRollbackService = checkoutRollbackService;
        this.productClient = productClient;
    }

    @Transactional
    public IpnResponse handle(Map<String, String> params) {
        if (params == null || params.isEmpty()) return IpnResponse.error("99", "Empty params");
        if (!signer.verify(props.hashSecret(), params)) return IpnResponse.error("97", "Invalid checksum");

        String txnRef = params.get("vnp_TxnRef");
        if (txnRef == null || txnRef.isBlank()) return IpnResponse.error("01", "Missing vnp_TxnRef");

        PaymentTransaction tx = txRepo.findByVnpTxnRef(txnRef).orElse(null);
        if (tx == null) return IpnResponse.error("01", "Order not found");

        if (tx.getStatus() == TransactionStatus.PAID) {
            return IpnResponse.ok();
        }

        if (!amountMatches(params.get("vnp_Amount"), tx.getTotalAmount())) {
            return IpnResponse.error("04", "Invalid amount");
        }

        String responseCode = params.get("vnp_ResponseCode");
        String transactionStatus = params.get("vnp_TransactionStatus");
        tx.setVnpResponseCode(responseCode);
        tx.setVnpTransactionNo(params.get("vnp_TransactionNo"));
        txRepo.save(tx);

        boolean success = "00".equals(responseCode) && "00".equals(transactionStatus);
        if (success) {
            paymentService.markPaidAndInitScheduleIfNeeded(tx);

            // 2PC PHASE 2: COMMIT
            String stockTxnId = tx.getOrder().getStockTransactionId();
            if (stockTxnId != null) {
                try {
                    productClient.confirmReservation(stockTxnId);
                    log.info("2PC COMMIT OK — txnId: {}", stockTxnId);
                } catch (Exception e) {
                    log.error("2PC COMMIT FAILED — txnId: {} (will auto-expire)", stockTxnId, e);
                }
            }
        } else {
            // 2PC PHASE 2: ROLLBACK
            String stockTxnId = tx.getOrder() != null ? tx.getOrder().getStockTransactionId() : null;
            if (stockTxnId != null) {
                try {
                    productClient.cancelReservation(stockTxnId);
                    log.info("2PC ROLLBACK OK — txnId: {}", stockTxnId);
                } catch (Exception e) {
                    log.error("2PC ROLLBACK FAILED — txnId: {}", stockTxnId, e);
                }
            }
            if (tx.getOrder() != null) {
                checkoutRollbackService.rollbackOrder(tx.getOrder().getId());
            }
        }
        return IpnResponse.ok(); // VNPay expects 00 if received/processed
    }

    private static boolean amountMatches(String vnpAmountRaw, BigDecimal expectedTotalVnd) {
        if (vnpAmountRaw == null || vnpAmountRaw.isBlank() || expectedTotalVnd == null) return false;
        try {
            BigDecimal vnpAmount = new BigDecimal(vnpAmountRaw)
                    .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
            return vnpAmount.compareTo(expectedTotalVnd.setScale(2, RoundingMode.HALF_UP)) == 0;
        } catch (Exception ignored) {
            return false;
        }
    }

    public record IpnResponse(String RspCode, String Message) {
        public static IpnResponse ok() {
            return new IpnResponse("00", "Confirm Success");
        }

        public static IpnResponse error(String code, String message) {
            return new IpnResponse(code, message);
        }
    }
}
