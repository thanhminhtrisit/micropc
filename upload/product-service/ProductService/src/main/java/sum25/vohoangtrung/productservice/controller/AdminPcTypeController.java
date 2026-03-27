package sum25.vohoangtrung.productservice.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import sum25.vohoangtrung.productservice.utils.ResponseMessage;
import sum25.vohoangtrung.productservice.document.PcType;
import sum25.vohoangtrung.productservice.document.PcTypeSlot;
import sum25.vohoangtrung.productservice.dto.pcbuild.PcTypeRequest;
import sum25.vohoangtrung.productservice.dto.pcbuild.PcTypeSlotRequest;
import sum25.vohoangtrung.productservice.service.admin.AdminPcTypeService;
import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/pc-types")
@RequiredArgsConstructor
public class AdminPcTypeController {

    private final AdminPcTypeService adminPcTypeService;

    @GetMapping
    @ResponseMessage("Fetched all PcTypes successfully")
    public List<PcType> getAllPcTypes() {
        return adminPcTypeService.getAllPcTypes();
    }

    @GetMapping("/{pcTypeId}/slots")
    @ResponseMessage("Fetched slots successfully")
    public List<PcTypeSlot> getPcTypeSlots(@PathVariable String pcTypeId) {
        return adminPcTypeService.getPcTypeSlots(pcTypeId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @ResponseMessage("PcType created successfully")
    public PcType createPcType(@Valid @RequestBody PcTypeRequest request) {
        return adminPcTypeService.createPcType(request);
    }

    @PutMapping("/{id}")
    @ResponseMessage("PcType updated successfully")
    public PcType updatePcType(@PathVariable String id, @Valid @RequestBody PcTypeRequest request) {
        return adminPcTypeService.updatePcType(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseMessage("PcType deactivated successfully")
    public void deletePcType(@PathVariable String id) {
        adminPcTypeService.deletePcType(id);
    }

    @PostMapping("/{pcTypeId}/slots")
    @ResponseStatus(HttpStatus.CREATED)
    @ResponseMessage("Slot added successfully")
    public PcTypeSlot createSlot(@PathVariable String pcTypeId, @Valid @RequestBody PcTypeSlotRequest request) {
        return adminPcTypeService.createSlot(pcTypeId, request);
    }

    @PutMapping("/{pcTypeId}/slots/{slotId}")
    @ResponseMessage("Slot updated successfully")
    public PcTypeSlot updateSlot(
            @PathVariable String pcTypeId,
            @PathVariable String slotId,
            @Valid @RequestBody PcTypeSlotRequest request) {
        return adminPcTypeService.updateSlot(pcTypeId, slotId, request);
    }

    @DeleteMapping("/{pcTypeId}/slots/{slotId}")
    @ResponseMessage("Slot removed successfully")
    public void deleteSlot(@PathVariable String pcTypeId, @PathVariable String slotId) {
        adminPcTypeService.deleteSlot(pcTypeId, slotId);
    }
}
