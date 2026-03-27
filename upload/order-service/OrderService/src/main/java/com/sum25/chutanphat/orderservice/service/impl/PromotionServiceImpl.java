package com.sum25.chutanphat.orderservice.service.impl;

import com.sum25.chutanphat.orderservice.dto.request.PromotionRequest;
import com.sum25.chutanphat.orderservice.dto.response.PromotionResponse;
import com.sum25.chutanphat.orderservice.entity.Promotion;
import com.sum25.chutanphat.orderservice.exception.ResourceNotFoundException;
import com.sum25.chutanphat.orderservice.repository.PromotionRepository;
import com.sum25.chutanphat.orderservice.service.interfaces.PromotionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PromotionServiceImpl implements PromotionService {

    private final PromotionRepository promotionRepository;

    @Override
    public PromotionResponse create(PromotionRequest request) {
        Promotion promotion = new Promotion();
        mapRequestToEntity(request, promotion);
        promotion.setCreatedAt(LocalDateTime.now());
        promotion.setUpdatedAt(LocalDateTime.now());

        Promotion saved = promotionRepository.save(promotion);
        return mapEntityToResponse(saved);
    }

    @Override
    public PromotionResponse getById(Integer id) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion not found with id " + id));
        return mapEntityToResponse(promotion);
    }

    @Override
    public List<PromotionResponse> getAll() {
        return promotionRepository.findAll().stream()
                .map(this::mapEntityToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public PromotionResponse update(Integer id, PromotionRequest request) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion not found with id " + id));

        mapRequestToEntity(request, promotion);
        promotion.setUpdatedAt(LocalDateTime.now());

        Promotion saved = promotionRepository.save(promotion);
        return mapEntityToResponse(saved);
    }

    @Override
    public void delete(Integer id) {
        if (!promotionRepository.existsById(id)) {
            throw new ResourceNotFoundException("Promotion not found with id " + id);
        }
        promotionRepository.deleteById(id);
    }

    private void mapRequestToEntity(PromotionRequest req, Promotion entity) {
        entity.setCode(req.getCode());
        entity.setName(req.getName());
        entity.setDiscountType(req.getDiscountType());
        entity.setDiscountValue(req.getDiscountValue());
        entity.setMinOrderAmount(req.getMinOrderAmount());
        entity.setMaxDiscountAmount(req.getMaxDiscountAmount());
        entity.setStartAt(req.getStartAt());
        entity.setEndAt(req.getEndAt());
        entity.setUsageLimit(req.getUsageLimit());
        entity.setPerUserLimit(req.getPerUserLimit());
        entity.setIsActive(req.getIsActive());
    }

    private PromotionResponse mapEntityToResponse(Promotion entity) {
        return PromotionResponse.builder()
                .id(entity.getId())
                .code(entity.getCode())
                .name(entity.getName())
                .discountType(entity.getDiscountType())
                .discountValue(entity.getDiscountValue())
                .minOrderAmount(entity.getMinOrderAmount())
                .maxDiscountAmount(entity.getMaxDiscountAmount())
                .startAt(entity.getStartAt())
                .endAt(entity.getEndAt())
                .usageLimit(entity.getUsageLimit())
                .perUserLimit(entity.getPerUserLimit())
                .isActive(entity.getIsActive())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
