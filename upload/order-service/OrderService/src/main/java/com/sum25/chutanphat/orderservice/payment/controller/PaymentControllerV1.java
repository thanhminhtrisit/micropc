package com.sum25.chutanphat.orderservice.payment.controller;

import com.sum25.chutanphat.orderservice.payment.dto.CreatePaymentRequest;
import com.sum25.chutanphat.orderservice.payment.dto.CreatePaymentResponse;
import com.sum25.chutanphat.orderservice.payment.service.PaymentService;
import com.sum25.chutanphat.orderservice.payment.service.VnPayIpnHandler;
import com.sum25.chutanphat.orderservice.payment.vnpay.VnPaySigner;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/payment")
public class PaymentControllerV1 {

    private final PaymentService paymentService;
    private final VnPayIpnHandler ipnHandler;
    private final com.sum25.chutanphat.orderservice.payment.config.VnPayProperties props;

    public PaymentControllerV1(
            PaymentService paymentService,
            VnPayIpnHandler ipnHandler,
            com.sum25.chutanphat.orderservice.payment.config.VnPayProperties props
    ) {
        this.paymentService = paymentService;
        this.ipnHandler = ipnHandler;
        this.props = props;
    }

    @PostMapping(value = "/create", consumes = MediaType.APPLICATION_JSON_VALUE)
    public CreatePaymentResponse create(@RequestBody CreatePaymentRequest request, HttpServletRequest servletRequest) {
        return paymentService.create(request, servletRequest);
    }

    @GetMapping("/vnpay-ipn")
    public VnPayIpnHandler.IpnResponse vnpayIpn(@RequestParam Map<String, String> allParams) {
        return ipnHandler.handle(allParams);
    }

    /**
     * FE gọi endpoint này sau khi VNPay redirect browser về localhost:5173/checkout/vnpay-return.
     * Vì VNPay IPN không về được localhost (sandbox), endpoint này đóng vai trò trigger 2PC Phase 2:
     * - vnp_ResponseCode=00 → confirmReservation (COMMIT)
     * - vnp_ResponseCode!=00 → cancelReservation + rollback order (ROLLBACK)
     * VnPayIpnHandler.handle() đã có đủ logic + idempotency (skip nếu đã PAID).
     */
    @GetMapping("/vnpay-return")
    public Map<String, Object> vnpayReturn(@RequestParam Map<String, String> allParams) {
        VnPayIpnHandler.IpnResponse ipnResult = ipnHandler.handle(allParams);
        boolean checksumValid = "00".equals(ipnResult.RspCode());
        boolean paymentSuccess = "00".equals(allParams.get("vnp_ResponseCode"))
                && "00".equals(allParams.get("vnp_TransactionStatus"));
        return Map.of(
                "success", paymentSuccess,
                "vnp_TxnRef", allParams.getOrDefault("vnp_TxnRef", ""),
                "vnp_ResponseCode", allParams.getOrDefault("vnp_ResponseCode", ""),
                "rspCode", ipnResult.RspCode(),
                "message", ipnResult.Message(),
                "checksumValid", checksumValid
        );
    }
}

