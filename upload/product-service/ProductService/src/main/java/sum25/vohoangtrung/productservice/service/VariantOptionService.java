package sum25.vohoangtrung.productservice.service;

import sum25.vohoangtrung.productservice.document.VariantOption;

import java.util.List;
import sum25.vohoangtrung.productservice.dto.VariantOptionDTO;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface VariantOptionService {
    VariantOption create(VariantOption variantOption);
    Optional<VariantOption> getById(String id);
    List<VariantOption> getAll();
    Page<VariantOption> getAllAdmin(String search, String variantId, Pageable pageable);
    Optional<VariantOption> update(String id, VariantOption variantOption);
    boolean delete(String id);

    List<VariantOptionDTO> getByVariantId(String variantId, String productVariantId);
}
