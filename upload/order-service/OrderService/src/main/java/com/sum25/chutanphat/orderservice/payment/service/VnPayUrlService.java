package com.sum25.chutanphat.orderservice.payment.service;

import com.sum25.chutanphat.orderservice.payment.config.VnPayProperties;
import com.sum25.chutanphat.orderservice.payment.entity.PaymentTransaction;
import com.sum25.chutanphat.orderservice.payment.vnpay.VnPaySigner;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@Service
public class VnPayUrlService {

    private static final DateTimeFormatter VNPAY_DATE_FMT = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private final VnPayProperties props;
    private final VnPaySigner signer = new VnPaySigner();

    public VnPayUrlService(VnPayProperties props) {
        this.props = props;
    }

    public String buildPaymentUrl(PaymentTransaction tx, HttpServletRequest request) {
        int expireMinutes = props.expireMinutes() == null ? 15 : props.expireMinutes();
        var now = LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        var expire = now.plusMinutes(expireMinutes);

        Map<String, String> params = new HashMap<>();
        params.put("vnp_Version", "2.1.0");
        params.put("vnp_Command", "pay");
        params.put("vnp_TmnCode", props.tmnCode());
        params.put("vnp_Amount", tx.getVnpAmount());
        params.put("vnp_CurrCode", "VND");
        params.put("vnp_TxnRef", tx.getVnpTxnRef());
        params.put("vnp_OrderInfo", "Payment#" + tx.getId() + " type=" + tx.getPaymentType());
        params.put("vnp_OrderType", "other");
        params.put("vnp_Locale", "vn");
        params.put("vnp_ReturnUrl", props.returnUrl());
        params.put("vnp_IpAddr", clientIp(request));
        params.put("vnp_CreateDate", now.format(VNPAY_DATE_FMT));
        params.put("vnp_ExpireDate", expire.format(VNPAY_DATE_FMT));

        String secureHash = signer.sign(props.hashSecret(), params);
        String query = signer.buildCanonicalQuery(params) + "&vnp_SecureHash=" + secureHash;
        return props.url() + "?" + query;
    }

    /**
     * VNPay requires vnp_Amount as integer string = VND * 100, rounded to nearest integer.
     */
    public String toVnpAmountRaw(BigDecimal amountVnd) {
        if (amountVnd == null) throw new IllegalArgumentException("amount is required");
        return amountVnd.multiply(new BigDecimal("100"))
                .setScale(0, RoundingMode.HALF_UP)
                .toPlainString();
    }

    private static String clientIp(HttpServletRequest request) {
        if (request == null) return "127.0.0.1";
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) return xff.split(",")[0].trim();
        return request.getRemoteAddr();
    }
}

