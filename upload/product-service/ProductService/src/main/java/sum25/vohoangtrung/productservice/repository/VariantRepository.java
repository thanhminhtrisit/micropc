package sum25.vohoangtrung.productservice.repository;

import sum25.vohoangtrung.productservice.document.Variant;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository

public interface VariantRepository extends MongoRepository<Variant, String> {
}