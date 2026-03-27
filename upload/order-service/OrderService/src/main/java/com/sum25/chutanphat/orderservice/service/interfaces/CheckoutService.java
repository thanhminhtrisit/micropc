package com.sum25.chutanphat.orderservice.service.interfaces;

import com.sum25.chutanphat.orderservice.dto.request.CheckoutRequest;
import com.sum25.chutanphat.orderservice.dto.response.CheckoutResponse;

public interface CheckoutService {

    /**
     * Converts a user's active cart into an Order, applies promotions, and generates
     * a VNPay URL for payment.
     *
     * @param userId  The ID of the user requesting checkout
     * @param request Form data like promotionId, shipping fee, etc.
     * @param servletRequest The HttpServletRequest (to build VNPay redirect URL)
     * @return CheckoutResponse containing order info and VNPay URL
     */
    CheckoutResponse checkout(String userId, CheckoutRequest request, jakarta.servlet.http.HttpServletRequest servletRequest);
}
