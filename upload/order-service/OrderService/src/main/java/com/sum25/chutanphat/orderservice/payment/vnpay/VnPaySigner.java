package com.sum25.chutanphat.orderservice.payment.vnpay;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;

/**
 * Builds canonical query (sorted by key) and signs/verifies VNPay HMAC-SHA512.
 */
public class VnPaySigner {

    public String buildCanonicalQuery(Map<String, String> params) {
        List<String> keys = new ArrayList<>(params.keySet());
        Collections.sort(keys);

        StringBuilder sb = new StringBuilder();
        for (String key : keys) {
            String value = params.get(key);
            if (value == null || value.isBlank()) continue;
            if (!sb.isEmpty()) sb.append('&');
            sb.append(urlEncode(key)).append('=').append(urlEncode(value));
        }
        return sb.toString();
    }

    public String sign(String hashSecret, Map<String, String> params) {
        String data = buildCanonicalQuery(params);
        return VnPayCrypto.hmacSha512Hex(hashSecret, data);
    }

    public boolean verify(String hashSecret, Map<String, String> receivedParams) {
        String secureHash = receivedParams.get("vnp_SecureHash");
        if (secureHash == null || secureHash.isBlank()) return false;

        Map<String, String> signingParams = new HashMap<>(receivedParams);
        signingParams.remove("vnp_SecureHash");
        signingParams.remove("vnp_SecureHashType");

        String expected = sign(hashSecret, signingParams);
        return expected.equalsIgnoreCase(secureHash);
    }

    private static String urlEncode(String s) {
        return URLEncoder.encode(s, StandardCharsets.UTF_8);
    }
}

