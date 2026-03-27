package sum25.vohoangtrung.productservice.service.pcbuild;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sum25.vohoangtrung.productservice.document.PcBuild;
import sum25.vohoangtrung.productservice.document.PcBuildItem;
import sum25.vohoangtrung.productservice.document.PcBuildStatus;
import sum25.vohoangtrung.productservice.document.PcType;
import sum25.vohoangtrung.productservice.document.PcTypeSlot;
import sum25.vohoangtrung.productservice.dto.pcbuild.PcBuildCartRequest;
import sum25.vohoangtrung.productservice.exception.ResourceNotFoundException;
import sum25.vohoangtrung.productservice.repository.PcBuildItemRepository;
import sum25.vohoangtrung.productservice.repository.PcBuildRepository;
import sum25.vohoangtrung.productservice.repository.PcTypeRepository;
import sum25.vohoangtrung.productservice.repository.PcTypeSlotRepository;
import sum25.vohoangtrung.productservice.repository.ProductVariantRepository;
import sum25.vohoangtrung.productservice.document.ProductVariant;
import sum25.vohoangtrung.productservice.client.OrderClient;
import sum25.vohoangtrung.productservice.dto.pcbuild.PcBuildCartItemRequest;
import org.springframework.http.ResponseEntity;
import java.util.Map;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class PcBuildService {

    private final PcTypeRepository pcTypeRepository;
    private final PcTypeSlotRepository pcTypeSlotRepository;
    private final PcBuildRepository pcBuildRepository;
    private final PcBuildItemRepository pcBuildItemRepository;
    private final ProductVariantRepository productVariantRepository;
    private final OrderClient orderClient;

    private void createCartItemsForBuild(String userId, String pcBuildId, List<PcBuildItem> items) {
        try {
            // 1. Lấy cartId của user
            ResponseEntity<Object> cartResponse = orderClient.getMyCart();

            // parse cartId từ response body (Map)
            Object resBody = cartResponse.getBody();
            if (!(resBody instanceof Map)) {
                log.error("Failed to get valid response body for cart user {}", userId);
                return;
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> body = (Map<String, Object>) resBody;
            Object dataNode = body.get("data");
            Integer cartId = null;
            if (dataNode instanceof Map) {
                Object idObj = ((Map<?, ?>) dataNode).get("id");
                if (idObj instanceof Number) {
                    cartId = ((Number) idObj).intValue();
                }
            }

            if (cartId == null) {
                log.error("Failed to parse cartId from getMyCart response for user {}", userId);
                return;
            }

            // 2. Tạo CartItem cho mỗi PcBuildItem
            for (PcBuildItem item : items) {
                if (item.getProductVariantId() == null) continue;

                PcBuildCartItemRequest req = PcBuildCartItemRequest.builder()
                    .cartId(cartId)
                    .productVariantId(item.getProductVariantId())
                    .pcBuildId(pcBuildId)
                    .quantity(item.getQuantity() != null ? item.getQuantity() : 1)
                    .unitPriceSnapshot(item.getUnitPriceSnapshot())
                    .build();

                orderClient.createCartItem(req);
            }
            log.info("Created {} CartItems for PcBuild {}", items.size(), pcBuildId);
        } catch (Exception e) {
            log.error("Failed to create CartItems for PcBuild {}: {}", pcBuildId, e.getMessage());
            // Không throw để tránh rollback PcBuild — FE có thể retry
        }
    }

    public List<PcType> getAvailablePcTypes() {
        return pcTypeRepository.findAll();
    }

    public List<PcTypeSlot> getPcTypeSlots(String pcTypeId) {
        if (!pcTypeRepository.existsById(pcTypeId)) {
            throw new ResourceNotFoundException("PcType not found with id: " + pcTypeId);
        }
        return pcTypeSlotRepository.findByPcTypeIdOrderBySortOrderAsc(pcTypeId);
    }

    @Transactional
    public PcBuild saveBuildToCart(String userId, PcBuildCartRequest request) {
        PcType pcType = pcTypeRepository.findById(request.getPcTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("PcType not found"));

        // Step 1: Create PcBuild record
        PcBuild build = PcBuild.builder()
                .userId(userId)
                .pcTypeId(pcType.getId())
                .name(request.getName() != null ? request.getName() : "Custom " + pcType.getName() + " Build")
                .description(request.getDescription())
                .status(PcBuildStatus.DRAFT) // Adding to cart means it's a draft until checkout
                .totalEstimated(BigDecimal.ZERO)
                .build();
        
        build = pcBuildRepository.save(build);

        // Step 2: Create PcBuildItem records and calculate total
        BigDecimal total = BigDecimal.ZERO;
        
        for (PcBuildCartRequest.SelectedVariant item : request.getSelectedVariants()) {
            
            // Get real price from DB
            ProductVariant variant = productVariantRepository.findById(item.getProductVariantId())
                    .orElseThrow(() -> new ResourceNotFoundException("ProductVariant not found: " + item.getProductVariantId()));
            
            BigDecimal currentUnitPrice = variant.getPrice() != null ? variant.getPrice() : BigDecimal.ZERO;
            
            PcBuildItem buildItem = PcBuildItem.builder()
                    .pcBuildId(build.getId())
                    .pcTypeSlotId(item.getPcTypeSlotId())
                    .productVariantId(item.getProductVariantId())
                    .quantity(item.getQuantity())
                    .unitPriceSnapshot(currentUnitPrice)
                    .build();
                    
            pcBuildItemRepository.save(buildItem);
            
            BigDecimal itemTotal = currentUnitPrice.multiply(BigDecimal.valueOf(item.getQuantity()));
            total = total.add(itemTotal);
        }
        // Update total
        build.setTotalEstimated(total);
        build = pcBuildRepository.save(build);

        List<PcBuildItem> savedItems = pcBuildItemRepository.findByPcBuildId(build.getId());
        createCartItemsForBuild(userId, build.getId(), savedItems);
        return build;
    }

    @Transactional
    public PcBuild saveAiBuild(String userId, sum25.vohoangtrung.productservice.dto.pcbuild.AiPcBuildSaveRequest request) {
        PcType pcType = pcTypeRepository.findById(request.getPcTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("PcType not found"));

        List<PcTypeSlot> slots = pcTypeSlotRepository.findByPcTypeIdOrderBySortOrderAsc(pcType.getId());

        String buildName = request.getName();
        if (buildName == null || buildName.isEmpty()) {
            buildName = "AI Auto " + pcType.getName() + " Build";
        }

        String buildDesc = request.getDescription();
        if (buildDesc == null || buildDesc.isEmpty()) {
            buildDesc = request.getAiResponse().getReasoning(); // Dùng luôn reasoning làm mô tả để xem lại
        }

        PcBuild build = PcBuild.builder()
                .userId(userId)
                .pcTypeId(pcType.getId())
                .name(buildName)
                .description(buildDesc)
                .status(PcBuildStatus.DRAFT) 
                .totalEstimated(BigDecimal.ZERO)
                .build();
        
        build = pcBuildRepository.save(build);

        BigDecimal total = BigDecimal.ZERO;

        for (sum25.vohoangtrung.productservice.dto.pcbuild.AiPcBuildResponse.Component aiComp : request.getAiResponse().getComponents()) {
            // Find matching slot by categorySlug vs slotCode (Case insensitive)
            PcTypeSlot matchingSlot = slots.stream()
                    .filter(s -> s.getSlotCode() != null && s.getSlotCode().equalsIgnoreCase(aiComp.getCategoryId()))
                    .findFirst()
                    .orElse(null);

            // Get real price from DB if variant exists
            BigDecimal realPrice = aiComp.getPrice() != null ? aiComp.getPrice() : BigDecimal.ZERO;
            if (aiComp.getVariantId() != null) {
                ProductVariant variant = productVariantRepository.findById(aiComp.getVariantId()).orElse(null);
                if (variant != null && variant.getPrice() != null) {
                    realPrice = variant.getPrice();
                }
            }

            String slotId = matchingSlot != null ? matchingSlot.getId() : ("unmapped_" + aiComp.getCategoryId());

            PcBuildItem buildItem = PcBuildItem.builder()
                    .pcBuildId(build.getId())
                    .pcTypeSlotId(slotId)
                    .productVariantId(aiComp.getVariantId())
                    .quantity(1) 
                    .unitPriceSnapshot(realPrice)
                    .build();
                    
            pcBuildItemRepository.save(buildItem);
            total = total.add(realPrice);

            if (matchingSlot == null) {
                log.warn("Could not map AI category {} to any PcTypeSlot for pcTypeId: {}. Saved as unmapped.", aiComp.getCategoryId(), pcType.getId());
            }
        }

        build.setTotalEstimated(total);
        build = pcBuildRepository.save(build);

        List<PcBuildItem> savedItems = pcBuildItemRepository.findByPcBuildId(build.getId());
        createCartItemsForBuild(userId, build.getId(), savedItems);
        return build;
    }

    public PcBuild getBuildById(String id) {
        return pcBuildRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PC Build not found with id: " + id));
    }

    public sum25.vohoangtrung.productservice.dto.pcbuild.PcBuildDetailResponse getBuildDetailById(String id) {
        PcBuild build = getBuildById(id);
        List<PcBuildItem> items = pcBuildItemRepository.findByPcBuildId(id);

        return sum25.vohoangtrung.productservice.dto.pcbuild.PcBuildDetailResponse.builder()
                .id(build.getId())
                .userId(build.getUserId())
                .pcTypeId(build.getPcTypeId())
                .name(build.getName())
                .description(build.getDescription())
                .totalEstimated(build.getTotalEstimated())
                .status(build.getStatus())
                .staffId(build.getStaffId())
                .staffName(build.getStaffName())
                .assignedBy(build.getAssignedBy())
                .claimedAt(build.getClaimedAt())
                .createdAt(build.getCreatedAt())
                .updatedAt(build.getUpdatedAt())
                .items(items)
                .build();
    }

    public List<PcBuild> getPendingBuilds() {
        return pcBuildRepository.findByStatus(PcBuildStatus.PENDING);
    }

    public List<PcBuild> getAllBuilds() {
        return pcBuildRepository.findAll();
    }

    @Transactional
    public PcBuild claimBuild(String buildId, String staffId, String staffName) {
        PcBuild build = getBuildById(buildId);
        if (build.getStatus() != PcBuildStatus.PENDING) {
            throw new IllegalStateException("Only PENDING builds can be claimed");
        }
        build.setStaffId(staffId);
        build.setStaffName(staffName);
        build.setClaimedAt(java.time.Instant.now());
        build.setStatus(PcBuildStatus.CLAIMED);

        try {
            orderClient.assignTechnicianByPcBuildId(buildId, staffId, staffName);
        } catch (Exception e) {
            log.error("Failed to assign technician in Order for PcBuild {}: {}", buildId, e.getMessage());
        }

        return pcBuildRepository.save(build);
    }

    @Transactional
    public PcBuild assignStaff(String buildId, String staffId, String staffName, String adminId) {
        PcBuild build = getBuildById(buildId);
        build.setStaffId(staffId);
        build.setStaffName(staffName);
        build.setAssignedBy(adminId);
        build.setClaimedAt(java.time.Instant.now());
        build.setStatus(PcBuildStatus.CLAIMED);

        try {
            orderClient.assignTechnicianByPcBuildId(buildId, staffId, staffName);
        } catch (Exception e) {
            log.error("Failed to assign technician in Order for PcBuild {}: {}", buildId, e.getMessage());
        }

        return pcBuildRepository.save(build);
    }

    @Transactional
    public PcBuild updateStatus(String buildId, PcBuildStatus status) {
        PcBuild build = getBuildById(buildId);
        build.setStatus(status);
        return pcBuildRepository.save(build);
    }
}
