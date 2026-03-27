package com.sum25.chutanphat.orderservice.service.interfaces;

import com.sum25.chutanphat.orderservice.dto.request.PromotionRequest;
import com.sum25.chutanphat.orderservice.dto.response.PromotionResponse;

import java.util.List;

public interface PromotionService {
    PromotionResponse create(PromotionRequest request);

    PromotionResponse getById(Integer id);

    List<PromotionResponse> getAll();

    PromotionResponse update(Integer id, PromotionRequest request);

    void delete(Integer id);
}
