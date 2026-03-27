package sum25.vohoangtrung.productservice.service.admin;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sum25.vohoangtrung.productservice.document.Category;
import sum25.vohoangtrung.productservice.document.PcType;
import sum25.vohoangtrung.productservice.document.PcTypeSlot;
import sum25.vohoangtrung.productservice.dto.pcbuild.PcTypeRequest;
import sum25.vohoangtrung.productservice.dto.pcbuild.PcTypeSlotRequest;
import sum25.vohoangtrung.productservice.exception.ResourceNotFoundException;
import sum25.vohoangtrung.productservice.repository.CategoryRepository;
import sum25.vohoangtrung.productservice.repository.PcTypeRepository;
import sum25.vohoangtrung.productservice.repository.PcTypeSlotRepository;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminPcTypeService {

    private final PcTypeRepository pcTypeRepository;
    private final PcTypeSlotRepository pcTypeSlotRepository;
    private final CategoryRepository categoryRepository;

    public List<PcType> getAllPcTypes() {
        return pcTypeRepository.findAll();
    }

    public List<PcTypeSlot> getPcTypeSlots(String pcTypeId) {
        if (!pcTypeRepository.existsById(pcTypeId)) {
            throw new ResourceNotFoundException("PcType not found");
        }
        return pcTypeSlotRepository.findByPcTypeIdOrderBySortOrderAsc(pcTypeId);
    }

    @Transactional
    public PcType createPcType(PcTypeRequest request) {
        PcType type = PcType.builder()
                .code(request.getCode())
                .name(request.getName())
                .description(request.getDescription())
                .isActive(request.getIsActive())
                .createdAt(java.time.Instant.now())
                .updatedAt(java.time.Instant.now())
                .build();
        
        return pcTypeRepository.save(type);
    }

    @Transactional
    public PcType updatePcType(String id, PcTypeRequest request) {
        PcType type = pcTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PcType not found"));

        type.setCode(request.getCode());
        type.setName(request.getName());
        type.setDescription(request.getDescription());
        type.setIsActive(request.getIsActive());
        type.setUpdatedAt(java.time.Instant.now());

        return pcTypeRepository.save(type);
    }

    @Transactional
    public void deletePcType(String id) {
        PcType type = pcTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PcType not found"));
        // Soft delete (Deactivate)
        type.setIsActive(false);
        type.setUpdatedAt(java.time.Instant.now());
        pcTypeRepository.save(type);
    }

    @Transactional
    public PcTypeSlot createSlot(String pcTypeId, PcTypeSlotRequest request) {
        if (!pcTypeRepository.existsById(pcTypeId)) {
            throw new ResourceNotFoundException("PcType not found");
        }

        List<Category> categories = new ArrayList<>();
        if (request.getCategoryIds() != null && !request.getCategoryIds().isEmpty()) {
            categories = (List<Category>) categoryRepository.findAllById(request.getCategoryIds());
        }

        PcTypeSlot slot = PcTypeSlot.builder()
                .pcTypeId(pcTypeId)
                .slotCode(request.getSlotCode())
                .slotName(request.getSlotName())
                .minQty(request.getMinQty())
                .maxQty(request.getMaxQty())
                .isRequired(request.getIsRequired())
                .sortOrder(request.getSortOrder())
                .categories(categories)
                .isActive(true)
                .createdAt(java.time.Instant.now())
                .updatedAt(java.time.Instant.now())
                .build();

        return pcTypeSlotRepository.save(slot);
    }

    @Transactional
    public PcTypeSlot updateSlot(String pcTypeId, String slotId, PcTypeSlotRequest request) {
        PcTypeSlot slot = pcTypeSlotRepository.findById(slotId)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));

        if (!slot.getPcTypeId().equals(pcTypeId)) {
            throw new IllegalArgumentException("Slot does not belong to the given PcType");
        }

        List<Category> categories = new ArrayList<>();
        if (request.getCategoryIds() != null && !request.getCategoryIds().isEmpty()) {
            categories = (List<Category>) categoryRepository.findAllById(request.getCategoryIds());
        }

        slot.setSlotCode(request.getSlotCode());
        slot.setSlotName(request.getSlotName());
        slot.setMinQty(request.getMinQty());
        slot.setMaxQty(request.getMaxQty());
        slot.setIsRequired(request.getIsRequired());
        slot.setSortOrder(request.getSortOrder());
        slot.setCategories(categories);
        slot.setUpdatedAt(java.time.Instant.now());

        return pcTypeSlotRepository.save(slot);
    }

    @Transactional
    public void deleteSlot(String pcTypeId, String slotId) {
        PcTypeSlot slot = pcTypeSlotRepository.findById(slotId)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));

        if (!slot.getPcTypeId().equals(pcTypeId)) {
            throw new IllegalArgumentException("Slot does not belong to the given PcType");
        }
        
        slot.setIsActive(false);
        slot.setUpdatedAt(java.time.Instant.now());
        pcTypeSlotRepository.save(slot);
    }
}
