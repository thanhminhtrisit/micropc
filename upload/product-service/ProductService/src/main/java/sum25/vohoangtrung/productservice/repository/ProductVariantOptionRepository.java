package sum25.vohoangtrung.productservice.repository;

import sum25.vohoangtrung.productservice.document.ProductVariantOption;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository

public interface ProductVariantOptionRepository extends MongoRepository<ProductVariantOption, String> {
    List<ProductVariantOption> findByProductVariantId(String productVariantId);
    void deleteByProductVariantId(String productVariantId);

    // Find productVariantOption records by variantOptionId
    List<ProductVariantOption> findByVariantOptionId(String variantOptionId);
}