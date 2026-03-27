package sum25.vohoangtrung.productservice.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sum25.vohoangtrung.productservice.utils.RestResponse;
import sum25.vohoangtrung.productservice.dto.BrandDTO;
import sum25.vohoangtrung.productservice.service.BrandService;
import sum25.vohoangtrung.productservice.utils.ResponseMessage;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;

@RestController
@RequestMapping("/api/v1/brands")
@RequiredArgsConstructor
@Tag(name = "Brands", description = "APIs for managing product brands")
@RestResponse
public class BrandController {

    private final BrandService brandService;

    @GetMapping
    @Operation(summary = "List all brands", description = "Get all product brands")
    public ResponseEntity<List<BrandDTO>> getAllBrands() {
        List<BrandDTO> brands = brandService.getAllBrands();
        return ResponseEntity.ok(brands);
    }

    @GetMapping("/admin")
    @Operation(summary = "List all brands for Admin", description = "Get all product brands with pagination, sorting, and search")
    public ResponseEntity<Page<BrandDTO>> getAllBrandsAdmin(
            @RequestParam(required = false) String search,
            @PageableDefault(page = 0, size = 10) Pageable pageable) {
        Page<BrandDTO> brands = brandService.getAllAdmin(search, pageable);
        return ResponseEntity.ok(brands);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get brand by id", description = "Get a single brand by its ID")
    public ResponseEntity<BrandDTO> getBrandById(@PathVariable String id) {
        BrandDTO brand = brandService.getBrandById(id);
        return ResponseEntity.ok(brand);
    }

    @GetMapping("/slug/{slug}")
    @Operation(summary = "Get brand by slug", description = "Get a single brand by its slug")
    public ResponseEntity<BrandDTO> getBrandBySlug(@PathVariable String slug) {
        BrandDTO brand = brandService.getBrandBySlug(slug);
        return ResponseEntity.ok(brand);
    }

    @PostMapping
    @Operation(summary = "Create brand", description = "Create a new brand")
    @ResponseMessage("Brand created successfully")
    public ResponseEntity<BrandDTO> createBrand(@Valid @RequestBody BrandDTO brandDTO) {
        BrandDTO createdBrand = brandService.createBrand(brandDTO);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(createdBrand);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update brand", description = "Update an existing brand")
    @ResponseMessage("Brand updated successfully")
    public ResponseEntity<BrandDTO> updateBrand(
            @PathVariable String id,
            @Valid @RequestBody BrandDTO brandDTO) {
        BrandDTO updatedBrand = brandService.updateBrand(id, brandDTO);
        return ResponseEntity.ok(updatedBrand);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete brand", description = "Delete a brand by its ID")
    @ResponseMessage("Brand deleted successfully")
    public ResponseEntity<Void> deleteBrand(@PathVariable String id) {
        brandService.deleteBrand(id);
        return ResponseEntity.ok().build();
    }
}
