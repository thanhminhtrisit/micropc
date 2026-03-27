package sum25.vohoangtrung.productservice.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sum25.vohoangtrung.productservice.document.WarrantyPolicy;
import sum25.vohoangtrung.productservice.service.WarrantyPolicyService;
import sum25.vohoangtrung.productservice.utils.RestResponse;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/v1/warranty-policies")
@RequiredArgsConstructor
@Tag(name = "WarrantyPolicies", description = "APIs for managing warranty policy templates")
@RestResponse
public class WarrantyPolicyController {

    private final WarrantyPolicyService service;

    /**
     * GET /api/v1/warranty-policies
     * Danh sách các gói bảo hành chung
     */
    @GetMapping
    @Operation(summary = "List warranty policies", description = "Get all warranty policy templates")
    public ResponseEntity<List<WarrantyPolicy>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/admin")
    @Operation(summary = "List warranty policies for Admin", description = "Get all policies with pagination")
    public ResponseEntity<org.springframework.data.domain.Page<WarrantyPolicy>> getAllAdmin(
            @RequestParam(required = false) String search,
            @org.springframework.data.web.PageableDefault(page = 0, size = 10) org.springframework.data.domain.Pageable pageable) {
        return ResponseEntity.ok(service.getAllAdmin(search, pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get warranty policy by id", description = "Get detailed warranty policy by id")
    public ResponseEntity<WarrantyPolicy> getById(@PathVariable String id) {
        return service.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Create warranty policy", description = "Create a new warranty policy template")
    public ResponseEntity<WarrantyPolicy> create(@RequestBody WarrantyPolicy body) {
        WarrantyPolicy created = service.create(body);
        return ResponseEntity.created(URI.create("/api/v1/warranty-policies/" + created.getId())).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update warranty policy", description = "Update an existing warranty policy template")
    public ResponseEntity<WarrantyPolicy> update(@PathVariable String id, @RequestBody WarrantyPolicy body) {
        return service.update(id, body)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete warranty policy", description = "Delete a warranty policy by id")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        return service.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
