package sum25.vohoangtrung.productservice.repository;

import sum25.vohoangtrung.productservice.document.ProductVariant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository

public interface ProductVariantRepository extends MongoRepository<ProductVariant, String> {
    Optional<ProductVariant> findBySku(String sku);

    List<ProductVariant> findByProductId(String productId);

    // Find variants for any of given product ids
    List<ProductVariant> findByProductIdIn(List<String> productIds);

    // Pageable variants
    Page<ProductVariant> findByProductId(String productId, Pageable pageable);
    Page<ProductVariant> findByProductIdIn(List<String> productIds, Pageable pageable);

    // Dashboard Aggregation Methods
    long countByStockQtyGreaterThan(Integer qty);
    long countByStockQtyBetween(Integer min, Integer max);
    long countByStockQtyLessThanEqual(Integer qty);
    long countByStockQtyIsNull();
}