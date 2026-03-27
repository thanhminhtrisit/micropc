package sum25.vohoangtrung.productservice.repository;

import sum25.vohoangtrung.productservice.document.VariantOption;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository

public interface VariantOptionRepository extends MongoRepository<VariantOption, String> {
    java.util.List<VariantOption> findByVariantId(String variantId);
}