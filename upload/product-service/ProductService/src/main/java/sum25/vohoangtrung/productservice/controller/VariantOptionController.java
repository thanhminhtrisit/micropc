package sum25.vohoangtrung.productservice.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sum25.vohoangtrung.productservice.document.VariantOption;
import sum25.vohoangtrung.productservice.service.VariantOptionService;
import sum25.vohoangtrung.productservice.utils.RestResponse;

import java.net.URI;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;

@RestController
@RequestMapping("/api/v1/variant-options")
@RequiredArgsConstructor
@Tag(name = "VariantOptions", description = "APIs for managing variant option values (e.g., 8GB, 16GB, Red, Blue)")
@RestResponse
public class VariantOptionController {

    private final VariantOptionService service;
    @GetMapping
    @Operation(summary = "List variant options", description = "Get all variant option values; optionally filter by variantId query parameter")
    public ResponseEntity<?> getAll(
            @RequestParam(value = "variantId", required = false) String variantId,
            @RequestParam(value = "productVariantId", required = false) String productVariantId) {
        if (variantId != null && !variantId.isEmpty()) {
            return ResponseEntity.ok(service.getByVariantId(variantId, productVariantId));
        }
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/admin")
    @Operation(summary = "List variant options for Admin", description = "Get all variant options with pagination, sorting, and search")
    public ResponseEntity<Page<VariantOption>> getAllAdmin(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String variantId,
            @PageableDefault(page = 0, size = 10) Pageable pageable) {
        Page<VariantOption> options = service.getAllAdmin(search, variantId, pageable);
        return ResponseEntity.ok(options);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get variant option by id", description = "Get details for a specific variant option")
    public ResponseEntity<VariantOption> getById(@PathVariable String id) {
        return service.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Create variant option", description = "Create a new variant option value")
    public ResponseEntity<VariantOption> create(@RequestBody VariantOption body) {
        VariantOption created = service.create(body);
        return ResponseEntity.created(URI.create("/api/variant-options/" + created.getId())).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update variant option", description = "Update an existing variant option")
    public ResponseEntity<VariantOption> update(@PathVariable String id, @RequestBody VariantOption body) {
        return service.update(id, body)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete variant option", description = "Delete a variant option by id")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        return service.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
