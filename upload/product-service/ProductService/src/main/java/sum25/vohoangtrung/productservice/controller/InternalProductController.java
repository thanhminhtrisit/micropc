package sum25.vohoangtrung.productservice.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sum25.vohoangtrung.productservice.document.ProductVariant;
import sum25.vohoangtrung.productservice.dto.StockReserveRequest;
import sum25.vohoangtrung.productservice.dto.StockReserveResponse;
import sum25.vohoangtrung.productservice.service.ProductVariantService;
import sum25.vohoangtrung.productservice.service.StockReservationService;

/**
 * Internal APIs — gọi bởi Order Service qua Feign/Eureka (lb://PRODUCTSERVICE).
 * KHÔNG dùng @RestResponse để Feign deserialize trực tiếp.
 */
@RestController
@RequestMapping("/api/v1/internal/products")
@RequiredArgsConstructor
public class InternalProductController {

    private final ProductVariantService productVariantService;
    private final StockReservationService stockReservationService;

    // === Basic lookup ===

    @GetMapping("/variants/{variantId}")
    public ResponseEntity<ProductVariant> getVariantById(@PathVariable String variantId) {
        return productVariantService.getById(variantId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/variants/{variantId}/stock")
    public ResponseEntity<Integer> getStock(@PathVariable String variantId) {
        return productVariantService.getById(variantId)
                .map(v -> ResponseEntity.ok(v.getStockQty()))
                .orElse(ResponseEntity.notFound().build());
    }

    // === 2PC Stock Reservation ===

    @PostMapping("/stock/reserve")
    public ResponseEntity<StockReserveResponse> reserveStock(@RequestBody StockReserveRequest request) {
        StockReserveResponse response = stockReservationService.reserveStock(request);
        return response.isSuccess() ? ResponseEntity.ok(response) : ResponseEntity.status(409).body(response);
    }

    @PostMapping("/stock/confirm/{transactionId}")
    public ResponseEntity<Void> confirmReservation(@PathVariable String transactionId) {
        stockReservationService.confirmReservation(transactionId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/stock/cancel/{transactionId}")
    public ResponseEntity<Void> cancelReservation(@PathVariable String transactionId) {
        stockReservationService.cancelReservation(transactionId);
        return ResponseEntity.ok().build();
    }
}
