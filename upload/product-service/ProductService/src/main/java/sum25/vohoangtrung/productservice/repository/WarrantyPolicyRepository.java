package sum25.vohoangtrung.productservice.repository;

import sum25.vohoangtrung.productservice.document.WarrantyPolicy;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WarrantyPolicyRepository extends MongoRepository<WarrantyPolicy, String> {
    List<WarrantyPolicy> findByBrandId(String brandId);
}