package sum25.vohoangtrung.productservice.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import sum25.vohoangtrung.productservice.dto.ProductDashboardStatsResponse;
import sum25.vohoangtrung.productservice.service.DashboardService;

@RestController
@RequestMapping("/api/v1/products/admin/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats")
    public ResponseEntity<ProductDashboardStatsResponse> getDashboardStats() {
        ProductDashboardStatsResponse stats = dashboardService.getProductDashboardStats();
        return ResponseEntity.ok(stats);
    }
}
