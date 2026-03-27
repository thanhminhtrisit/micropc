package sum25.vohoangtrung.productservice.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import sum25.vohoangtrung.productservice.document.ProductItem;
import java.util.Optional;

public interface ProductItemRepository extends MongoRepository<ProductItem, String> {
    Optional<ProductItem> findBySerialNumber(String serialNumber);
}
