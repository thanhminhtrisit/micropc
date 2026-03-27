package sum25.vohoangtrung.productservice.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sum25.vohoangtrung.productservice.dto.InstallmentPlanDTO;
import sum25.vohoangtrung.productservice.service.InstallmentPlanService;

import jakarta.servlet.http.HttpServletRequest;
import java.util.List;

@RestController
@RequestMapping("/api/v1/installment-plans")
@RequiredArgsConstructor
public class InstallmentPlanController {

    private final InstallmentPlanService installmentPlanService;

    // Public endpoint to get active plans
    @GetMapping
    public ResponseEntity<List<InstallmentPlanDTO.Response>> getActivePlans() {
        return ResponseEntity.ok(installmentPlanService.getActivePlans());
    }

    @GetMapping("/{id}")
    public ResponseEntity<InstallmentPlanDTO.Response> getPlanById(@PathVariable String id) {
        return ResponseEntity.ok(installmentPlanService.getPlan(id));
    }

    // Admin endpoint to get all plans
    @GetMapping("/admin")
    public ResponseEntity<List<InstallmentPlanDTO.Response>> getAllPlans(HttpServletRequest request) {
        return ResponseEntity.ok(installmentPlanService.getAllPlans());
    }

    @PostMapping("/admin")
    public ResponseEntity<InstallmentPlanDTO.Response> createPlan(
            HttpServletRequest request,
            @RequestBody InstallmentPlanDTO.Request dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(installmentPlanService.createPlan(dto));
    }

    @PutMapping("/admin/{id}")
    public ResponseEntity<InstallmentPlanDTO.Response> updatePlan(
            HttpServletRequest request,
            @PathVariable String id,
            @RequestBody InstallmentPlanDTO.Request dto) {
        return ResponseEntity.ok(installmentPlanService.updatePlan(id, dto));
    }

    @DeleteMapping("/admin/{id}")
    public ResponseEntity<Void> deletePlan(HttpServletRequest request, @PathVariable String id) {
        installmentPlanService.deletePlan(id);
        return ResponseEntity.noContent().build();
    }
}
