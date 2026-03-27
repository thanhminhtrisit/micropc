package sum25.vohoangtrung.productservice.service;

import sum25.vohoangtrung.productservice.document.ProductVariantOption;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ProductVariantOptionService {
    ProductVariantOption create(ProductVariantOption pvo);
    Optional<ProductVariantOption> getById(String id);
    List<ProductVariantOption> getAll();
    Page<ProductVariantOption> getAllAdmin(String productVariantId, String variantOptionId, Pageable pageable);
    Optional<ProductVariantOption> update(String id, ProductVariantOption pvo);
    boolean delete(String id);

    List<ProductVariantOption> getByProductVariantId(String productVariantId);
    List<ProductVariantOption> assignOptionsToVariant(String productVariantId, List<String> variantOptionIds);
}
