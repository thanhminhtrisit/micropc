package sum25.vohoangtrung.productservice.service;

import sum25.vohoangtrung.productservice.document.ProductVariant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;

import sum25.vohoangtrung.productservice.dto.ProductStockStatsDTO;

public interface ProductVariantService {
    ProductStockStatsDTO getStockStats();
    ProductVariant create(ProductVariant pv);
    Optional<ProductVariant> getById(String id);
    Page<ProductVariant> getAllAdmin(String search, Boolean isActive, String productId, Pageable pageable);
    /**
     * Get all product variants (legacy - returns everything).
     */
    List<ProductVariant> getAll();
    /**
     * Get product variants with optional filters and simple pagination (slice).
     * @param productId optional product id to filter by
     * @param brandId optional brand id to filter by (will lookup products by brand)
     * @param variantOptionId optional variantOptionId to filter variants by specific option value
     * @param isActive optional active flag to filter by
     * @param page zero-based page index
     * @param size page size
     */
    List<ProductVariant> getAll(String productId, String brandId, String variantOptionId, Boolean isActive, int page, int size);

    /**
     * New: filter using lists (supports multiple brands, multiple variant options, multiple products)
     */
    Page<ProductVariant> getAllByFilter(List<String> productIds, List<String> brandIds, List<String> variantOptionIds, String categorySlug, Boolean isActive, Pageable pageable);
    Optional<ProductVariant> update(String id, ProductVariant pv);
    
    /**
     * Add new physical items (Serial Numbers) to a ProductVariant and increment its stockQty.
     */
    void addItemsToVariant(String id, List<String> serialNumbers);
    
    boolean delete(String id);

    List<ProductVariant> getByProductId(String productId);
}
