package sum25.vohoangtrung.productservice.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sum25.vohoangtrung.productservice.dto.ProductItemResponseDTO;
import sum25.vohoangtrung.productservice.service.ProductItemService;
import sum25.vohoangtrung.productservice.utils.RestResponse;

@RestController
@RequestMapping("/api/v1/product-items")
@RequiredArgsConstructor
@Tag(name = "Product Item Controller", description = "Quản lý tồn kho từng sản phẩm (Serial Number)")
@RestResponse
public class ProductItemController {

    private final ProductItemService service;

    @GetMapping
    @Operation(summary = "Lấy danh sách Product Item", description = "Lấy danh sách các sản phẩm cụ thể kèm trạng thái và thông tin đơn hàng")
    public ResponseEntity<Page<ProductItemResponseDTO>> getAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            Pageable pageable) {
        return ResponseEntity.ok(service.getAll(search, status, pageable));
    }
}
