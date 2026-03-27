package sum25.vohoangtrung.productservice.repository;

import sum25.vohoangtrung.productservice.document.Product;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends MongoRepository<Product, String> {
    Optional<Product> findBySlug(String slug);
    List<Product> findByCategoryId(String categoryId);
    List<Product> findByBrandId(String brandId);
    List<Product> findByIsActive(Boolean isActive);
    List<Product> findByParentId(String parentId);
}