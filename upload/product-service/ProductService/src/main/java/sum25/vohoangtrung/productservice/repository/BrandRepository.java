package sum25.vohoangtrung.productservice.repository;

import sum25.vohoangtrung.productservice.document.Brand;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Repository
public interface BrandRepository extends MongoRepository<Brand, String> {
    Optional<Brand> findBySlug(String slug);
    Page<Brand> findByNameContainingIgnoreCase(String name, Pageable pageable);
}