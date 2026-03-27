package com.sum25.chutanphat.orderservice.controller;

import com.sum25.chutanphat.orderservice.dto.response.DashboardStatsResponse;
import com.sum25.chutanphat.orderservice.service.interfaces.DashboardService;
import com.sum25.chutanphat.orderservice.utils.AuthUtils;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/orders/admin/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> getDashboardStats(HttpServletRequest request) {
        if (!AuthUtils.isAdminFromRequest(request)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        
        DashboardStatsResponse stats = dashboardService.getDashboardStats();
        return ResponseEntity.ok(stats);
    }
}
