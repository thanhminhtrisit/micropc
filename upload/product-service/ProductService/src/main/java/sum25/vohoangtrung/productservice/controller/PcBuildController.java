package sum25.vohoangtrung.productservice.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import sum25.vohoangtrung.productservice.document.PcBuild;
import sum25.vohoangtrung.productservice.document.PcType;
import sum25.vohoangtrung.productservice.document.PcTypeSlot;
import sum25.vohoangtrung.productservice.dto.pcbuild.PcBuildCartRequest;
import sum25.vohoangtrung.productservice.service.pcbuild.PcBuildService;
import sum25.vohoangtrung.productservice.utils.ResponseMessage;
import sum25.vohoangtrung.productservice.utils.RestResponse;

import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/v1/pc-builds")
@RequiredArgsConstructor
@RestResponse // Apply to all methods in this controller
public class PcBuildController {

    private final PcBuildService pcBuildService;
    private final sum25.vohoangtrung.productservice.service.pcbuild.PcBuilderAiService pcBuilderAiService;

    @GetMapping("/types")
    @ResponseMessage("Fetched PC types successfully")
    public List<PcType> getAvailablePcTypes() {
        return pcBuildService.getAvailablePcTypes();
    }

    @GetMapping("/types/{typeId}/slots")
    @ResponseMessage("Fetched PC type slots successfully")
    public List<PcTypeSlot> getPcTypeSlots(@PathVariable String typeId) {
        return pcBuildService.getPcTypeSlots(typeId);
    }

    @PostMapping("/cart")
    @ResponseMessage("Build added to cart successfully")
    public PcBuild saveBuildToCart(
            @RequestHeader(value = "X-User-Id", required = false, defaultValue = "guest") String userId,
            @Valid @RequestBody PcBuildCartRequest request) {
        return pcBuildService.saveBuildToCart(userId, request);
    }

    @PostMapping("/save-ai-build")
    @ResponseMessage("AI Build saved successfully")
    public PcBuild saveAiBuild(
            @RequestHeader(value = "X-User-Id", required = false, defaultValue = "guest") String userId,
            @Valid @RequestBody sum25.vohoangtrung.productservice.dto.pcbuild.AiPcBuildSaveRequest request) {
        return pcBuildService.saveAiBuild(userId, request);
    }
    
    @PostMapping("/suggest-ai")
    @ResponseMessage("AI suggested PC build successfully")
    public sum25.vohoangtrung.productservice.dto.pcbuild.AiPcBuildResponse suggestPcBuildByAi(
            @Valid @RequestBody sum25.vohoangtrung.productservice.dto.pcbuild.AiPcBuildRequest request) {
        return pcBuilderAiService.suggestPcBuild(request);
    }

    @GetMapping("/{id}")
    @ResponseMessage("Fetched PC build details successfully")
    public sum25.vohoangtrung.productservice.dto.pcbuild.PcBuildDetailResponse getBuildById(@PathVariable String id) {
        return pcBuildService.getBuildDetailById(id);
    }

    @GetMapping
    @ResponseMessage("Fetched all PC builds successfully")
    public List<PcBuild> getAllBuilds() {
        return pcBuildService.getAllBuilds();
    }

    @GetMapping("/pending")
    @ResponseMessage("Fetched pending PC builds successfully")
    public List<PcBuild> getPendingBuilds() {
        return pcBuildService.getPendingBuilds();
    }

    @PatchMapping("/{id}/claim")
    @ResponseMessage("Build claimed successfully")
    public PcBuild claimBuild(
            @PathVariable String id,
            @RequestParam String staffId,
            @RequestParam String staffName) {
        return pcBuildService.claimBuild(id, staffId, staffName);
    }

    @PatchMapping("/{id}/assign")
    @ResponseMessage("Staff assigned to build successfully")
    public PcBuild assignStaff(
            @PathVariable String id,
            @RequestParam String staffId,
            @RequestParam String staffName,
            @RequestParam String adminId) {
        return pcBuildService.assignStaff(id, staffId, staffName, adminId);
    }

    @PatchMapping("/{id}/status")
    @ResponseMessage("Build status updated successfully")
    public PcBuild updateStatus(
            @PathVariable String id,
            @RequestParam sum25.vohoangtrung.productservice.document.PcBuildStatus status) {
        return pcBuildService.updateStatus(id, status);
    }

    @GetMapping("/test-ai")
    @ResponseMessage("Tested AI connection")
    public Object testAi() {
        return java.util.Map.of("result", pcBuilderAiService.testAiConnection());
    }
}
