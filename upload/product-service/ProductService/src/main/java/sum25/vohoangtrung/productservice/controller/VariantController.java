package sum25.vohoangtrung.productservice.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sum25.vohoangtrung.productservice.document.Variant;
import sum25.vohoangtrung.productservice.document.VariantOption;
import sum25.vohoangtrung.productservice.service.VariantService;
import sum25.vohoangtrung.productservice.service.VariantOptionService;
import sum25.vohoangtrung.productservice.utils.RestResponse;

import java.net.URI;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;

@RestController
@RequestMapping("/api/v1/variants")
@RequiredArgsConstructor
@Tag(name = "Variants", description = "APIs for managing variant types and their options")
@RestResponse
public class VariantController {

    private final VariantService service;
    private final VariantOptionService variantOptionService;
    /**
     * GET /api/v1/variants
     * Lấy danh sách các loại thuộc tính (VD: Color, RAM, CPU)
     */
    @GetMapping
    @Operation(summary = "List variant types", description = "Get all variant types (e.g., Color, RAM, CPU)")
    public ResponseEntity<List<Variant>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/admin")
    @Operation(summary = "List variant types for Admin", description = "Get all variant types with pagination, sorting, and search")
    public ResponseEntity<Page<Variant>> getAllAdmin(
            @RequestParam(required = false) String search,
            @PageableDefault(page = 0, size = 10) Pageable pageable) {
        Page<Variant> variants = service.getAllAdmin(search, pageable);
        return ResponseEntity.ok(variants);
    }

    /**
     * GET /api/v1/variants/{variantId}/options
     * Lấy các giá trị cụ thể của một thuộc tính (VD: RAM có 8GB, 16GB, 32GB)
     */
    @GetMapping("/{variantId}/options")
    @Operation(summary = "Get options by variantId", description = "Get all option values for a specific variant type")
    public ResponseEntity<?> getOptionsByVariantId(@PathVariable String variantId,
                                                   @RequestParam(value = "productVariantId", required = false) String productVariantId) {
        return ResponseEntity.ok(variantOptionService.getByVariantId(variantId, productVariantId));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get variant by id", description = "Get a single variant type by id")
    public ResponseEntity<Variant> getById(@PathVariable String id) {
        return service.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Create variant type", description = "Create a new variant type")
    public ResponseEntity<Variant> create(@RequestBody Variant variant) {
        Variant created = service.create(variant);
        return ResponseEntity.created(URI.create("/api/v1/variants/" + created.getId())).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update variant type", description = "Update an existing variant type")
    public ResponseEntity<Variant> update(@PathVariable String id, @RequestBody Variant variant) {
        return service.update(id, variant)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete variant type", description = "Delete a variant type by id")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        return service.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
