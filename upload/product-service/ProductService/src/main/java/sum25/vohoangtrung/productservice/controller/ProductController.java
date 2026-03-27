package sum25.vohoangtrung.productservice.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sum25.vohoangtrung.productservice.document.ProductVariant;
import sum25.vohoangtrung.productservice.utils.RestResponse;
import sum25.vohoangtrung.productservice.dto.ProductDTO;
import sum25.vohoangtrung.productservice.dto.InventoryIntakeDTO;
import sum25.vohoangtrung.productservice.dto.OrderFulfillmentDTO;
import sum25.vohoangtrung.productservice.dto.OrderReturnDTO;
import org.springframework.web.multipart.MultipartFile;
import sum25.vohoangtrung.productservice.document.Image;
import sum25.vohoangtrung.productservice.service.CloudinaryService;
import sum25.vohoangtrung.productservice.service.ProductService;
import sum25.vohoangtrung.productservice.service.ProductVariantService;
import sum25.vohoangtrung.productservice.utils.ResponseMessage;

import java.io.IOException;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;

import sum25.vohoangtrung.productservice.dto.ProductStockStatsDTO;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
@Tag(name = "Products", description = "APIs for managing products and their variants")
@RestResponse
public class ProductController {

    private final ProductService productService;
    private final ProductVariantService productVariantService;
    private final CloudinaryService cloudinaryService;

    @GetMapping("/stats")
    @Operation(summary = "Get stock statistics", description = "Get counts for total, in-stock, low-stock, and out-of-stock variants")
    public ResponseEntity<ProductStockStatsDTO> getStats() {
        return ResponseEntity.ok(productVariantService.getStockStats());
    }

    // ==================== Product CRUD ====================

    @GetMapping
    @Operation(summary = "List all products", description = "Get all products")
    public ResponseEntity<List<ProductDTO>> getAllProducts() {
        List<ProductDTO> products = productService.getAllProducts();
        return ResponseEntity.ok(products);
    }

    @GetMapping("/admin")
    @Operation(summary = "List all products for Admin", description = "Get all products with pagination, sorting, and dynamic filters")
    public ResponseEntity<Page<ProductDTO>> getAllProductsAdmin(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean isActive,
            @RequestParam(required = false) String categoryId,
            @RequestParam(required = false) String brandId,
            @PageableDefault(page = 0, size = 10) Pageable pageable) {
        Page<ProductDTO> products = productService.getAllAdmin(search, isActive, categoryId, brandId, pageable);
        return ResponseEntity.ok(products);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get product by id", description = "Get a single product by its ID")
    public ResponseEntity<ProductDTO> getProductById(@PathVariable String id) {
        ProductDTO product = productService.getProductById(id);
        return ResponseEntity.ok(product);
    }

    @GetMapping("/slug/{slug}")
    @Operation(summary = "Get product by slug", description = "Get a single product by its slug")
    public ResponseEntity<ProductDTO> getProductBySlug(@PathVariable String slug) {
        ProductDTO product = productService.getProductBySlug(slug);
        return ResponseEntity.ok(product);
    }

    @GetMapping("/category/{categoryId}")
    @Operation(summary = "List products by category", description = "Get all products in a given category")
    public ResponseEntity<List<ProductDTO>> getProductsByCategoryId(@PathVariable String categoryId) {
        List<ProductDTO> products = productService.getProductsByCategoryId(categoryId);
        return ResponseEntity.ok(products);
    }

    @GetMapping("/brand/{brandId}")
    @Operation(summary = "List products by brand", description = "Get all products of a given brand")
    public ResponseEntity<List<ProductDTO>> getProductsByBrandId(@PathVariable String brandId) {
        List<ProductDTO> products = productService.getProductsByBrandId(brandId);
        return ResponseEntity.ok(products);
    }

    @GetMapping("/active")
    @Operation(summary = "List active products", description = "Get all active products")
    public ResponseEntity<List<ProductDTO>> getActiveProducts() {
        List<ProductDTO> products = productService.getActiveProducts();
        return ResponseEntity.ok(products);
    }

    @GetMapping("/parent/{parentId}")
    @Operation(summary = "List child products", description = "Get all child products of a given parent product")
    public ResponseEntity<List<ProductDTO>> getProductsByParentId(@PathVariable String parentId) {
        List<ProductDTO> products = productService.getProductsByParentId(parentId);
        return ResponseEntity.ok(products);
    }

    @PostMapping
    @Operation(summary = "Create product", description = "Create a new product")
    @ResponseMessage("Product created successfully")
    public ResponseEntity<ProductDTO> createProduct(@Valid @RequestBody ProductDTO productDTO) {
        ProductDTO createdProduct = productService.createProduct(productDTO);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(createdProduct);
    }

    @PostMapping("/inventory-intake")
    @Operation(summary = "Import Stock (Product + Variant + Items)", description = "Create a product, its variant and individual items with serial numbers in one flow")
    @ResponseMessage("Inventory imported successfully")
    public ResponseEntity<Void> importInventory(@RequestBody InventoryIntakeDTO dto) {
        productService.importInventory(dto);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @PostMapping("/fulfill-order")
    @Operation(summary = "Assign Serial Numbers to Order", description = "Called by Order Service to mark specific items as SOLD and link to Order ID")
    @ResponseMessage("Order items fulfilled successfully")
    public ResponseEntity<Void> fulfillOrder(@RequestBody OrderFulfillmentDTO dto) {
        productService.fulfillOrder(dto);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/return-order")
    @Operation(summary = "Reverse Serial Numbers from Order", description = "Mark items as IN_STOCK and remove link to Order ID")
    @ResponseMessage("Order items returned successfully")
    public ResponseEntity<Void> returnOrder(@RequestBody OrderReturnDTO dto) {
        productService.returnOrder(dto);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update product", description = "Update an existing product")
    @ResponseMessage("Product updated successfully")
    public ResponseEntity<ProductDTO> updateProduct(
            @PathVariable String id,
            @Valid @RequestBody ProductDTO productDTO) {
        ProductDTO updatedProduct = productService.updateProduct(id, productDTO);
        return ResponseEntity.ok(updatedProduct);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete product", description = "Delete a product by its ID")
    @ResponseMessage("Product deleted successfully")
    public ResponseEntity<Void> deleteProduct(@PathVariable String id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/upload")
    @Operation(summary = "Upload image", description = "Upload an image to Cloudinary")
    @ResponseMessage("Image uploaded successfully")
    public ResponseEntity<Image> uploadImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false, defaultValue = "products") String folder) throws IOException {
        Image image = cloudinaryService.uploadImage(file, folder);
        return ResponseEntity.ok(image);
    }

    // ==================== Product Variants (from teammates) ====================

    @GetMapping("/{productId}/variants")
    @Operation(summary = "List variants by product", description = "Get all product variants for a given productId")
    public ResponseEntity<List<ProductVariant>> getVariantsByProductId(@PathVariable String productId) {
        List<ProductVariant> variants = productVariantService.getByProductId(productId);
        return ResponseEntity.ok(variants);
    }
}
