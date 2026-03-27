package sum25.vohoangtrung.productservice.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sum25.vohoangtrung.productservice.document.ProductVariantOption;
import sum25.vohoangtrung.productservice.service.ProductVariantOptionService;
import sum25.vohoangtrung.productservice.utils.RestResponse;

import java.net.URI;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;

@RestController
@RequestMapping("/api/v1/product-variant-options")
@RequiredArgsConstructor
@Tag(name = "ProductVariantOptions", description = "APIs for managing product variant configurations")
@RestResponse
public class ProductVariantOptionController {

    private final ProductVariantOptionService service;

    @GetMapping
    @Operation(summary = "List product variant options", description = "Get all product variant option mappings")
    public List<ProductVariantOption> getAll() {
        return service.getAll();
    }

    @GetMapping("/admin")
    @Operation(summary = "List product variant options for Admin", description = "Get all product variant options with pagination, sorting, and search")
    public ResponseEntity<Page<ProductVariantOption>> getAllAdmin(
            @RequestParam(required = false) String productVariantId,
            @RequestParam(required = false) String variantOptionId,
            @PageableDefault(page = 0, size = 10) Pageable pageable) {
        Page<ProductVariantOption> options = service.getAllAdmin(productVariantId, variantOptionId, pageable);
        return ResponseEntity.ok(options);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get product variant option by id", description = "Get a specific product variant option mapping by id")
    public ResponseEntity<ProductVariantOption> getById(@PathVariable String id) {
        return service.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Create product variant option", description = "Create a new mapping between product variant and variant option")
    public ResponseEntity<ProductVariantOption> create(@RequestBody ProductVariantOption body) {
        ProductVariantOption created = service.create(body);
        return ResponseEntity.created(URI.create("/api/product-variant-options/" + created.getId())).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update product variant option", description = "Update an existing product variant option mapping")
    public ResponseEntity<ProductVariantOption> update(@PathVariable String id, @RequestBody ProductVariantOption body) {
        return service.update(id, body)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete product variant option", description = "Delete a product variant option mapping by id")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        return service.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
