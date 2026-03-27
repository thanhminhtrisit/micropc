package sum25.vohoangtrung.productservice.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sum25.vohoangtrung.productservice.document.ProductVariant;
import sum25.vohoangtrung.productservice.document.ProductVariantOption;
import sum25.vohoangtrung.productservice.document.WarrantyPolicy;
import sum25.vohoangtrung.productservice.document.VariantOption;
import sum25.vohoangtrung.productservice.document.Variant;
import sum25.vohoangtrung.productservice.dto.ProductVariantDetailDTO;
import sum25.vohoangtrung.productservice.dto.ProductVariantListItemDTO;
import sum25.vohoangtrung.productservice.dto.ProductDTO;
import sum25.vohoangtrung.productservice.dto.ProductMobileListDTO;
import sum25.vohoangtrung.productservice.dto.ProductVariantFilterRequest;
import sum25.vohoangtrung.productservice.dto.ProductVariantListResponse;
import sum25.vohoangtrung.productservice.dto.ProductListDTO;
import sum25.vohoangtrung.productservice.service.ProductVariantService;
import sum25.vohoangtrung.productservice.service.ProductVariantOptionService;
import sum25.vohoangtrung.productservice.service.WarrantyPolicyService;
import sum25.vohoangtrung.productservice.service.VariantOptionService;
import sum25.vohoangtrung.productservice.service.VariantService;
import sum25.vohoangtrung.productservice.service.ProductService;
import sum25.vohoangtrung.productservice.utils.RestResponse;

import java.net.URI;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/product-variants")
@RequiredArgsConstructor
@Tag(name = "ProductVariants", description = "APIs for managing product variants, stock, price, configurations and warranties")
@RestResponse
public class ProductVariantController {

    private final ProductVariantService service;
    private final ProductVariantOptionService productVariantOptionService;
    private final WarrantyPolicyService warrantyPolicyService;
    private final VariantOptionService variantOptionService;
    private final VariantService variantService;
    private final ProductService productService;

    /**
     * GET /api/v1/product-variants
     * Lấy danh sách tất cả các biến thể (hỗ trợ phân trang, lọc theo productId, trạng thái isActive)
     * Bổ sung: trả kèm product thumbnail và product images để frontend có thể map hiển thị.
     */
    @GetMapping
    @Operation(summary = "List product variants", description = "List product variants with optional filters (productIds, brandIds, variantOptionIds, categorySlug) and pagination via Pageable")
    public ResponseEntity<Page<ProductListDTO>> getAll(
            @RequestParam(required = false) List<String> productIds,
            @RequestParam(required = false) List<String> brandIds,
            @RequestParam(required = false) List<String> variantOptionIds,
            @RequestParam(required = false) String categorySlug,
            @RequestParam(required = false) Boolean isActive,
            @PageableDefault(page = 0, size = 20) Pageable pageable) {

        Page<ProductVariant> page = service.getAllByFilter(productIds, brandIds, variantOptionIds, categorySlug, isActive, pageable);

        Page<ProductListDTO> dtoPage = page.map(this::buildProductListDTO);

        return ResponseEntity.ok(dtoPage);
    }

    /**
     * GET /api/v1/product-variants/admin
     * API dành riêng cho Admin để quản lý Product Variants (tìm kiếm theo SKU, lọc theo productId, isActive)
     */
    @GetMapping("/admin")
    @Operation(summary = "List product variants for Admin", description = "Get product variants with pagination, sorting, and search (by sku or barcode)")
    public ResponseEntity<Page<ProductListDTO>> getAllAdmin(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean isActive,
            @RequestParam(required = false) String productId,
            @PageableDefault(page = 0, size = 10) Pageable pageable) {

        Page<ProductVariant> variants = service.getAllAdmin(search, isActive, productId, pageable);
        Page<ProductListDTO> dtoPage = variants.map(variant -> buildProductListDTO(variant));
        return ResponseEntity.ok(dtoPage);
    }

    /**
     * GET /api/v1/product-variants/{id}
     * Lấy chi tiết một biến thể, bao gồm thông tin kho hàng và giá
     * Now also includes all variant_options for this variant grouped by variant type (e.g., RAM, Color)
     */
    @GetMapping("/{id}")
    @Operation(summary = "Get product variant by id", description = "Get detail of a product variant including price and stock and its configuration options")
    public ResponseEntity<ProductVariantDetailDTO> getById(@PathVariable String id) {
        return service.getById(id)
                .map(variant -> {
                    // fetch links between this productVariant and variantOptions
                    List<ProductVariantOption> pvos = productVariantOptionService.getByProductVariantId(id);

                    // Lookup all VariantOption objects
                    List<VariantOption> variantOptions = pvos.stream()
                            .map(pvo -> variantOptionService.getById(pvo.getVariantOptionId()))
                            .filter(Optional::isPresent)
                            .map(Optional::get)
                            .collect(Collectors.toList());

                    // For each VariantOption, lookup its Variant to get the variant name (type)
                    Map<String, List<VariantOption>> optionsByVariant = new LinkedHashMap<>();

                    for (VariantOption vo : variantOptions) {
                        String variantTypeName = variantService.getById(vo.getVariantId())
                                .map(Variant::getName)
                                .orElse("Unknown");

                        optionsByVariant.computeIfAbsent(variantTypeName, k -> new ArrayList<>()).add(vo);
                    }

                    Map<String, Integer> optionCounts = optionsByVariant.entrySet().stream()
                            .collect(Collectors.toMap(Map.Entry::getKey, e -> e.getValue().size(), (a, b) -> a, LinkedHashMap::new));

                    ProductDTO product = null;
                    try {
                        product = productService.getProductById(variant.getProductId());
                    } catch (Exception ignored) {}

                    String productName = product != null && product.getName() != null ? product.getName() : "";
                    String sku = variant.getSku() != null ? variant.getSku() : "";
                    String combinedName = productName.isBlank() ? sku : (productName + " - " + sku);

                    // Fetch warranty policy name
                    String warrantyPolicyName = null;
                    if (product != null && product.getBrandId() != null) {
                        List<WarrantyPolicy> policies = warrantyPolicyService.findByBrandId(product.getBrandId());
                        if (!policies.isEmpty()) {
                            warrantyPolicyName = policies.get(0).getName();
                        }
                    }

                    return ResponseEntity.ok(ProductVariantDetailDTO.builder()
                            .variantId(variant.getId())
                            .productId(variant.getProductId())
                            .name(variant.getSku()) // Default if product not found
                            .productName(product != null ? product.getName() : "Unknown Product")
                            .sku(variant.getSku())
                            .barcode(variant.getBarcode())
                            .price(variant.getPrice())
                            .compareAtPrice(variant.getCompareAtPrice())
                            .stockQty(variant.getStockQty())
                            .isActive(variant.getIsActive())
                            .warrantyPolicy(warrantyPolicyName)
                            .thumbnailUrl(product != null && product.getThumbnail() != null ? product.getThumbnail().getUrl() : null)
                            .images(product != null && product.getImages() != null ? product.getImages().stream().map(sum25.vohoangtrung.productservice.document.Image::getUrl).collect(Collectors.toList()) : null)
                            .createdAt(variant.getCreatedAt())
                            .updatedAt(variant.getUpdatedAt())
                            .optionsByVariant(optionsByVariant)
                            .optionCounts(optionCounts)
                            .build());
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * GET /api/v1/product-variants/{id}/configurations
     * Truy vấn xem một biến thể cụ thể đang sở hữu những option nào
     */
    @GetMapping("/{id}/configurations")
    @Operation(summary = "Get variant configurations", description = "Get list of variant options/configurations for a product variant")
    public ResponseEntity<List<ProductVariantOption>> getConfigurations(@PathVariable String id) {
        // return actual options for this variant
        List<ProductVariantOption> configurations = productVariantOptionService.getByProductVariantId(id);
        return ResponseEntity.ok(configurations);
    }

    @GetMapping("/{id}/warranties")
    @Operation(summary = "Get warranties for variant", description = "Get warranty policies available for a specific product variant based on its brand")
    public ResponseEntity<List<WarrantyPolicy>> getWarranties(@PathVariable String id) {
        return service.getById(id)
                .map(variant -> {
                    ProductDTO product = productService.getProductById(variant.getProductId());
                    if (product != null && product.getBrandId() != null) {
                        return ResponseEntity.ok(warrantyPolicyService.findByBrandId(product.getBrandId()));
                    }
                    return ResponseEntity.ok(Collections.<WarrantyPolicy>emptyList());
                })
                .orElse(ResponseEntity.notFound().build());
    }


    /**
     * POST /api/v1/product-variants/{id}/variant-options
     * Gán (assign) danh sách VariantOption vào một Product Variant
     */
    @PostMapping("/{id}/variant-options")
    @Operation(summary = "Assign variant options", description = "Assign multiple variant options to a product variant, replaces existing ones")
    public ResponseEntity<List<ProductVariantOption>> assignVariantOptions(
            @PathVariable String id,
            @RequestBody List<String> variantOptionIds) {
        List<ProductVariantOption> assigned = productVariantOptionService.assignOptionsToVariant(id, variantOptionIds);
        return ResponseEntity.ok(assigned);
    }

    /**
     * POST /api/v1/product-variants
     * Tạo mới một biến thể sản phẩm (kiểm tra trùng lặp sku)
     */
    @PostMapping
    @Operation(summary = "Create product variant", description = "Create a new product variant (should check SKU duplication)")
    public ResponseEntity<ProductVariant> create(@RequestBody ProductVariant body) {
        // TODO: Add SKU duplicate check in service layer
        ProductVariant created = service.create(body);
        return ResponseEntity.created(URI.create("/api/v1/product-variants/" + created.getId())).body(created);
    }

    /**
     * PUT /api/v1/product-variants/{id}
     * Cập nhật thông tin biến thể (giá, số lượng tồn kho stockQty, compareAtPrice)
     */
    @PutMapping("/{id}")
    @Operation(summary = "Update product variant", description = "Update price, stockQty, compareAtPrice of a product variant")
    public ResponseEntity<ProductVariant> update(@PathVariable String id, @RequestBody ProductVariant body) {
        return service.update(id, body)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/items")
    @Operation(summary = "Add Serial Numbers to Variant", description = "Add physical items (SNs) to a variant and increment stockQty")
    public ResponseEntity<Void> addItems(@PathVariable String id, @RequestBody List<String> serialNumbers) {
        service.addItemsToVariant(id, serialNumbers);
        return ResponseEntity.ok().build();
    }

    /**
     * PATCH /api/v1/product-variants/{id}/status
     * Bật/Tắt trạng thái kinh doanh của biến thể
     */
    @PatchMapping("/{id}/status")
    @Operation(summary = "Toggle variant active status", description = "Enable or disable a product variant via isActive flag")
    public ResponseEntity<ProductVariant> updateStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> statusUpdate) {
        // TODO: Implement updateStatus in service layer
        return service.getById(id)
                .map(variant -> {
                    variant.setIsActive(Boolean.parseBoolean(statusUpdate.get("isActive")));
                    return service.update(id, variant)
                            .map(ResponseEntity::ok)
                            .orElse(ResponseEntity.notFound().build());
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * GET /api/v1/product-variants/search
     * Tìm kiếm nhanh biến thể theo mã SKU hoặc Barcode
     */
    @GetMapping("/search")
    @Operation(summary = "Search product variants", description = "Search variants by SKU or barcode")
    public ResponseEntity<List<ProductVariant>> search(
            @RequestParam(required = false) String sku,
            @RequestParam(required = false) String barcode) {
        // TODO: Implement search by SKU or Barcode in service layer
        return ResponseEntity.ok(List.of());
    }

    /**
     * GET /api/v1/product-variants/check-stock
     * Kiểm tra nhanh tồn kho của một danh sách các variantId
     */
    @GetMapping("/check-stock")
    @Operation(summary = "Check stock for variants", description = "Bulk check stock quantities for a list of variantIds")
    public ResponseEntity<Map<String, Integer>> checkStock(
            @RequestParam List<String> variantIds) {
        // TODO: Implement bulk stock check in service layer
        return ResponseEntity.ok(Map.of());
    }

    /**
     * GET /api/v1/product-variants/compare
     * API nhận vào 2-3 variantId và trả về bảng so sánh thông số kỹ thuật
     */
    @GetMapping("/compare")
    @Operation(summary = "Compare variants", description = "Compare specifications for given variantIds")
    public ResponseEntity<List<Map<String, Object>>> compareVariants(
            @RequestParam List<String> variantIds) {
        // TODO: Implement comparison logic in service layer
        return ResponseEntity.ok(List.of());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete product variant", description = "Delete a product variant by id")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        return service.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    /**
     * POST /api/v1/product-variants/filter
     * Clean filter endpoint that accepts lists of brandIds and variantOptionIds and returns paged result
     */
    @PostMapping("/filter")
    @Operation(summary = "Filter product variants (clean)", description = "Filter product variants by lists of productIds, brandIds, variantOptionIds and other criteria. Pagination via Pageable query params")
    public ResponseEntity<ProductVariantListResponse> filterVariants(@RequestBody ProductVariantFilterRequest request, @PageableDefault(page = 0, size = 20) Pageable pageable) {
        Page<ProductVariant> page = service.getAllByFilter(request.getProductIds(), request.getBrandIds(), request.getVariantOptionIds(), request.getCategorySlug(), request.getIsActive(), pageable);

        List<ProductListDTO> items = page.getContent().stream()
                .map(this::buildProductListDTO)
                .collect(Collectors.toList());

        ProductVariantListResponse resp = ProductVariantListResponse.builder()
                .items(items)
                .page(pageable.getPageNumber())
                .size(pageable.getPageSize())
                .total((int) page.getTotalElements())
                .build();

        return ResponseEntity.ok(resp);
    }

    /**
     * GET /api/v1/product-variants/mobile
     * API chuyên dụng cho mobile app để tra cứu nhanh.
     * Trả về Tên sản phẩm + Tên biến thể (gom từ options).
     */
    @GetMapping("/mobile")
    @Operation(summary = "List product variants for Mobile Lookup", description = "Optimized list for mobile staff app with concatenated variant names")
    public ResponseEntity<Page<ProductMobileListDTO>> getAllMobile(
            @RequestParam(required = false) String search,
            @PageableDefault(page = 0, size = 20) Pageable pageable) {

        Page<ProductVariant> variants = service.getAllAdmin(search, true, null, pageable);
        
        Page<ProductMobileListDTO> dtoPage = variants.map(variant -> {
            ProductDTO product = null;
            try {
                product = productService.getProductById(variant.getProductId());
            } catch (Exception ignored) {}

            // Build variant name from options
            List<ProductVariantOption> pvos = productVariantOptionService.getByProductVariantId(variant.getId());
            String variantName = pvos.stream()
                    .map(pvo -> variantOptionService.getById(pvo.getVariantOptionId()))
                    .filter(Optional::isPresent)
                    .map(Optional::get)
                    .map(VariantOption::getValue)
                    .collect(Collectors.joining(", "));

            if (variantName.isEmpty()) variantName = variant.getSku();

            return ProductMobileListDTO.builder()
                    .id(variant.getId())
                    .productName(product != null ? product.getName() : "Unknown Product")
                    .variantName(variantName)
                    .sku(variant.getSku())
                    .price(variant.getPrice())
                    .stockQty(variant.getStockQty())
                    .thumbnailUrl(product != null && product.getThumbnail() != null ? product.getThumbnail().getUrl() : null)
                    .build();
        });

        return ResponseEntity.ok(dtoPage);
    }

    // ─── Helper ─────────────────────────────────────────────────────────────────

    /**
     * Builds a flat ProductListDTO from a ProductVariant by fetching its parent Product.
     * name = productName + " - " + sku  (VD: "Dell XPS 15 - DELL-XPS15-I7")
     */
    private ProductListDTO buildProductListDTO(ProductVariant variant) {
        ProductDTO product = null;
        try {
            product = productService.getProductById(variant.getProductId());
        } catch (Exception ignored) {}

        String productName = product != null && product.getName() != null ? product.getName() : "";
        String sku = variant.getSku() != null ? variant.getSku() : "";
        String combinedName = productName.isBlank() ? sku : (productName + " - " + sku);

        String warrantyPolicyName = null;
        if (product != null && product.getBrandId() != null) {
            List<WarrantyPolicy> policies = warrantyPolicyService.findByBrandId(product.getBrandId());
            if (!policies.isEmpty()) {
                warrantyPolicyName = policies.get(0).getName();
            }
        }

        return ProductListDTO.builder()
                .variantId(variant.getId())
                .productId(variant.getProductId())
                .name(combinedName)
                .productName(productName)
                .sku(sku)
                .barcode(variant.getBarcode())
                .price(variant.getPrice())
                .compareAtPrice(variant.getCompareAtPrice())
                .stockQty(variant.getStockQty())
                .isActive(variant.getIsActive())
                .thumbnailUrl(product != null && product.getThumbnail() != null ? product.getThumbnail().getUrl() : null)
                .images(product != null && product.getImages() != null ? product.getImages().stream().map(sum25.vohoangtrung.productservice.document.Image::getUrl).collect(Collectors.toList()) : null)
                .warrantyPolicy(warrantyPolicyName)
                .createdAt(variant.getCreatedAt())
                .updatedAt(variant.getUpdatedAt())
                .build();
    }
}
