package com.sum25.chutanphat.orderservice.client;

import com.sum25.chutanphat.orderservice.config.FeignClientInterceptor;
import com.sum25.chutanphat.orderservice.dto.request.StockReserveRequest;
import com.sum25.chutanphat.orderservice.dto.response.ProductVariantDto;
import com.sum25.chutanphat.orderservice.dto.response.StockReserveResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "PRODUCTSERVICE", path = "/api/v1/internal/products", configuration = FeignClientInterceptor.class)
public interface ProductClient {

    @org.springframework.web.bind.annotation.PatchMapping("/api/v1/pc-builds/{id}/status")
    ResponseEntity<Object> updatePcBuildStatus(@PathVariable("id") String id, @org.springframework.web.bind.annotation.RequestParam("status") String status);
    
    @GetMapping("/variants/{variantId}")
    ResponseEntity<ProductVariantDto> getProductVariantById(@PathVariable("variantId") String variantId);

    @GetMapping("/variants/{variantId}/stock")
    ResponseEntity<Integer> getStock(@PathVariable("variantId") String variantId);

    // 2PC endpoints
    @PostMapping("/stock/reserve")
    ResponseEntity<StockReserveResponse> reserveStock(@RequestBody StockReserveRequest request);

    @PostMapping("/stock/confirm/{transactionId}")
    ResponseEntity<Void> confirmReservation(@PathVariable("transactionId") String transactionId);

    @PostMapping("/stock/cancel/{transactionId}")
    ResponseEntity<Void> cancelReservation(@PathVariable("transactionId") String transactionId);
}
